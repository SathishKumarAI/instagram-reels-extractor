# Quality badge thresholds (M11, COD-733)

The badge says whether a record is `thin`, `ok` or `rich`. The thresholds come from
the live library, not from a guess. Measured 2026-12-27, read-only, over all 755
records in `data/*.json`.

## The rule

| Input | How it is counted |
|---|---|
| facts | `len(reel.facts)` |
| structured | keys of `reel.structured` whose value is not `None`, `""`, `[]` or `{}` |
| summary | `reel.summary` is not blank |

`score = facts + structured`. No summary is always `thin`.

| Level | Rule | Reels | Share |
|---|---|---|---|
| thin | no summary, or score <= 7 | 106 | 14.0% |
| ok | score 8 to 10 | 403 | 53.4% |
| rich | score >= 11 | 246 | 32.6% |

Code: `src/reels_scrap/api/deps.py` (`quality`, `THIN_MAX_SCORE`, `RICH_MIN_SCORE`).
The target was "about the bottom 15% are thin".

## The distribution

| Percentile | 5 | 10 | 15 | 20 | 25 | 50 | 75 | 90 |
|---|---|---|---|---|---|---|---|---|
| facts | 4 | 5 | 5 | 6 | 6 | 7 | 8 | 8 |
| structured (non-empty) | 2 | 2 | 2 | 2 | 2 | 3 | 3 | 4 |
| score | 6 | 7 | 8 | 8 | 8 | 10 | 11 | 11 |

Facts count histogram: 0:2, 1:1, 2:1, 3:3, 4:43, 5:83, 6:165, 7:165, 8:284, 9:5,
10:1, 12+:2. Only 1 record has no summary.

## Why the score and not facts alone

Facts alone is too coarse. The prompt asks for 3 to 8 facts and most records sit at
6 to 8, so a cut on facts jumps from 6.6% thin (facts <= 4) to 17.6% (facts <= 5).
Adding the non-empty structured keys spreads the scores out: score <= 7 lands at
14.0%, close to the 15% target. Empty structured keys do not count. They are the
schema asking, not the model finding something.

## When to re-measure

Re-run this scan after a prompt or model change that moves the facts count (see the
`measuring-extraction-changes` skill). The thresholds are constants in one file, so a
change is one edit plus this doc.
