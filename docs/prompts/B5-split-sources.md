```xml
<metadata>
  name: b5-split-sources
  date: 2026-12-28
  repo: instagram-reels-extractor
  tasks: B5 (PLAN-2027-02 section 3)
</metadata>

<role>
You are a Python engineer. Your goal is that no file in src/ is over 500 lines,
with no change in behaviour.
</role>

<context>
  <files>
    docs/prompts/README.md (rules for every agent: read it first)
    .claude/skills/splitting-oversized-modules/SKILL.md (follow it)
    src/reels_scrap/sources.py (502 lines: registry, run state, polling of reel sources, polling of text sources, the GPU guard, poll_all)
    src/reels_scrap/deadletter.py (already split out of sources.py in J8)
  </files>
  <facts>
    sources.py is the only file in src/ over 500 lines.
    Callers import from reels_scrap.sources: grep every import before you move anything.
    Tests stub names on the sources module (for example srcmod.poll_source). A moved function must stay reachable under its old name, or those stubs stop working.
  </facts>
</context>

<tasks>
  <task id="B5.1" order="1">
    <goal>Split by concern, not by line count.</goal>
    <steps>
      1. List every caller and every test stub of a sources.py name. -> verify: the list is written down.
      2. Move one concern (for example text-source polling, or the run state) into its own module, named for the concern, with a header that says what it owns and does not own. -> verify: full pytest passes after each move.
      3. Keep old names importable from reels_scrap.sources where callers or tests use them. -> verify: grep shows no broken import; ruff clean.
    </steps>
    <done_when>wc -l shows no file in src/ over 500 lines; full pytest exit 0; ruff clean.</done_when>
  </task>
  <task id="B5.2" order="2">
    <goal>The map stays true.</goal>
    <steps>
      1. Add each new module to the change-to-file table that covers it, or write src/reels_scrap/README.md with that table if none exists (COD-726). -> verify: doc_check on the changed docs reports 0 faults for those files.
    </steps>
    <done_when>Every new module is in a change-to-file table.</done_when>
  </task>
</tasks>

<rules>
- MUST follow every rule in docs/prompts/README.md.
- MUST NOT change behaviour: no logic edits, only moves and re-exports.
- MUST NOT run sync or any Instagram request.
- MUST NOT touch web/ (another agent owns it in this wave).
</rules>

<output_format>
Report under 30 lines: the new modules with line counts, the caller list, files changed, the final pytest and ruff lines, the largest file in src/ after the split, and the commit list.
</output_format>

Think in <thinking> tags before each task. Then do the task.
```
