# Hybrid search: BM25 + dense, measured (2027-01)

**Result:** hybrid is the default. On exact names it finds the target reel in the top 8
for 199 of 200 queries, against 66 of 200 for dense alone, and it is also better than
dense on plain-language titles (0.910 against 0.820). Latency is unchanged at about 43 ms.

Measured 2026-12-27 on the live index: 755 reels, 5,860 rows (one per reel, one per
fact), fastembed `BAAI/bge-small-en-v1.5`. Reproduce:

```bash
PYTHONUTF8=1 .venv-win/Scripts/python.exe scripts/eval_search.py -c config-local.yaml   # -n 200 -k 8 --seed 7
```

## Numbers

| Query set | Mode | recall@8 | MRR | median ms |
|---|---|---|---|---|
| exact (200) | **hybrid** | **0.995** | 0.636 | 42.4 |
| exact | dense | 0.330 | 0.236 | 42.9 |
| exact | lexical | 1.000 | 0.863 | 42.6 |
| plain (200) | **hybrid** | **0.910** | 0.830 | 45.4 |
| plain | dense | 0.820 | 0.701 | 43.4 |
| plain | lexical | 0.945 | 0.844 | 45.4 |

| Cost | Value |
|---|---|
| Lexical index build, cold (5,860 rows, 16,819 terms) | 231 ms, once per index file change |
| Lexical lookup when cached | 0.47 ms |
| First live hybrid call through the API, cold | 0.96 s |

Live spot check, `GET /api/search?q=ffmpeg`: hybrid returned 3 rows that mention
ffmpeg, dense 1, lexical 3 (all it has).

## How the query sets are built (no hand labels)

| Set | Query | Target | What it tests |
|---|---|---|---|
| exact | A token found in 1 to 3 reels, at least 4 characters, not a stop word, taken from one reel's text | That reel | The exact-name case hybrid exists for |
| plain | The reel's own title, at least 4 words | That reel | That hybrid is not tuned only for exact names |

The script prints aggregates only: titles and tokens come from the personal library.

## Threats to validity

| Threat | Effect | Why the conclusion still holds |
|---|---|---|
| The exact set is built from the lexical text itself | Lexical is guaranteed a match, so lexical 1.000 is by construction | The question is how much dense **misses** names: 0.330 says it misses most |
| Titles are inside both indexed documents | The plain set leans lexical; real paraphrased questions would favour dense more | Hybrid keeps dense in the fusion, so it does not lose the paraphrase case; dense alone was worse even here |
| One seed, 200 queries per set | About 2 to 3 points of noise on recall | The gaps (66 points exact, 9 points plain) are far above that |
| Hybrid MRR on exact (0.636) is below lexical (0.863) | Fusion puts dense neighbours above the exact match sometimes | Recall@8 is what the Search page and the chat retrieval use; the target is on the page |

## Design, in one table

| Choice | Value | Why |
|---|---|---|
| Lexical text per reel row | The full reel document (title, genre, summary, structured fields, transcript), the same text dense embeds | The meta row's own `text` is only the summary; it hid transcript names |
| Tokeniser | Lowercase; inner `. + # - _` allowed | `gpt-4o`, `c++`, `node.js` stay whole |
| BM25 | k1 1.5, b 0.75, postings, numpy | No new dependency |
| Fusion | RRF, k = 60, depth 50 per ranking | No score calibration between cosine and BM25 |
| `score` in results | Always the cosine | The UI's number keeps one meaning in every mode |

## See also

- [../features/E2-hybrid-search.md](../features/E2-hybrid-search.md): the spec (in PR #23)
- `src/reels_scrap/search.py`: the code
