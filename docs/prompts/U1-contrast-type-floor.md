```xml
<metadata>
  name: u1-contrast-type-floor
  date: 2026-12-28
  repo: instagram-reels-extractor
  tasks: U1 (PLAN-2027-02 section 2)
</metadata>

<role>
You are a front-end engineer. Your goal is that all text in the app is 12 px or larger
and that body text reaches a 4.5:1 contrast ratio in every theme.
</role>

<context>
  <files>
    docs/prompts/README.md (rules for every agent: read it first)
    docs/PLAN-2027-02.md section 2 (findings U-F1, U-F2)
    web/src/index.css, web/tailwind.config.js, web/src/lib/theme.ts (themes and colour tokens)
    web/src/components/ui/badge.tsx, components/HandTags.tsx, ModelBadge.tsx, QualityBadge.tsx
    inline sizes: ReelsPage.tsx:378, TablePage.tsx:186, ReaderPage.tsx:126, DiscoverPage.tsx:37, SyncPage.tsx:42
  </files>
  <facts>
    Stack: React 18.3.1, Tailwind 3.4, Vite. 5 themes in theme.ts.
    Muted text today is `text-overlay0`: 1.69:1 (latte), 2.27:1 on cards (databricks-light), 2.57:1 (mocha).
    Accent `mauve` as text: 2.78:1 (databricks-light). `peach` numbers: 1.87:1 (databricks-light).
    Text under 12 px: 4,517 elements on /reels, 3,009 on /table, 755 on /reader.
    You are the only agent that uses the browser in this wave.
  </facts>
</context>

<tasks>
  <task id="U1.1" order="1">
    <goal>A measurement script you can run on any page.</goal>
    <steps>
      1. Write web/scripts/measure-ui.js: a browser snippet that returns JSON with text elements under 12 px, text below WCAG AA against the composited background, unnamed interactive elements, and scrollWidth vs clientWidth. -> verify: it runs through the javascript tool and returns numbers on /reels.
      2. Start your own Vite dev server from your worktree on port 5174 with --strictPort. It proxies /api to 127.0.0.1:8000 as the config already does. -> verify: http://localhost:5174 loads.
      3. Record the baseline for all 13 tabs in databricks-light, databricks-dark, mocha and latte. -> verify: a table of numbers exists.
    </steps>
    <done_when>Baseline numbers for 13 tabs x 4 themes are written down.</done_when>
  </task>
  <task id="U1.2" order="2">
    <goal>Colour roles that pass in every theme.</goal>
    <steps>
      1. Add semantic tokens for muted text and accent text per theme, darker on light themes, so each reaches 4.5:1 on base and on card backgrounds. Keep `overlay0` for borders and icons only. -> verify: computed ratios per theme.
      2. Replace text uses of `text-overlay0`, and accent or peach text that fails, with the new roles. -> verify: grep shows no `text-overlay0` on text.
    </steps>
    <done_when>0 body text elements under 4.5:1 on all 13 tabs in the 4 themes.</done_when>
  </task>
  <task id="U1.3" order="3">
    <goal>A 12 px floor.</goal>
    <steps>
      1. Change the xs size of the 3 badge components and the 5 inline sizes to 12 px or larger. -> verify: grep finds no `text-[10px]` or `text-[11px]` in web/src.
      2. Re-run the script on all tabs. -> verify: 0 text under 12 px.
    </steps>
    <done_when>0 text elements under 12 px on all 13 tabs; npx tsc -b exits 0; vitest passes.</done_when>
  </task>
</tasks>

<rules>
- MUST follow every rule in docs/prompts/README.md.
- MUST keep the layout. This package changes colour roles and font sizes only.
- MUST NOT click anything that writes: Sync now, Retry, Dismiss, Re-run, Use this version, Save view, Add, uploads.
- MUST restore the owner's saved theme in the browser when you finish.
- MUST commit web/scripts/measure-ui.js, so later packages reuse it.
- MUST NOT add a dependency.
</rules>

<output_format>
Report under 50 lines: before and after table (13 tabs x 4 themes: under-12-px count, below-AA count), the tokens you added with their values, files changed, screenshots (paths) of /reels and /home in light and dark, the final pytest, tsc and vitest lines, and the branch's commit list.
</output_format>

Think in <thinking> tags before each task. Then do the task.
```
