"""Local search over the reel archive: dense vectors, BM25, or both fused (default).

Embeds each reel (summary + structured fields + transcript) AND each individual
fact, with fastembed (ONNX, CPU, fully local: no cloud, no API key). BM25 runs
over the same rows' text so exact names ("ffmpeg", "gpt-4o") that a small dense
model blurs still match; the two rankings are fused by reciprocal rank fusion.
Measured in docs/research/SEARCH-HYBRID-2027-01.md.

    reels-scrap index               # build/refresh the index
    reels-scrap search "caching"    # query
"""

from __future__ import annotations

import hashlib
import json
import math
import re
from collections import Counter, defaultdict
from pathlib import Path

from .config import Config
from .corpus import LOCK, corpus, load_reels, stat_key
from .models import Reel
from .observability import log

MODEL_NAME = "BAAI/bge-small-en-v1.5"  # small, fast, good quality, ~130MB ONNX
_EMBEDDER = None
MODES = ("hybrid", "dense", "lexical")
RRF_K = 60        # reciprocal rank fusion constant; 60 is the value from the RRF paper
FUSE_DEPTH = 50   # how deep each ranking contributes to the fusion
BM25_K1, BM25_B = 1.5, 0.75
# a token may hold inner . + # - _ so "gpt-4o", "c++", "node.js" stay whole
_TOKEN_RE = re.compile(r"[a-z0-9][a-z0-9+#._-]*[a-z0-9+#]|[a-z0-9]")
_LEXICAL: dict = {}  # {"key": (index meta stat, corpus signature), "bm25": _BM25}
_INDEX: dict = {}    # {"key": stat of both index files, "vectors", "meta"}; see _load_index


def _embedder():
    global _EMBEDDER
    if _EMBEDDER is None:
        from fastembed import TextEmbedding

        _EMBEDDER = TextEmbedding(MODEL_NAME)
    return _EMBEDDER


def _embed(texts: list[str]):
    import numpy as np

    vecs = np.array(list(_embedder().embed(texts)), dtype="float32")
    # L2-normalize so dot product == cosine similarity
    norms = np.linalg.norm(vecs, axis=1, keepdims=True)
    norms[norms == 0] = 1.0
    return vecs / norms


def _reel_document(r: Reel) -> str:
    parts = [r.title, r.genre, r.summary]
    for k, v in (r.structured or {}).items():
        if isinstance(v, (list, tuple)):
            parts.append(f"{k}: " + "; ".join(str(x) for x in v))
        elif v:
            parts.append(f"{k}: {v}")
    if r.transcript_text:
        parts.append(r.transcript_text)
    return "\n".join(p for p in parts if p)


def index_path(cfg: Config) -> Path:
    return cfg.output_dir / "search_index.npz"


def meta_path(cfg: Config) -> Path:
    return cfg.output_dir / "search_index.json"


def _rows(r: Reel) -> tuple[list[str], list[dict]]:
    """The (text, meta) pairs one reel contributes: its document plus one per fact.

    Each row carries `doc_hash` — a digest of everything this reel contributes to
    the index. Reuse keys on that, not on file mtime: a reel's json is rewritten
    whenever anything changes (a `variant` from the Compare tab, an annotation,
    an `author_handle` backfill), and none of that alters the indexed text. On an
    mtime key, a 665-reel variant backfill would force 665 pointless re-embeds.
    """
    texts = [_reel_document(r)]
    meta: list[dict] = [{"reel_id": r.id, "title": r.title, "url": r.url,
                         "kind": "reel", "text": r.summary or r.title, "timestamp": None}]
    for f in r.facts:
        texts.append(f.text)
        meta.append({"reel_id": r.id, "title": r.title, "url": r.url,
                     "kind": "fact", "text": f.text, "timestamp": f.timestamp})
    h = hashlib.sha1("\x00".join(texts).encode("utf-8")).hexdigest()[:16]
    for m in meta:
        m["doc_hash"] = h
    return texts, meta


def build_index(cfg: Config, full: bool = False) -> int:
    """Embed reels into the search index. Returns the number of vectors indexed.

    Incremental by default: reels whose json is older than the index keep their
    existing vectors, so a sync that added 7 reels embeds 7 reels — not 673. Pass
    `full=True` (or `reels-scrap index --full`) after changing the embedding model
    or the document shape, which invalidates every stored vector.
    """
    import numpy as np

    paths = sorted(cfg.data_dir.glob("*.json"))
    if not paths:
        log.warning("no reels to index")
        return 0

    ip, mp = index_path(cfg), meta_path(cfg)
    old: dict[str, tuple] = {}             # reel_id -> (doc_hash, vectors, meta rows)
    if not full and ip.exists() and mp.exists():
        try:
            old_vecs = np.load(ip)["vectors"]
            old_meta = json.loads(mp.read_text(encoding="utf-8"))
            if len(old_meta) == len(old_vecs):
                by_reel: dict[str, list[int]] = {}
                for i, m in enumerate(old_meta):
                    by_reel.setdefault(m["reel_id"], []).append(i)
                for rid, idxs in by_reel.items():
                    h = old_meta[idxs[0]].get("doc_hash")
                    if h:                  # rows written before hashing existed → re-embed
                        old[rid] = (h, old_vecs[idxs], [old_meta[i] for i in idxs])
        except Exception as e:
            log.warning("index reuse skipped (%s) — rebuilding in full", e)
            old = {}

    reuse: dict[str, tuple] = {}
    new_texts: list[str] = []
    new_meta: list[dict] = []
    order: list[str] = []                  # reel ids in final index order
    for p in paths:
        rid = p.stem
        order.append(rid)
        texts, meta = _rows(Reel.load(p))  # cheap: JSON load + hash, no embedding
        prev = old.get(rid)
        if prev and prev[0] == meta[0]["doc_hash"]:
            reuse[rid] = (prev[1], prev[2])
            continue
        new_texts.extend(texts)
        new_meta.extend(meta)

    new_vecs = _embed(new_texts) if new_texts else None

    vec_chunks, meta_out, cursor = [], [], 0
    for rid in order:
        if rid in reuse:
            v, m = reuse[rid]
            vec_chunks.append(v)
            meta_out.extend(m)
        else:
            n = sum(1 for m in new_meta[cursor:] if m["reel_id"] == rid)
            vec_chunks.append(new_vecs[cursor:cursor + n])
            meta_out.extend(new_meta[cursor:cursor + n])
            cursor += n

    vecs = np.vstack(vec_chunks)
    np.savez_compressed(ip, vectors=vecs)
    mp.write_text(json.dumps(meta_out, indent=2), encoding="utf-8")
    log.info("indexed %d vectors from %d reels (%d re-embedded, %d reused)",
             len(meta_out), len(order), len(order) - len(reuse), len(reuse))
    return len(meta_out)


