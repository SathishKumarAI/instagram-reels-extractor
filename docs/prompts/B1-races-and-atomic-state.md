```xml
<metadata>
  name: b1-races-and-atomic-state
  date: 2026-12-28
  repo: instagram-reels-extractor
  tasks: B1 (PLAN-2027-02 section 3), COD-736, COD-179
</metadata>

<role>
You are a Python backend engineer. Your goal is that no API job can start twice and no
user-state write can be lost or left half-written.
</role>

<context>
  <files>
    docs/prompts/README.md (rules for every agent: read it first)
    docs/PLAN-2027-02.md section 3 (B-F2, B-F3)
    src/reels_scrap/api/routes/sync.py (_SYNC; check at :219, set at :272)
    src/reels_scrap/api/routes/compare.py (_BATCH; :170, :198)
    src/reels_scrap/api/routes/discover.py (_DISCOVER; :37-57)
    src/reels_scrap/userstate.py (annotate :45, save_view :73, delete_view :80)
    docs/reports/OPTIMIZATION-AUDIT-2026-09-08.md finding #5 (the 200-thread annotate test)
  </files>
  <facts>
    Between the check and the set, sync validation runs an `ollama list` subprocess (about 120 ms).
    Two sync threads mean parallel Instagram calls, which CLAUDE.md forbids.
    userstate writes the whole JSON file with no lock and no temp-file rename.
  </facts>
</context>

<tasks>
  <task id="B1.1" order="1">
    <goal>A failing test for each race, first.</goal>
    <steps>
      1. Write a test: 10 threads POST /api/sync with poll_all stubbed. Expect 1 accepted job and 9 responses with 409. -> verify: it fails on origin/main.
      2. Write the same test for the batch compare start and the discover start. -> verify: each fails or shows the race.
      3. Write a test: 200 threads annotate 200 different reels. Expect 200 of 200 kept. -> verify: it fails or is flaky on origin/main.
    </steps>
    <done_when>The tests exist and show the defects.</done_when>
  </task>
  <task id="B1.2" order="2">
    <goal>Check and set in one step.</goal>
    <steps>
      1. For each job (sync, batch compare, discover), take a module threading.Lock, check `running`, and set it before any slow validation. -> verify: the tests from B1.1 pass.
      2. If validation fails, reset `running` before you return the 4xx. -> verify: a test sends an invalid request, then a valid one, and the valid one starts.
    </steps>
    <done_when>All race tests pass 20 runs in a row.</done_when>
  </task>
  <task id="B1.3" order="3">
    <goal>Locked, atomic user state.</goal>
    <steps>
      1. Put annotate, save_view and delete_view behind one lock. Write to a temp file in the same folder, then os.replace. -> verify: the 200-thread test passes 20 runs in a row.
      2. Make sure a crash during the write leaves the old file. -> verify: a test makes the write raise and the old content is still there.
    </steps>
    <done_when>Full pytest exit 0; ruff clean.</done_when>
  </task>
</tasks>

<rules>
- MUST follow every rule in docs/prompts/README.md.
- MUST write each test before its fix and show it failing.
- MUST NOT call the real poll_all, discover or compare in tests: stub them.
- MUST NOT add a dependency. Use threading and os from the standard library.
- MUST NOT change endpoint shapes or status codes other than the new 409 cases.
- MUST NOT edit files outside the list above and tests/, except the api README if a behaviour row changes.
</rules>

<output_format>
Report under 40 lines: each test name with its result before and after the fix, the 20-run results, files changed, the final pytest and ruff lines, and the branch's commit list.
</output_format>

Think in <thinking> tags before each task. Then do the task.
```
