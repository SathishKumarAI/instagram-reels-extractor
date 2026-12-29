"""Grounding: how many extracted facts do the reel's own texts support? Read-only, no model.

Owns one precision proxy. Every other metric here counts volume or recall
(facts per reel, markers found); this counts facts whose words are absent
from what the model was given.

For each fact of each stored variant (or of the record, when it has none):
  support = share of the fact's content tokens found in the record's caption,
            transcript_text, ocr_text and on_screen_text. on_screen_text is pooled
            over the record and every variant: it is the only text read off the
            frames, and on the bench sample it halves the unsupported share.
A fact below THRESHOLD is "unsupported". The strict column drops on_screen_text,
because that field is itself model output, so an arm can support its own fact.

Crude overlap penalises a good paraphrase and a translated transcript; always
read the share beside facts-per-reel, never alone. See
docs/research/GROUNDING-2027-01.md for the threshold and the threats.

Prints aggregates per arm only: record text is personal data.

    PYTHONUTF8=1 .venv-win/Scripts/python.exe scripts/grounding_check.py --data data
"""

from __future__ import annotations

import argparse
import json
import re
import time
from collections import defaultdict
from pathlib import Path

# Set from the data (GROUNDING-2027-01): the reference arm's median fact scores 0.6 over
# the library, and the qwen3vl-4b invented "kitchen ban" fact scores 0.375.
THRESHOLD = 0.5
_WORD = re.compile(r"[a-z0-9]+")
STOP = set(
    ["a", "an", "the", "and", "or", "but", "if", "of", "to", "in", "on", "at", "by", "for", "with", "from", "as", "is", "are", "was", "were", "be", "been", "being", "it", "its", "this", "that", "these", "those", "there", "here", "than", "then", "so", "not", "no", "do", "does", "did", "has", "have", "had", "will", "would", "can", "could", "should", "may", "might", "must", "you", "your", "we", "our", "they", "their", "them", "he", "she", "his", "her", "i", "me", "my", "about", "into", "over", "under", "up", "down", "out", "more", "most", "very", "just", "also", "only", "all", "any", "each", "which", "who", "what", "when", "where", "why", "how", "one"]
)


def _stem(t: str) -> str:
    # shortcut: plural "s" only; a real stemmer would also fold -ing/-ed, upgrade if
    # paraphrase misses dominate the unsupported sample
    return t[:-1] if len(t) > 3 and t.endswith("s") and not t.endswith("ss") else t


def content_tokens(text: str) -> set[str]:
    return {_stem(t) for t in _WORD.findall(text.lower()) if t not in STOP}


def support(fact: str, source: set[str]) -> float | None:
    """Share of the fact's content tokens present in `source`; None when it has none."""
    toks = content_tokens(fact)
    return len(toks & source) / len(toks) if toks else None


def _sources(rec: dict, with_on_screen: bool) -> set[str]:
    parts = [rec.get("caption") or "", rec.get("transcript_text") or ""]
    parts += rec.get("ocr_text") or []
    if with_on_screen:
        parts += rec.get("on_screen_text") or []
        for v in (rec.get("variants") or {}).values():
            parts += v.get("on_screen_text") or []
    return content_tokens(" ".join(parts))


def _arms(rec: dict):
    """(arm, facts) per stored variant; the record itself when it has no variants."""
    variants = rec.get("variants") or {}
    if variants:
        for name, v in variants.items():
            yield name, v.get("facts") or []
    elif rec.get("facts"):
        yield (rec.get("tokens") or {}).get("backend") or "unversioned", rec["facts"]


def score_records(records, threshold: float = THRESHOLD, only=None) -> dict[str, dict]:
    """Per-arm totals. `only` limits to a set of reel ids (a shared sample)."""
    out: dict[str, dict] = defaultdict(lambda: {"reels": 0, "facts": 0, "scored": 0,
                                                "unsup": 0, "unsup_strict": 0})
    for rec in records:
        if only is not None and rec.get("id") not in only:
            continue
        loose, strict = _sources(rec, True), _sources(rec, False)
        for arm, facts in _arms(rec):
            row = out[arm]
            row["reels"] += 1
            for f in facts:
                text = f.get("text", "") if isinstance(f, dict) else str(f)
                row["facts"] += 1
                s = support(text, loose)
                if s is None:
                    continue
                row["scored"] += 1
                row["unsup"] += s < threshold
                row["unsup_strict"] += support(text, strict) < threshold
    return dict(out)


def _load(data_dir: Path):
    for p in sorted(data_dir.glob("*.json")):
        try:
            rec = json.loads(p.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if isinstance(rec, dict) and "url" in rec:
            yield rec


def _print(title: str, table: dict[str, dict]) -> None:
    print(f"\n{title}")
    print(f"{'arm':<16}{'reels':>6}{'facts':>7}{'f/reel':>8}{'unsup':>8}{'strict':>8}")
    for arm, r in sorted(table.items(), key=lambda kv: -kv[1]["reels"]):
        n = r["scored"] or 1
        print(f"{arm:<16}{r['reels']:>6}{r['facts']:>7}{r['facts'] / max(r['reels'], 1):>8.2f}"
              f"{r['unsup'] / n:>8.1%}{r['unsup_strict'] / n:>8.1%}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    # a directory, not a config: Config.data_dir creates the folder, and this stays read-only
    ap.add_argument("--data", default="data", help="the library's data_dir")
    ap.add_argument("--threshold", type=float, default=THRESHOLD)
    ap.add_argument("--sample-arm", default="qwen3vl-4b",
                    help="also report every arm on the reels this arm has (the bench sample)")
    a = ap.parse_args()
    t0 = time.perf_counter()
    records = list(_load(Path(a.data)))
    _print(f"library: {len(records)} records, threshold {a.threshold}",
           score_records(records, a.threshold))
    shared = {r["id"] for r in records if a.sample_arm in (r.get("variants") or {})}
    if shared:
        _print(f"shared sample: {len(shared)} reels with a {a.sample_arm} variant",
               score_records(records, a.threshold, only=shared))
    print(f"\n{time.perf_counter() - t0:.1f}s")


if __name__ == "__main__":
    main()
