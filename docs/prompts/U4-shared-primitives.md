```xml
<metadata>
  name: u4-shared-primitives
  date: 2026-12-28
  repo: instagram-reels-extractor
  tasks: U4 (PLAN-2027-02 section 2)
</metadata>

<role>
You are a front-end engineer. Your goal is that the 13 pages are built from one set of
page primitives, with no change to the text any page shows.
</role>

<context>
  <files>
    docs/prompts/README.md (rules for every agent: read it first)
    docs/PLAN-2027-02.md section 2 (U-F6)
    web/src/components/ui/ (card, badge, button, input, dialog: the existing primitives)
    web/src/components/shell/Header.tsx (it already shows the page title from nav.ts titleFor)
    web/scripts/measure-ui.js
    page headers: ComparePage:157, DiscoverPage:95, HomePage:40, KanbanPage:33, KnowledgePage:74, ReelsPage:201, ResearchChat:43, SearchPage:31, SourcesPage:204, SyncPage:200, TablePage:94, TagsPage:45; ReaderPage:87
    select styles: ReelsPage:41 and ReaderPage:78 (selCls), ReaderPage:313, TablePage:101,111, SourcesPage:242, ModelSelect:50
    stat tiles: HomePage.tsx:11 Stat, ComparePage.tsx:23 Metric, the SyncPage step tiles
    empty and loading states: KnowledgePage:16, ReaderPage:170, SearchPage:41-43, SyncPage:120, KanbanPage:61
  </files>
  <facts>
    Line numbers are from 2026-12-28 and may have moved: find each by its content.
    13 hand-written h1 headers with margins mb-1, mb-3, mb-4 and mb-5; 6 select styles; 10 or more empty-state variants.
    After U2, every page shows its title twice: in the header and in its own h1.
    You are the only agent that uses the browser in this wave. Another agent works in src/reels_scrap/search.py and scripts/.
  </facts>
</context>

<tasks>
  <task id="U4.1" order="1">
    <goal>A snapshot to diff against.</goal>
    <steps>
      1. Start your own Vite server from the worktree on port 5174 with --strictPort. -> verify: it loads.
      2. For each of the 13 routes, save document.querySelector("main").innerText to a file in your scratchpad. -> verify: 13 files.
    </steps>
    <done_when>13 text snapshots exist.</done_when>
  </task>
  <task id="U4.2" order="2">
    <goal>Four primitives, used everywhere.</goal>
    <steps>
      1. Write components/ui/page-header.tsx (subtitle and actions; the title stays in the shell header, so pages stop repeating it), select.tsx (one style), empty-state.tsx (empty, loading and error), stat-tile.tsx. -> verify: a vitest test per primitive.
      2. Replace the hand-written versions on every page, one page per commit if that is easier to review. -> verify: grep finds no h1 in web/src/views and no local selCls.
    </steps>
    <done_when>All 13 pages use the primitives.</done_when>
  </task>
  <task id="U4.3" order="3">
    <goal>Prove nothing the user reads changed.</goal>
    <steps>
      1. Take the 13 snapshots again and diff them. The only allowed differences are the removed duplicate titles and unified empty-state wording. -> verify: list every other difference and fix it.
      2. Re-run measure-ui.js on all 13 routes at 1280 and 390 px. -> verify: 0 under 12 px, 0 below AA, 0 unnamed, 0 sideways.
      3. Check that computed padding of every select is identical across pages. -> verify: one value.
    </steps>
    <done_when>The diff shows only the allowed changes; npx tsc -b exits 0; vitest passes.</done_when>
  </task>
</tasks>

<rules>
- MUST follow every rule in docs/prompts/README.md.
- MUST NOT change what a page shows other than the allowed differences in U4.3.
- MUST NOT merge pages or change routes: that is U5 and U7.
- MUST NOT click anything that writes.
- MUST NOT add a dependency.
- MUST stop your 5174 server by its PID and close your browser tab when done.
</rules>

<output_format>
Report under 50 lines: the primitives and the files each replaced, the snapshot diff summary, the measure-ui results, files changed, the final pytest, tsc and vitest lines, and the commit list.
</output_format>

Think in <thinking> tags before each task. Then do the task.
```
