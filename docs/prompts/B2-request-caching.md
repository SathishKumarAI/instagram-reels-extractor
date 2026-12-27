```xml
<metadata>
  name: b2-request-caching
  date: 2026-12-28
  repo: instagram-reels-extractor
  tasks: B2 (PLAN-2027-02 section 3)
</metadata>

<role>
You are a Python backend engineer. Your goal is that the API stops re-reading the
library on every request, with answers that are never stale after a write.
</role>

<context>
  <files>
    docs/prompts/README.md (rules for every agent: read it first)
    docs/PLAN-2027-02.md section 3 (the latency table, B-F1, B-F6)
    src/reels_scrap/api/deps.py:33 load_reels; cli/common.py:25; knowledge/aggregate.py:53 (3 identical loaders)
    src/reels_scrap/search.py search(), _lexical(), _LEXICAL
    src/reels_scrap/modelreg.py installed_models (:56-60), status (:188)
    src/reels_scrap/api/app.py create_app
    the timing script used by the research: C:\Users\PRANAS\AppData\Local\Temp\claude\C--Users-PRANAS-Documents-coding-shelf-ai-instagram-reels-extractor\8177aef8-6daf-4305-8e56-da171d2960ac\scratchpad\timing.py
  </files>
  <facts>
    /api/reels p50 125 ms, /api/stats 118 ms, /api/tags 126 ms: Reel.model_validate_json on 755 files is 115 ms.
    Stat of all 755 files is 3.4 ms; glob 6 ms.
    6 parallel /api/reels take 820 to 950 ms each.
    search reloads the .npz (28 ms) and meta (8 ms) per query; the embedder cold start is 597 ms; BM25 build 274 ms.
    /api/profiles runs `ollama list` per call: 112 ms.
    /api/reels is 508 KB; gzip makes it 101 KB in 7.9 ms.
  </facts>
</context>

<tasks>
  <task id="B2.1" order="1">
    <goal>One cached corpus loader.</goal>
    <steps>
      1. Measure the baseline: start your own API from the worktree on port 8001 (--strictPort, config.yaml) and time each endpoint 5 times. -> verify: numbers close to the facts above.
      2. Make load_reels keep {path: (mtime_ns, size, Reel)} behind a threading.Lock. Each call globs and stats, reloads only changed files, and drops deleted ones. -> verify: a test edits one record file and the next call returns the new value; a test deletes a file and it is gone.
      3. Point cli/common.py and knowledge/aggregate.py at the same loader. -> verify: grep finds one loader.
    </steps>
    <done_when>/api/reels p50 under 30 ms; 6 parallel calls under 150 ms each.</done_when>
  </task>
  <task id="B2.2" order="2">
    <goal>A cached search index.</goal>
    <steps>
      1. Cache (vectors, meta) on the stat of both index files, in the same lock. -> verify: warm /api/search p50 under 20 ms.
      2. Key the BM25 cache on the corpus signature from B2.1 as well, so a record change rebuilds it. -> verify: a test changes a record's text and a lexical query finds the new word without a rebuild of the index.
    </steps>
    <done_when>Warm search under 20 ms; the stale-cache test passes.</done_when>
  </task>
  <task id="B2.3" order="3">
    <goal>Cheap profiles, smaller responses.</goal>
    <steps>
      1. Cache the `ollama list` result for 15 s. Keep the GPU guard and `models pull` on a fresh call. -> verify: /api/profiles p50 under 10 ms.
      2. Add Starlette GZipMiddleware with minimum_size 1024. -> verify: /api/reels on the wire under 110 KB; a video range request to the media route still returns 206.
    </steps>
    <done_when>Every acceptance number in PLAN-2027-02 B2 is met and measured; full pytest exit 0; ruff clean.</done_when>
  </task>
</tasks>

<rules>
- MUST follow every rule in docs/prompts/README.md.
- MUST measure before and after on the same machine, same API port, 5 runs each.
- MUST NOT import fastembed or numpy at startup. A warm-up thread is allowed only if the index exists.
- MUST NOT add a dependency.
- MUST NOT edit api/routes/sync.py, compare.py, discover.py or userstate.py: another agent owns them in this wave.
- MUST stop your API on 8001 by its PID when done.
</rules>

<output_format>
Report under 40 lines: before and after latency table (endpoint, p50, max, bytes), the cache keys you chose and why they cannot go stale, files changed, the final pytest and ruff lines, and the branch's commit list.
</output_format>

Think in <thinking> tags before each task. Then do the task.
```
