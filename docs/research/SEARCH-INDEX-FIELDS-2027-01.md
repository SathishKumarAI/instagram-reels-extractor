# Index fields: tags, key points, on-screen text, measured (2027-01)

**Result:** do not index them. Adding `tags`, `key_points` and `on_screen_text` to the
reel document moved hybrid recall@8 on the held-out caption set from 0.800 to 0.795.
The bar was +3 points. The change is reverted; only the caption query set stays.

Measured 2026-12-28 on a copy of the live index: 755 reels, 5,860 rows, fastembed
`BAAI/bge-small-en-v1.5` on CPU. The library was read only; both indexes were built in
a scratch output directory.

## Numbers

| Set (200 queries, seed 7) | Mode | recall@8 before | recall@8 after | MRR before | MRR after |
|---|---|---|---|---|---|
| exact | **hybrid** | 0.995 | 0.990 | 0.636 | 0.643 |
| exact | dense | 0.330 | 0.345 | 0.236 | 0.237 |
| exact | lexical | 1.000 | 1.000 | 0.863 | 0.871 |
| plain | **hybrid** | 0.910 | 0.915 | 0.830 | 0.829 |
| plain | dense | 0.820 | 0.810 | 0.701 | 0.698 |
| plain | lexical | 0.945 | 0.935 | 0.844 | 0.849 |
| caption | **hybrid** | **0.800** | **0.795** | 0.658 | 0.661 |
| caption | dense | 0.655 | 0.670 | 0.517 | 0.524 |
| caption | lexical | 0.760 | 0.770 | 0.689 | 0.700 |

Caption set, hybrid, split by whether the target reel has `key_points` or
`on_screen_text` (the fields that add real text):

| Subset | Queries | recall@8 before | recall@8 after |
|---|---|---|---|
| Reel has the new fields | 40 | 0.825 | 0.800 |
| Reel does not | 160 | 0.794 | 0.794 |

| Cost | Value |
|---|---|
| Full CPU re-embed, 5,860 rows | 400.7 s (6 min 41 s; E1 measured 4 min 14 s on a quieter machine) |
| One eval run, 3 sets x 3 modes | about 13 s |

Reproduce the baseline:

```bash
PYTHONUTF8=1 .venv-win/Scripts/python.exe scripts/eval_search.py -c config-local.yaml   # -n 200 -k 8 --seed 7
```

## Method

| Step | What |
|---|---|
| 1 | Add a `caption` set to `scripts/eval_search.py`. Target = the reel the caption came from |
| 2 | Copy `output/search_index.{npz,json}` to a scratch directory. Point a config at it, with `data_dir` on the live `data/` |
| 3 | Measure 3 sets x 3 modes. Exact and plain matched SEARCH-HYBRID-2027-01 to the third decimal |
| 4 | Add the 3 fields to `_reel_document` (dense text and BM25 text). Rebuild in full into a second scratch directory. Measure again, same seed |
| 5 | Decide by the plan: caption hybrid recall@8 up 3 points, exact and plain not down more than 1 point |

## The caption set, and the leak it had

The brief said the caption is not indexed, so a caption query cannot leak. That is
only half true. Ingest makes the title from the caption's first line
(`ingest/ytdlp.py`, `ingest/instaloader_src.py`), and the title is indexed. On the
caption's first sentence, 181 of 200 queries sat whole inside the target's title,
and hybrid recall@8 was 0.935: a near copy of the plain set.

The set now uses the first sentence of the caption **body**, after the first line:
6 words or more, URLs, hashtags and handles removed. On that set, 0 of 200 queries sit
inside the title, and on average 9.8% of a query's tokens appear in the title.

| Set | Query | Target |
|---|---|---|
| caption | First sentence of the caption after its first line, 6+ words | That reel |

The set draws no random numbers, so `exact` and `plain` for a given index are the same
queries as before this change.

## Why the fields did not help

| Field | Records with it | Mean words when present |
|---|---|---|
| `tags` | 753 of 755 (99.7%) | 5.7 |
| `key_points` | 136 (18.0%) | 62.4 |
| `on_screen_text` | 125 (16.6%) | 42.9 |

Tags are on almost every reel but are a few words that mostly repeat the genre and the
summary. The two fields with real text are on fewer than 1 in 5 reels. Where they are
present, they did not move the caption queries either (0.825 to 0.800 is one query of
40). More text in a reel row makes the dense vector more general and the BM25 row
longer, so the gain from new words and the loss from length cancel.

## Threats to validity

| Threat | Effect | Why the conclusion still holds |
|---|---|---|
| `key_points` and `on_screen_text` cover few records | The change can only help 17% to 18% of reels | On that subset it did not help either |
| The caption set is still built from the library | The caption body can repeat words the summary or transcript also has | That is the real use: a user remembers what the creator wrote. It is not in the index as text |
| The `exact` set is built from the indexed text, so it is a different set after the change | Before and after exact are not the same 200 queries | Exact is a guard, not the target; it stayed within 0.5 points |
| The "before" dense vectors are the live index, the "after" ones are a fresh build | A small difference can come from records changed since the live build | Row count is equal (5,860); exact and plain reproduce SEARCH-HYBRID exactly |
| One seed, 200 queries per set | About 2 to 3 points of noise on recall | The result (-0.5 points) is inside the noise, far from the +3 bar |

## Decision

**Fail.** Caption hybrid recall@8 went 0.800 to 0.795 (bar: 0.830 or more). Exact
(0.995 to 0.990) and plain (0.910 to 0.915) stayed inside the 1 point guard, so the
change is harmless but useless. `_reel_document` is unchanged; the caption set and a
test that the caption never enters the document stay.

The live index needs nothing: the document shape did not change. If a later package
changes `_reel_document`, run `reels-scrap index`. Reuse keys on `doc_hash`, which is a
digest of the document text, so every changed reel is embedded again without `--full`.

## See also

- [SEARCH-HYBRID-2027-01.md](SEARCH-HYBRID-2027-01.md): the baseline and the exact and plain sets
- `scripts/eval_search.py`: the three query sets
- `tests/test_eval_search_caption_set.py`: the caption set skips the title line; the caption is not indexed
