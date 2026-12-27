# Research — vision model bench

Which vision model should read a reel, and **why** do models disagree about what a
reel says? This folder is the running record: the plan, the prompt behind every
build step, and the measured results.

## Map

| File | What it holds |
|---|---|
| `../superpowers/specs/2026-08-05-vision-model-bench-design.md` | the design that was approved before any code |
| `PLAN.md` | phases, status, what each phase must prove |
| `prompts/` | one file per build step: the prompt written **before** the code |
| `MODELS.md` | every model: architecture, role in the experiment, links, and the knobs that change its answer |
| `UI-TABS.md` | every tab: what it is for, what it reads, the gotcha |
| `COSTS.md` | what each cost number means and where it is produced |
| `BENCH-<date>.md` | measured results + the written why-they-differ analysis |
| `QUALITY-BADGE-2027-01.md` | the thin / ok / rich badge: live distribution and the chosen thresholds |
| `../WORKFLOW-RESEARCH.md` | earlier diagnosis: transcript/OCR coverage gaps |
| `MODEL-REBENCH-2027-01.md` | M5: qwen3vl-8b vs reels-vision under the v2 prompt; keep reels-vision (sponsorship 6/17 to 2/17, 2x slower) |
| `SEARCH-HYBRID-2027-01.md` | hybrid vs dense vs BM25 on the live index: recall@8, MRR, latency, threats to validity |
| `SEARCH-INDEX-FIELDS-2027-01.md` | M3: index tags, key points, on-screen text? Held-out caption set; recall@8 0.800 to 0.795, so no |
| `GROUNDING-2027-01.md` | share of facts the caption, transcript and on-screen text do not support, per arm; threshold and threats |
| `RAG-CONTEXT-2027-01.md` | chat context, one sentence per reel vs summary + timed facts: 20 frozen questions, supported citations, decision |
| `rag-context-questions-2027-01.json` | the 20 M2 questions, committed before any model call |

## Method

1. One fixed, stratified sample of reels (`output/bench/sample.json`), seeded and
   reused by every arm — the models are the only variable.
2. Cached frames and transcripts are reused, so two models see identical input.
3. Every model's output is stored as a named variant on the reel
   (`reel.variants["<profile>"]`), never overwriting another model's.
4. Metrics are computed by code; the narrative is written from quoted claims that
   the models actually disagreed on, and ships next to the numbers so it can be
   checked against them.

## Rules this project keeps

- **Nothing implicit.** Model downloads are explicit commands, never triggered by
  a run.
- **Failures are data.** A model that fails a reel gets an error row, not a
  quietly thinner average.
- **The bench does not decide.** It produces evidence; changing the default
  production backend is a separate, deliberate change.

## See also

- [MODELS.md](MODELS.md) · [COSTS.md](COSTS.md) · [UI-TABS.md](UI-TABS.md)
- [BENCH-2026-08-06.md](BENCH-2026-08-06.md) — the current results
- [../README.md](../README.md) — the documentation index
