# Re-bench: qwen3vl-8b vs reels-vision under the v2 prompt (M5)

**Result:** qwen3vl-8b does **not** replace `reels-vision`. It loses sponsorship
(6/17 to 2/17) and takes twice as long (62.3 s against 31.8 s per reel). Its fact
and link gains come from one reel (R5) that `reels-vision` reads as empty every time. The plan's bar was "no link or
sponsorship loss, +0.5 facts, precision not worse".

Measured 2026-12-28 on this machine (RTX 5070 Ti, 16 GB), owner-approved GPU run
(PLAN-2027-02 M5). Both arms the same day, same 8 reels, same cached frames, same
`config-local.yaml`. The GPU was free before each arm (`gpu_blockers()` empty, no
model resident) and the first model was stopped before the second arm started.

```bash
PYTHONUTF8=1 .venv-win/Scripts/python.exe scripts/ablate_caption.py -c config-local.yaml --no-blind --limit 8 --out m5-reels-vision-2026-12-28.json
PYTHONUTF8=1 .venv-win/Scripts/python.exe scripts/ablate_caption.py -c config-local.yaml --backend qwen3vl-8b --no-blind --limit 8 --out m5-qwen3vl-8b-2026-12-28.json
```

## Summary (harness `by_kind`, 8 reels, 227 caption markers)

| Measure | reels-vision | qwen3vl-8b |
|---|---|---|
| Links found (judge on this) | 2 / 7 | 7 / 7 |
| Sponsorship found (judge on this) | **6 / 17** | **2 / 17** |
| Tags found (context only) | 71 / 203 | 28 / 203 |
| Facts per reel | 5.75 | 6.62 |
| On-screen text items per reel | 9.0 | 4.62 |
| Summary length | 324 chars | 369 chars |
| Seconds per reel | 31.8 | 62.3 |
| Wall time, 8 reels | 4 min 15 s | 8 min 19 s |

## Per reel: the mean hides one failed reel

| Reel | Facts rv | Facts q8 | Links rv / q8 | Seconds rv | Seconds q8 |
|---|---|---|---|---|---|
| R1 | 2 | 6 | 0 / 0 of 0 | 12 | 39 |
| R2 | 6 | 5 | 0 / 0 of 0 | 9 | 42 |
| R3 | 8 | 7 | 0 / 0 of 0 | 12 | 124 |
| R4 | 6 | 6 | 0 / 0 of 0 | 9 | 53 |
| R5 | **0** | 8 | **0 / 5 of 5** | **124** | 81 |
| R6 | 6 | 7 | 1 / 1 of 1 | 10 | 58 |
| R7 | 3 | 8 | 0 / 0 of 0 | 11 | 56 |
| R8 | 15 | 6 | 1 / 1 of 1 | 67 | 46 |

- **R5: `reels-vision` returns 0 facts, with no error, on every run.** A re-run the
  same day (below) gave 0 again, in 66.8 s instead of 124.4 s. It is not a timeout.
  R5 holds 5 of the 7 links. Without R5, facts are 6.57 (rv) against 6.43 (q8), and
  links are 2 of 2 for both.
- **qwen3vl-8b is worse on 3 reels for facts** (R2, R3, R8; R8 drops from 15 to 6).
- The link "win" is real but narrow: one reel that `reels-vision` cannot read.

## Decision

Keep `reels-vision` as the local model: the sponsorship loss and the 2x time outweigh
one reel. File R5 as a known `reels-vision` blind spot; a fallback to a second model
for reels that come back with 0 facts is a candidate package, not measured here.

## Re-run of the baseline, with precision (same day)

The harness now stores each fact's text and counts the facts that the caption,
transcript and OCR do not support (`scripts/grounding_check.py`, strict, threshold 0.5).

| Run | Facts per reel | Links | Sponsorship | Seconds per reel | Unsupported facts |
|---|---|---|---|---|---|
| reels-vision, first run | 5.75 | 2/7 | 6/17 | 31.8 | not stored |
| reels-vision, re-run | 5.75 | 2/7 | 6/17 | 23.6 | 17 of 46 (37.0%) |

The 7 reels with facts gave the same fact counts both times. Unsupported counts depend
on how much text a reel has: R1 and R2 have no transcript, so every fact scores
unsupported there. That is the metric's known limit, not an invented fact.

## Not measured, stated

| Gap | Why |
|---|---|
| Precision of `qwen3vl-8b` | Its run kept counts only. The harness now stores the text (re-run above), so the next model run is scored |
| Sponsorship per reel | Only the harness total is reliable; a per-reel split needs the harness's own marker kinds |
| The Claude arm | Not run; it costs money and was not in M5 |
| The 719 stored Claude records | They predate the v2 prompt |
| Noise | One run per arm, 8 reels |

## See also

- [CAPTION-ABLATION-2026-08-20.md](CAPTION-ABLATION-2026-08-20.md): the harness and the v2 prompt
- [GROUNDING-2027-01.md](GROUNDING-2027-01.md): the precision metric this run could not use
- [../PLAN-2027-02.md](../PLAN-2027-02.md) section 4, M5
