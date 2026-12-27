"""Measure search modes on the real index: recall@k, MRR and latency. Read-only.

Two query sets, both built from the library itself, so no hand labels:
  exact  - a rare token (in 1 to 3 reels) taken from one reel's text; target = that reel.
           This is the case hybrid exists for: an exact name.
  plain  - the reel's own title, which is creator prose, not the indexed summary.
           Guards against tuning only for exact names.

Prints aggregates only, never the queries: titles and tokens are personal data.

    PYTHONUTF8=1 .venv-win/Scripts/python.exe scripts/eval_search.py -c config-local.yaml
"""

from __future__ import annotations

import argparse
import json
import random
import statistics
import time
from collections import Counter

from reels_scrap import search as S
from reels_scrap.config import Config

STOP = set(["the", "and", "for", "with", "this", "that", "from", "you", "your", "are", "was", "have", "has", "not", "but", "all", "can", "how", "what", "why", "when", "who", "will", "just", "into", "about", "more", "like", "they", "them", "their", "our", "out", "get", "one", "two", "three", "use", "using", "make", "made", "new", "also", "than", "then", "its", "it's", "here", "there", "over", "very"])


def build_sets(cfg: Config, n: int, seed: int):
    meta = json.loads(S.meta_path(cfg).read_text(encoding="utf-8"))
    texts = S._row_texts(cfg, meta)
    per_reel: dict[str, set[str]] = {}
    titles: dict[str, str] = {}
    for m, t in zip(meta, texts, strict=True):
        per_reel.setdefault(m["reel_id"], set()).update(S.tokens(t))
        if m["kind"] == "reel":
            titles[m["reel_id"]] = m["title"] or ""
    df = Counter(tok for toks in per_reel.values() for tok in toks)
    rng = random.Random(seed)
    ids = sorted(per_reel)
    rng.shuffle(ids)
    exact, plain = [], []
    for rid in ids:
        rare = sorted(t for t in per_reel[rid]
                      if 1 <= df[t] <= 3 and len(t) >= 4 and t not in STOP
                      and any(c.isalpha() for c in t) and not t.isdigit())
        if rare and len(exact) < n:
            exact.append((rng.choice(rare), rid))
        if len(titles.get(rid, "").split()) >= 4 and len(plain) < n:
            plain.append((titles[rid], rid))
    return exact, plain


def run(cfg: Config, qs, mode: str, k: int):
    hits, rr, ms = 0, [], []
    for q, rid in qs:
        t0 = time.perf_counter()
        rows = S.search(cfg, q, k=k, mode=mode)
        ms.append((time.perf_counter() - t0) * 1000)
        ranks = [i for i, r in enumerate(rows) if r["reel_id"] == rid]
        hits += bool(ranks)
        rr.append(1 / (ranks[0] + 1) if ranks else 0.0)
    return hits / len(qs), statistics.mean(rr), statistics.median(ms)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("-c", "--config", default="config.yaml")
    ap.add_argument("-n", type=int, default=200)
    ap.add_argument("-k", type=int, default=8)
    ap.add_argument("--seed", type=int, default=7)
    a = ap.parse_args()
    cfg = Config.load(a.config)
    exact, plain = build_sets(cfg, a.n, a.seed)
    S.search(cfg, "warm up", k=1)  # load the model and the lexical index once
    print(f"queries: exact={len(exact)} plain={len(plain)} k={a.k} seed={a.seed}")
    print(f"{'set':<6} {'mode':<8} {'recall@k':>9} {'MRR':>6} {'median ms':>10}")
    for name, qs in (("exact", exact), ("plain", plain)):
        for mode in S.MODES:
            rec, mrr, med = run(cfg, qs, mode, a.k)
            print(f"{name:<6} {mode:<8} {rec:>9.3f} {mrr:>6.3f} {med:>10.1f}")


if __name__ == "__main__":
    main()
