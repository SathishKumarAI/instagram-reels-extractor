# Chat context: one sentence per reel vs summary and timed facts (M2)

**Decision: keep `context="row"` as the default.** The richer `"reel"` context raised
supported citations by 1.5 points at the plan's threshold, far under the 10 points the
decision rule needs. The code stays behind the parameter, because the metric is near
its ceiling and a stricter threshold shows a gap the rule did not test.

Measured 2026-12-27, one run per arm, same index, same model (`claude-cli`, Sonnet
4.6), 40 Claude calls, no other model, GPU or Instagram request.

## The two arms

| Arm | Retrieval | What each source sends |
|---|---|---|
| `row` (default) | hybrid search, k=8, one source per reel | the best row's text: a summary or one fact |
| `reel` | hybrid search, k=20, grouped by reel, top 6 reels | title, the record's summary, the top 3 matched facts as `[id @ mm:ss]` |

Code: `answer_question(cfg, q, context="row" | "reel")` in `src/reels_scrap/chat/rag.py`;
the prompt in `chat/prompts.py`. Tests: `tests/test_rag.py`, `claude_text` stubbed.

## Method

| Step | What it does |
|---|---|
| Questions | 20, drafted by the agent and committed before any call (`0bbd4ca`, file `rag-context-questions-2027-01.json`) |
| Mix | 8 factual lookups, 6 "which reels say X", 6 synthesis; topics over dev tools, AI, fitness and rehab, careers and PhD, pickleball, books, anime, mindset |
| Run | each question once per arm, sequential; raw answers kept in the scratchpad, not in git |
| Sentences | split on `.`, `!`, `?` and new lines; a sentence with a `[id]` or `[id @ mm:ss]` and content tokens is a cited sentence |
| (a) Valid citation | the answer cites at least one id that was in the arm's retrieved set |
| (b) Supported | a cited sentence, its brackets removed, has support at or over `THRESHOLD = 0.5` against the cited reels' summary, facts, transcript and caption (tokens and `support()` from `scripts/grounding_check.py`). A cite to an id outside the retrieved set is unsupported |
| (c) Length | answer characters |
| (d) No answer | the answer is empty or starts with "Not in the archive" |

The support source is the same for both arms: the cited reel's full text, not only
what the prompt sent. So (b) asks "is the claim in the reel", not "was it in the
prompt".

## Results

| Metric | `row` | `reel` | Change |
|---|---|---|---|
| (a) answers with a valid citation | 19 / 20 | 19 / 20 | 0 |
| (b) supported cited sentences, micro | 118 / 124 = 95.2% | 147 / 152 = 96.7% | +1.5 points |
| (b) same, mean per question | 95.1% | 96.8% | +1.7 points |
| (c) answer length, median chars | 1,125 | 1,166 | +4% |
| (c) same, mean | 1,026 | 1,144 | +11% |
| (d) no answer | 3 / 20 | 2 / 20 | -1 |
| Prompt size, median chars | 2,517 | 3,621 | +44% |
| Reels sent, median | 7 | 6 | -1 |
| Citations with a timestamp | 0 of 149 | 59 of 174 | new |
| Time per answer, median | 12.0 s | 12.4 s | +0.4 s |

The one answer with no valid citation is the same question in both arms: both
answered "Not in the archive."

### Threshold sensitivity (not the decision rule)

| Threshold | `row` (b) | `reel` (b) | Change |
|---|---|---|---|
| 0.5 (plan) | 95.2% | 96.7% | +1.5 |
| 0.7 | 72.6% | 79.6% | +7.0 |
| 0.8 | 55.6% | 67.8% | +12.2 |

The rule was fixed at 0.5 before the run. Choosing 0.8 after seeing this table would
be tuning the metric to the result, so the decision stays on 0.5.

## Per question

`sup/cs` is supported over cited sentences at 0.5. Change is in points.