def tokens(text: str) -> list[str]:
    return _TOKEN_RE.findall(text.lower())


class _BM25:
    """Okapi BM25 over a fixed list of token lists, with postings for speed."""

    def __init__(self, docs: list[list[str]]):
        self.n = len(docs)
        self.avgdl = (sum(map(len, docs)) / self.n) if self.n else 0.0
        self.lens = [len(d) for d in docs]
        self.postings: dict[str, list[tuple[int, int]]] = defaultdict(list)
        for i, d in enumerate(docs):
            for term, tf in Counter(d).items():
                self.postings[term].append((i, tf))

    def scores(self, query: list[str]):
        import numpy as np

        out = np.zeros(self.n, dtype="float32")
        for term in set(query):
            post = self.postings.get(term)
            if not post:
                continue
            idf = math.log(1 + (self.n - len(post) + 0.5) / (len(post) + 0.5))
            for i, tf in post:
                norm = tf + BM25_K1 * (1 - BM25_B + BM25_B * self.lens[i] / self.avgdl)
                out[i] += idf * tf * (BM25_K1 + 1) / norm
        return out


def _row_texts(cfg: Config, meta: list[dict], reels: list[Reel] | None = None) -> list[str]:
    """The text BM25 sees per row: the full reel document (what dense embeds), or
    the fact. The meta row's own `text` is only the summary, which would hide the
    transcript and structured fields from exact-name matching."""
    by_id = {r.id: r for r in (reels if reels is not None else load_reels(cfg))}
    docs: dict[str, str] = {}
    out = []
    for m in meta:
        if m["kind"] != "reel":
            out.append(m["text"])
            continue
        rid = m["reel_id"]
        if rid not in docs:
            r = by_id.get(rid)
            docs[rid] = _reel_document(r) if r else (m["text"] or "")
        out.append(docs[rid])
    return out


def _lexical(cfg: Config, meta: list[dict]) -> _BM25:
    # keyed on the records too: a tag rename or promote rewrites a record but not
    # the index, and the reel rows' BM25 text comes from the record (B-F6)
    with LOCK:
        sig, reels = corpus(cfg)
        key = (str(meta_path(cfg)), stat_key(meta_path(cfg)), sig)
        if key[1] is None or _LEXICAL.get("key") != key:
            _LEXICAL.update(key=key, bm25=_BM25([tokens(t) for t in _row_texts(cfg, meta, reels)]))
        return _LEXICAL["bm25"]


def _load_index(cfg: Config):
    """(vectors, meta), re-read only when either index file changes."""
    import numpy as np

    ip, mp = index_path(cfg), meta_path(cfg)
    with LOCK:
        key = (str(ip), stat_key(ip), stat_key(mp))
        if None in key[1:] or _INDEX.get("key") != key:
            _INDEX.update(key=key, vectors=np.load(ip)["vectors"],
                          meta=json.loads(mp.read_text(encoding="utf-8")))
        return _INDEX["vectors"], _INDEX["meta"]


def search(cfg: Config, query: str, k: int = 8, mode: str = "hybrid") -> list[dict]:
    """Return top-k matches: [{score, reel_id, title, url, kind, text, timestamp}].

    `score` is always the cosine similarity, whatever ranked the row, so the UI's
    number keeps one meaning. `mode`: hybrid (BM25 + dense, fused), dense, lexical.
    """
    import numpy as np

    if mode not in MODES:
        raise ValueError(f"mode must be one of {MODES}")
    ip, mp = index_path(cfg), meta_path(cfg)
    if not ip.exists() or not mp.exists():
        raise FileNotFoundError("no index — run `reels-scrap index` first")

    vectors, meta = _load_index(cfg)
    qv = _embed([query])[0]
    cos = vectors @ qv  # cosine (all normalized)
    if mode == "dense":
        order = list(np.argsort(-cos)[:k])
    else:
        lex = _lexical(cfg, meta).scores(tokens(query))
        lex_rank = [i for i in np.argsort(-lex)[:FUSE_DEPTH] if lex[i] > 0]
        if mode == "lexical":
            order = lex_rank[:k]
        else:
            fused: dict[int, float] = defaultdict(float)
            for ranking in (list(np.argsort(-cos)[:FUSE_DEPTH]), lex_rank):
                for r, i in enumerate(ranking):
                    fused[int(i)] += 1.0 / (RRF_K + r + 1)
            order = sorted(fused, key=fused.get, reverse=True)[:k]
    out = []
    for i in order:
        m = dict(meta[int(i)])
        m["score"] = float(cos[int(i)])
        out.append(m)
    return out
