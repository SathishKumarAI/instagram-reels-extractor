# E2: hybrid search

**Status:** in review, PR #26. **Plane:** COD-730. **Branch:** `feat/hybrid-search`.

## Problem (measured 2026-12-27)

| Fact | Where |
|---|---|
| Search is dense only: fastembed `BAAI/bge-small-en-v1.5`, L2-normalised, brute-force dot product | `search.py:21-41`, `:156-174` |
| Rows are one "reel" row plus one row per fact; text is already stored per row | `search.py:64-83`, `output/search_index.json` |
| No lexical search code or dependency exists (`rank_bm25`, tantivy, whoosh, FTS5 all absent) | grep of `src/`, `pyproject.toml`, `pip list` |
| Exact names (a tool, a library, a handle) are the known weak case for small dense models | `BACKLOG-120.md` E2 |

## Behaviour

1. `/api/search` and `reels-scrap search` return hybrid results by default.
2. `mode=dense` and `mode=lexical` stay available, so the two can be compared.
3. Result shape does not change (`SearchHit`), so the UI needs no change.

## Design

| Decision | Choice | Why |
|---|---|---|
| Lexical scorer | BM25 (k1 1.5, b 0.75) in stdlib and numpy over the stored row text | The text is already in the index; no new dependency |
| Tokeniser | lowercase, split on non-word, keep tokens like `gpt-4o` and `c++` whole | Exact names are the point of the feature |
| Fusion | Reciprocal rank fusion, `1 / (60 + rank)`, over the top 50 of each | No score calibration needed between two scales |
| Lexical index | Built at query time from `search_index.json`, cached on its mtime | `build_index` already rewrites the file; nothing else to keep in sync |

## Files

| Change | File |
|---|---|
| BM25, fusion, `mode` | `src/reels_scrap/search.py` |
| `mode` query parameter | `src/reels_scrap/api/routes/qa.py` |
| `--mode` option | `src/reels_scrap/cli/corpus.py` |
| The measurement | `docs/research/SEARCH-HYBRID-2027-01.md` |

## Verification

The measurement decides the default, not the design:

1. Build a query set from the **real** index: for N reels, take a rare token that occurs
   in that reel's text (an exact name) and use it as the query. The target is that reel.
2. Report recall@8 and mean reciprocal rank for `dense`, `lexical` and `hybrid`.
3. Also run a short set of plain-language queries, so hybrid is not tuned only for exact names.
4. Report query latency for each mode on this machine.

Hybrid becomes the default only if it is not worse than dense on the plain-language set.

## Out of scope

A reranker model; changing the embedding model; search inside the Research chat's retrieval (it reuses `search`, so it gains hybrid for free, and that is noted, not separately tuned).
