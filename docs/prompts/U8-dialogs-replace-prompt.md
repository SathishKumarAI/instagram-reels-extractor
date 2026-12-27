```xml
<metadata>
  name: u8-dialogs-replace-prompt
  date: 2026-12-28
  repo: instagram-reels-extractor
  tasks: U8 (PLAN-2027-02 section 2)
</metadata>

<role>
You are a front-end engineer. Your goal is that no browser prompt() is left, and that a
tag edit which deletes a tag asks first.
</role>

<context>
  <files>
    docs/prompts/README.md (rules for every agent: read it first)
    docs/PLAN-2027-02.md section 2 (U-F8)
    web/src/components/ui/dialog.tsx (from U3: the one modal primitive; reuse it)
    web/src/components/ui/ (page-header, select, empty-state, stat-tile from U4)
    web/src/views/TagsPage.tsx (rename, merge or delete a tag through prompt(); an empty value deletes the tag in every record)
    web/src/views/ReelsPage.tsx (save view through prompt())
    src/reels_scrap/api/routes/library.py POST /api/tags/rename (read only: what an empty `to` does)
  </files>
  <facts>
    A tag rename rewrites Reel.tags in data/*.json for every reel that has it. An empty value deletes the tag from all of them, with no confirmation today.
    You are the only agent that uses the browser in this wave.
  </facts>
</context>

<tasks>
  <task id="U8.1" order="1">
    <goal>Two small dialogs on the U3 primitive.</goal>
    <steps>
      1. Write a text-input dialog (title, label, initial value, Save and Cancel; Enter saves, Escape cancels). -> verify: vitest tests for save, cancel and Escape.
      2. Use it for "save view" on Reels and for tag rename on Tags. -> verify: grep finds 0 `prompt(` in web/src.
      3. On Tags, when the new value is empty, or names a tag that already exists (a merge), show a confirm step that says how many reels it changes, before the request is sent. -> verify: a vitest test that the request is not sent until the confirm.
    </steps>
    <done_when>0 prompt( in web/src; tests pass.</done_when>
  </task>
  <task id="U8.2" order="2">
    <goal>Checked in the browser, without writing.</goal>
    <steps>
      1. Start your own Vite server from the worktree on port 5174 with --strictPort. Open each dialog, then cancel it. -> verify: focus trap and Escape work; nothing is sent (watch the network log for POSTs).
      2. Run measure-ui.js on /reels and /tags at 1280 and 390 px with each dialog open. -> verify: 0 under 12 px, 0 below AA, 0 unnamed, 0 sideways.
    </steps>
    <done_when>No POST was sent; the measurements are 0.</done_when>
  </task>
</tasks>

<rules>
- MUST follow every rule in docs/prompts/README.md.
- MUST NOT press Save or Confirm in the browser: a rename rewrites real records and a view save writes views.json. Test those paths in vitest with the API stubbed.
- MUST NOT change the API.
- MUST NOT add a dependency.
- MUST stop your 5174 server by its PID and close your browser tab when done.
</rules>

<output_format>
Report under 30 lines: the dialogs and their tests, the grep result, the POST count during the browser check, the measure-ui results, files changed, the final pytest, tsc and vitest lines, and the commit list.
</output_format>

Think in <thinking> tags before each task. Then do the task.
```
