```xml
<metadata>
  name: b4-september-leftovers
  date: 2026-12-28
  repo: instagram-reels-extractor
  tasks: B4 (PLAN-2027-02 section 3)
</metadata>

<role>
You are a Python backend engineer. Your goal is to close four findings of the
2026-09-08 optimization audit that are still open, each with a measured result.
</role>

<context>
  <files>
    docs/prompts/README.md (rules for every agent: read it first)
    docs/reports/OPTIMIZATION-AUDIT-2026-09-08.md findings #1, #11, #12, #13, #15 (read each one's own fix and number)
    src/reels_scrap/api/routes/sync.py _log_tail (:55, reads the whole log)
    src/reels_scrap/docs.py build_master_index (:72, loads all records before slicing)
    src/reels_scrap/sources.py (:382, rewrites collection docs "even if nothing new")
    src/reels_scrap/extract/vision.py (:197 and text_summary.py:80 max_tokens=900 on the API backend; :203 tokens with no model key)
  </files>
  <facts>
    These 5 findings are all still open on 2026-12-28 (backend research run).
    Audit #11 measured build_master_index 0.128 s, expected 0.010 s after the fix.
    Audit #13: output/collections is 116 MB and rewritten each sync.
    Audit #1: max_tokens 900 truncates the API backend's JSON; the local backend uses 4000 or more.
    sources.py is 504 lines today; your change must not make it longer. B5 splits it later.
  </facts>
</context>

<tasks>
  <task id="B4.1" order="1">
    <goal>The four leftovers, one commit each.</goal>
    <steps>
      1. _log_tail: read only the last 64 KB. -> verify: a test with a 5 MB log returns the same last lines, and times both.
      2. build_master_index: stop loading records it does not show. -> verify: the time on the live library (read-only, into a temp dir) drops from about 0.128 s.
      3. Collection docs: skip the rebuild when the manifest is unchanged and nothing was ingested; add a --rebuild-docs flag to sync to force it. -> verify: a test runs a no-op poll twice and the doc file mtime does not change.
      4. API vision backend: raise max_tokens to 8000 (the audit's value) and record msg.model in tokens. -> verify: a test with a stubbed Anthropic client checks the request's max_tokens and the stored model.
    </steps>
    <done_when>Each item has a test and a number; full pytest exit 0; ruff clean; sources.py is 504 lines or fewer.</done_when>
  </task>
</tasks>

<rules>
- MUST follow every rule in docs/prompts/README.md.
- MUST NOT call the real Anthropic API or any model. Stub the client.
- MUST NOT run sync. Test poll functions with stubs.
- MUST NOT write to the main repo's output/.
- MUST NOT edit knowledge/, ratelimit.py, observability.py, pipeline.py or extract/__init__.py: another agent owns them in this wave. In vision.py, change only :197 and :203.
- MUST update the audit doc's status column for each closed finding.
</rules>

<output_format>
Report under 40 lines: per finding: test name, before and after number, commit hash; files changed; the final pytest and ruff lines; sources.py line count.
</output_format>

Think in <thinking> tags before each task. Then do the task.
```
