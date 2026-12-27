# Grounding: facts the inputs do not support (M1, COD-738)

Every other quality number in this repo counts volume or recall: facts per reel,
markers found, the quality badge. None counts a fact the model invented. This page
adds one crude precision proxy, computed with no model, and says how far to trust
it. Measured 2026-12-28, read-only, over all 755 records in `data/*.json`, in 0.2 s.

**Read it beside facts per reel, never alone.** Token overlap penalises a good
paraphrase, so a low share is not proof of good facts and a high share is not proof
of invented ones.

## The rule

| Step | What it does |
|---|---|
| Tokens | lower case, `[a-z0-9]+`, drop 90 stop words, fold a plural `s` |
| Sources | `caption`, `transcript_text`, `ocr_text`, and `on_screen_text` pooled over the record and all its variants |
| Support | share of the fact's content tokens found in the sources |
| Unsupported | support below `THRESHOLD = 0.5` |
| Strict | the same, without `on_screen_text` |
| Arms | one row per stored variant; a record with no variants counts under its `tokens.backend` |

Code: `scripts/grounding_check.py`. Test: `tests/test_grounding_check.py`.

```bash
PYTHONUTF8=1 .venv-win/Scripts/python.exe scripts/grounding_check.py --data data
```

The script prints per-arm aggregates only. Record text is personal data.

## The threshold

| Fact | Value |
|---|---|
| Reference arm (`claude-cli`) median support, library | 0.60 |
| Same, 25th and 75th percentile | 0.31, 0.80 |
| The qwen3vl-4b "kitchen ban" fact (BENCH-2026-08-06) | 0.375 |
| Its missing tokens | `touching`, `area`, `considered`, `illegal`, `now` |

0.5 means "at least half of the fact's words are in what the model saw". It is
just under the reference arm's median, and it puts the invented kitchen fact on the
unsupported side. The fact was known before the threshold was set, so the second
point is a check, not an independent proof. At 0.3 the kitchen fact would pass.

## Results: the 08-06 bench sample

The same 30 reels for every arm (the reels with a `qwen3vl-4b` variant). Arms with
fewer reels skipped some of them.

| Arm | Reels | Facts per reel | Unsupported | Strict |
|---|---|---|---|---|
| `claude-cli` | 28 | 7.36 | 43.2% | 70.4% |
| `gemma4-12b` | 30 | 5.63 | 37.9% | 61.5% |
| `minicpm-v45` | 29 | 5.55 | 44.1% | 74.5% |
| `qwen3vl-4b` | 30 | 5.90 | 48.0% | 75.1% |
| `reels-vision` | 30 | 5.20 | 50.0% | 69.2% |
| `qwen3vl-8b` | 30 | 6.43 | 56.5% | 81.9% |
| `local` | 30 | 5.70 | 20.2% | 49.7% |
| `qwen3vl-2b` | 25 | 0.92 | 17.4% | 52.2% |

Threshold sensitivity on the same sample (unsupported share):

| Threshold | claude-cli | qwen3vl-8b | qwen3vl-4b | reels-vision | gemma4-12b | minicpm-v45 | local |
|---|---|---|---|---|---|---|---|
| 0.3 | 28% | 33% | 30% | 29% | 25% | 30% | 15% |
| 0.4 | 35% | 44% | 39% | 40% | 31% | 40% | 17% |
| 0.5 | 43% | 56% | 48% | 50% | 38% | 44% | 20% |

## Results: the whole library

| Arm | Reels | Facts per reel | Unsupported | Strict |
|---|---|---|---|---|
| `local` | 691 | 5.81 | 40.7% | 44.0% |
| `claude-cli` | 149 | 7.15 | 31.8% | 45.8% |

The bench arms cover only the 30 sample reels; their library rows equal the table
above.

## What it separates, and what it does not

| Finding | Evidence |
|---|---|
| It flags the known invented fact | the kitchen fact scores 0.375, under 0.5 |
| It does not isolate that fact within its reel | on the same reel, 5 of 7 `claude-cli` facts also score under 0.5: the reel's content is in the frames, and the 273-character transcript does not cover it |
| The ordering of the 4B to 12B arms holds across thresholds | `gemma4-12b` lowest and `qwen3vl-8b` highest at 0.3, 0.4 and 0.5 |
| `claude-cli` is not the lowest on the sample | 43.2%, under `qwen3vl-8b` and `reels-vision`, over `gemma4-12b`. It also makes the most facts per reel: more facts means more chances to miss |
| A low share can mean copying, not accuracy | `local` and `qwen3vl-2b` score lowest. BENCH-2026-08-06 says they emit on-screen strings (`"THAT MEANS"`), not claims, and `qwen3vl-2b` makes 0.92 facts per reel |
| Frames carry most of the support | pooling `on_screen_text` takes the sample's `claude-cli` share from 70.4% to 43.2% |

Use it to compare arms on the same reels at similar facts per reel. Do not use it
to rank a model that makes much fewer facts, or as an accuracy score.

## Threats to validity

| Threat | Size, measured | Effect |
|---|---|---|
| Paraphrase | a synonym (`begins` vs `starts`) is a miss; only a plural `s` is folded | good facts read as unsupported; every share is an upper bound on invention |
| Translated transcripts | `claude-cli` unsupported 46.6% on 277 translated reels vs 27.4% on 414 English ones | Whisper's English wording differs from the model's; a non-English caption shares no tokens |
| Frames are not text | facts read off a frame are supported only through some arm's `on_screen_text` | the strict column adds 25 to 27 points on the sample |
| Self-support | `on_screen_text` is model output, and pooling lets an arm support its own fact | an arm that invents on-screen text and a matching fact passes; the strict column has no such hole |
| No ground truth | the reference arm is not truth (BENCH-2026-08-06) | the shares say "not in the inputs", not "false" |
| One known invented fact | the check rests on one hand-found fact | the threshold could be tuned to it; see "The threshold" |

## Next

- M7 uses this share with markers on 12 reels before any re-extract.
- A stemmer for `-ing` and `-ed`, or a synonym list, would cut the paraphrase
  misses. Do it only if a read of unsupported facts shows paraphrase dominates.
