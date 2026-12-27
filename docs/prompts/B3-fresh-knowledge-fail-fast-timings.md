```xml
<metadata>
  name: b3-fresh-knowledge-fail-fast-timings
  date: 2026-12-28
  repo: instagram-reels-extractor
  tasks: B3 (PLAN-2027-02 section 3), COD-737
</metadata>

<role>
You are a Python backend engineer. Your goal is that the Knowledge tab always covers
the whole library, that a configuration error fails at once, and that a run report
says where the time went.
</role>

<context>
  <files>
    docs/prompts/README.md (rules for every agent: read it first)
    docs/PLAN-2027-02.md section 3 (B-F4, B-F5)
    src/reels_scrap/knowledge/aggregate.py (cache at :102-107; build_knowledge)
    src/reels_scrap/api/routes/qa.py (GET /api/knowledge, ?rebuild=true)
    src/reels_scrap/corpus.py (the cached loader and corpus signature from B2: reuse them)
    src/reels_scrap/ratelimit.py (with_retry, fatal at :40-66)
    src/reels_scrap/extract/__init__.py (:63-71 outer retry), src/reels_scrap/extract/vision.py (:312 inner retry loop)
    src/reels_scrap/observability.py (ReelOutcome, RunReport), src/reels_scrap/pipeline.py
    src/reels_scrap/api/routes/sync.py _run_report (reads stages values: keep it working)
    web/src/views/KnowledgePage.tsx (if the rebuild call changes method)
  </files>
  <facts>
    /api/knowledge reports total_reels 606; the library has 755. knowledge.json is dated 2026-07-24. Sync never rebuilds it.
    GET /api/knowledge?rebuild=true writes a file.
    run.log has 790 "vision failed (attempt N/N): ffmpeg not found" retries and 34 for '"Reel" object has no field' (July). Each deterministic error sleeps about 15 s per reel.
    The inner vision loop and the outer with_retry multiply to 9 attempts per reel; only GpuContended is fatal.
    run_report.json stages hold only ok/skip/error; no timing.
  </facts>
</context>

<tasks>
  <task id="B3.1" order="1">
    <goal>Knowledge that is never stale.</goal>
    <steps>
      1. Write a failing test: a knowledge.json built from 1 reel, then 2 reels on disk; load_knowledge returns total_reels 2. -> verify: fails on origin/main.
      2. Rebuild when the stored corpus signature differs from corpus.py's. Store the signature in knowledge.json. -> verify: the test passes; an unchanged corpus does not rebuild (test with a counter).
      3. Move the forced rebuild to POST /api/knowledge/rebuild and update KnowledgePage.tsx if it calls it. -> verify: GET never writes (test).
      4. Measure build_knowledge on the live library (read-only: build into a temp output dir). -> verify: seconds reported.
    </steps>
    <done_when>Live /api/knowledge on your own API (port 8002) reports total_reels 755.</done_when>
  </task>
  <task id="B3.2" order="2">
    <goal>Fail fast on deterministic errors.</goal>
    <steps>
      1. Write a failing test: a stubbed local backend that always raises FileNotFoundError("ffmpeg") is called once, not 9 times; a pydantic ValidationError is called once. -> verify: fails on origin/main.
      2. Treat FileNotFoundError, pydantic ValidationError and KeyError as fatal in with_retry; give the outer loop 1 attempt for the local backend. Keep network errors and timeouts retrying. -> verify: a stubbed timeout still retries.
    </steps>
    <done_when>The tests pass; a transient error still retries.</done_when>
  </task>
  <task id="B3.3" order="3">
    <goal>Seconds per stage in the run report.</goal>
    <steps>
      1. Record perf_counter seconds per stage per reel in ReelOutcome; write them as "seconds": {stage: s} beside "stages". -> verify: a pipeline test with stubbed stages finds seconds for each stage.
      2. Keep "stages" values unchanged so _run_report and the Sync tab still read them. -> verify: the existing sync status tests pass.
    </steps>
    <done_when>Full pytest exit 0; ruff clean.</done_when>
  </task>
</tasks>

<rules>
- MUST follow every rule in docs/prompts/README.md.
- MUST write each test before its fix and show it failing.
- MUST NOT run sync, a model, or the real vision backend. Stub them.
- MUST NOT write to the main repo's output/; build knowledge into a temp directory when you measure.
- MUST NOT edit sync.py other than reading _run_report, or docs.py, sources.py, vision.py lines outside :312: another agent owns them in this wave.
- MUST stop your API on 8002 by its PID when done.
</rules>

<output_format>
Report under 40 lines: test names with results before and after, build_knowledge seconds, total_reels on your API, files changed, the final pytest and ruff lines, and the commit list.
</output_format>

Think in <thinking> tags before each task. Then do the task.
```