| Q | Kind | `row` sup/cs | `reel` sup/cs | Change | Note |
|---|---|---|---|---|---|
| F1 | factual | 5/5 | 8/8 | 0 | |
| F2 | factual | 6/7 | 7/7 | +14 | |
| F3 | factual | 9/10 | 13/14 | +3 | |
| F4 | factual | 0/0 | 0/0 | n/a | no answer in both arms |
| F5 | factual | 8/8 | 7/7 | 0 | |
| F6 | factual | 14/14 | 14/14 | 0 | |
| F7 | factual | 4/4 | 6/6 | 0 | |
| F8 | factual | 5/6 | 5/6 | 0 | |
| W1 | which | 3/4 | 6/6 | +25 | |
| W2 | which | 7/8 | 11/12 | +4 | |
| W3 | which | 4/4 | 5/6 | **-17** | regressed |
| W4 | which | 4/4 | 6/6 | 0 | |
| W5 | which | 9/9 | 7/7 | 0 | |
| W6 | which | 6/6 | 7/7 | 0 | |
| S1 | synthesis | 3/3 | 5/5 | 0 | both start "Not in the archive", then give a partial answer |
| S2 | synthesis | 6/6 | 6/6 | 0 | |
| S3 | synthesis | 6/7 | 8/9 | +3 | |
| S4 | synthesis | 8/8 | 10/10 | 0 | |
| S5 | synthesis | 8/8 | 11/11 | 0 | |
| S6 | synthesis | 3/3 | 5/5 | 0 | `row` said "Not in the archive" first; `reel` answered |

**Regressions:** one question, W3 (internship tips), from 4 of 4 to 5 of 6. Its one
unsupported sentence is short: 3 content tokens, 1 found in the cited reel (support
0.33). On a question with 6 cited sentences, one sentence moves the share 17 points.

## What it shows

| Finding | Evidence |
|---|---|
| Both arms are near the ceiling at 0.5 | 95% and 97%: a sentence the model builds from a reel's own summary nearly always shares half its words with that reel |
| `reel` makes more cited claims, not less grounded ones | 152 vs 124 cited sentences, at the same or higher support |
| `reel` gives timed citations | 59 of 174 cites carry `@ mm:ss`; `row` cannot, because it sends no time |
| `reel` costs 44% more prompt, almost no time | median 3,621 vs 2,517 chars, 12.4 vs 12.0 s |
| The gap grows with a stricter threshold | +7 at 0.7, +12 at 0.8: more of `reel`'s sentences match the reel's words closely |

## Threats to validity

| Threat | Effect |
|---|---|
| The agent drafted the questions | they may suit the library's strong topics; they were frozen before the run, so they were not tuned to it |
| Overlap penalises paraphrase | a correct reworded claim scores as unsupported; both arms pay this, but a longer context may invite closer wording |
| Ceiling at 0.5 | a 10-point rise was hard to reach from 95%; the rule could not pass on this metric whatever the context did |
| The support source is the whole reel | a claim from the reel's transcript passes even when the prompt did not send it; this measures "in the reel", not "in the prompt" |
| One run per arm | Claude is not deterministic; a 1.5-point change on about 140 sentences is inside run-to-run noise |
| 20 questions | one question moves the micro share by up to 5 points |
| Sentence splitting | list items without a full stop merge with the next line only at a new line; a long list item with one cite counts as one sentence |

## Decision

The rule from `docs/PLAN-2027-02.md` M2: the new arm wins if (b) rises by 10 points
or more and (a) does not drop. (a) held at 19 of 20; (b) rose 1.5 points. **The new
arm does not win.** The default stays `context="row"`.

The `"reel"` code stays, behind the parameter, and is not removed:

- it is about 50 lines with three tests, and adds no dependency;
- it is the only path that gives timed citations, which the UI can link to a frame;
- the stricter thresholds show a gap that a less saturated metric (an entailment
  check, or support against the prompt only) should test before anyone decides
  again.

## Next

- A second metric that is not at the ceiling: support against what the prompt sent,
  or a small entailment model. Then rerun both arms on the same frozen questions.
- If timed citations are wanted in the UI on their own merit, that is a product
  decision, not a grounding one; this page says they cost 44% more prompt.
