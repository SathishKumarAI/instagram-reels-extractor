```xml
<metadata>
  name: u3-names-and-dialogs
  date: 2026-12-28
  repo: instagram-reels-extractor
  tasks: U3 (PLAN-2027-02 section 2)
</metadata>

<role>
You are a front-end accessibility engineer. Your goal is that every control has a
name, and that every overlay behaves as a real modal dialog.
</role>

<context>
  <files>
    docs/prompts/README.md (rules for every agent: read it first)
    docs/PLAN-2027-02.md section 2 (U-F4, U-F5)
    web/scripts/measure-ui.js (reuse it; inject *{transition:none!important} before you measure)
    web/src/views/ReelDrawer.tsx (:33, a plain div, not a dialog)
    web/src/components/shell/Header.tsx (the nav drawer from U2: focus moves in, but Tab is not trapped)
    web/src/components/WhatsNew.tsx (the one dialog that already has role and Escape)
    web/src/views/TablePage.tsx (:144 and :167, row checkboxes and link icons with no name)
    web/src/views/HomePage.tsx (8 "recently added" thumbnail buttons with no name)
  </files>
  <facts>
    Unnamed controls today (databricks-light): 1,511 on /table, 8 on /home, 1 each on /sources, /compare, /research.
    Escape does not close the reel drawer while its tag input has focus.
    Three overlays exist: the reel drawer, the nav drawer, What's new. Each has its own code.
    The browser window does not resize; use a same-origin iframe for narrow widths.
    You are the only agent that uses the browser in this wave.
  </facts>
</context>

<tasks>
  <task id="U3.1" order="1">
    <goal>Baseline.</goal>
    <steps>
      1. Start your own Vite server from the worktree on port 5174 with --strictPort. -> verify: it loads.
      2. Record unnamed controls on all 13 routes, and on /reels with the reel drawer open. -> verify: a table.
    </steps>
    <done_when>Baseline table exists.</done_when>
  </task>
  <task id="U3.2" order="2">
    <goal>One dialog primitive.</goal>
    <steps>
      1. Write web/src/components/ui/dialog.tsx: role="dialog", aria-modal, a label, Tab and Shift+Tab trapped inside, Escape closes from any focused element including inputs, focus returns to the opener, backdrop click closes. -> verify: a vitest test for each behaviour.
      2. Use it for the reel drawer, the nav drawer and What's new. Keep each one's look. -> verify: each opens, traps focus and closes in the browser.
    </steps>
    <done_when>Three overlays use one primitive; the tests pass.</done_when>
  </task>
  <task id="U3.3" order="3">
    <goal>A name for every control.</goal>
    <steps>
      1. Name the Table row checkboxes ("Select <title>") and link icons ("Open <title> on Instagram"), the Home thumbnails, and the 3 single controls. -> verify: measure-ui.js finds 0 unnamed controls on all 13 routes and with the drawer open.
      2. Re-run the U1 and U2 checks. -> verify: 0 under 12 px, 0 below AA, 0 sideways at 390 px.
    </steps>
    <done_when>0 unnamed controls everywhere; npx tsc -b exits 0; vitest passes.</done_when>
  </task>
</tasks>

<rules>
- MUST follow every rule in docs/prompts/README.md.
- MUST NOT click anything that writes (Sync now, Retry, Dismiss, Re-run, Use this version, Save view, Add, uploads, tag edits).
- MUST NOT replace the prompt() calls: that is U8.
- MUST NOT add a dependency.
- MUST stop your 5174 server by its PID and close your browser tab when done.
</rules>

<output_format>
Report under 40 lines: before and after unnamed-control table, the dialog behaviours with their test names, files changed, the final pytest, tsc and vitest lines, and the commit list.
</output_format>

Think in <thinking> tags before each task. Then do the task.
```
