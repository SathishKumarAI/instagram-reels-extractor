```xml
<metadata>
  name: u2-responsive-shell
  date: 2026-12-28
  repo: instagram-reels-extractor
  tasks: U2 (PLAN-2027-02 section 2)
</metadata>

<role>
You are a front-end engineer. Your goal is an app shell that works from 390 px to
desktop, with navigation grouped as the plan says and one scroll container.
</role>

<context>
  <files>
    docs/prompts/README.md (rules for every agent: read it first)
    docs/PLAN-2027-02.md section 2 (U-F9, the information architecture table)
    web/src/App.tsx (sidebar, nav list, Back/Home bar at about :60-86, theme select)
    web/src/components/WhatsNew.tsx (the version chip lives in the sidebar)
    web/scripts/measure-ui.js (from U1: reuse it; inject *{transition:none!important} before measuring)
  </files>
  <facts>
    At 390 px the 224 px sidebar stays and the page scrolls sideways: scrollWidth 579 px, clientWidth 378 px.
    /sync scrolls the whole document (scrollHeight 1,546 px), so two scrollbars show.
    13 flat nav entries today. The plan groups them: Library (Reels, Reader, Tags, Table, Board), Research (Search, Ask, Knowledge), Ingest (Sources, Sync, Discover), Lab (Compare). Overview is reached from the logo.
    This package groups and re-labels; it does NOT merge pages. Table, Board and Sync stay as their own routes (U5 and U7 merge them later).
    The browser window will not resize. Measure narrow widths in a same-origin iframe of the given width, and remove it after.
    You are the only agent that uses the browser in this wave.
  </facts>
</context>

<tasks>
  <task id="U2.1" order="1">
    <goal>Baseline.</goal>
    <steps>
      1. Start your own Vite server from the worktree on port 5174 with --strictPort. -> verify: it loads.
      2. On all 13 routes, record scrollWidth vs clientWidth at 390, 768 and 1280 px, and document scrollHeight vs innerHeight. -> verify: a table of numbers.
    </steps>
    <done_when>Baseline table exists.</done_when>
  </task>
  <task id="U2.2" order="2">
    <goal>A responsive, grouped shell.</goal>
    <steps>
      1. Split App.tsx into components/shell/Sidebar.tsx and components/shell/Header.tsx. Keep every route path unchanged. -> verify: all 13 routes render.
      2. Sidebar: group headings as the facts list. At 1024 px and below, collapse to icons (64 px wide or less, each icon with an aria-label and a title). Below 768 px, hide it behind a menu button that opens it as an off-canvas drawer with role="dialog", Escape to close and focus returned to the menu button. -> verify: each breakpoint by measurement.
      3. Header: one sticky bar with the page title, and the theme select moved here with a visible or aria label. Remove the separate Back/Home bar. -> verify: no route lost a control it had.
      4. Make main the only scroll container on every route. -> verify: document scrollHeight equals innerHeight on all routes, including /sync.
    </steps>
    <done_when>scrollWidth equals clientWidth at 390, 768 and 1280 px on all 13 routes; one scroll container on all routes; the U1 numbers stay at 0 under 12 px and 0 below AA.</done_when>
  </task>
</tasks>

<rules>
- MUST follow every rule in docs/prompts/README.md.
- MUST NOT change any route path, and MUST NOT merge or remove pages.
- MUST NOT click anything that writes (Sync now, Retry, Dismiss, Re-run, Use this version, Save view, Add, uploads).
- MUST NOT add a dependency.
- MUST keep the U1 colour roles (text-muted, ink colours); no new raw colour literals.
- MUST stop your 5174 server by its PID and close your browser tab when done.
</rules>

<output_format>
Report under 50 lines: before and after table (route x width: overflow px; scroll containers), screenshots at 390 px and desktop (paths), files changed, the final pytest, tsc and vitest lines, and the commit list.
</output_format>

Think in <thinking> tags before each task. Then do the task.
```
