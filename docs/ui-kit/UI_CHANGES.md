# UI changes: complete instructions for Claude Code

This file changes how the app looks and works on screen. It does not replace the backend.

- `docs/archive/ui_0.1/mockups/` shows every screen: 2 pictures of today's layout and 40 targets.
- `UI_INVENTORY.md` is the tick-off list of every card, button and field.
- `UI_SPEC.md` says what each control does and what happens when it fails.
- `FEATURES.md` lists what the app has today. Nothing there may disappear.

All names, dates and numbers in the pictures are invented.

**Start here:** `UI_COMPONENTS.md` has tested code for the reel window, filters, board and quick search, and a plan for every current page. Its prompts C1 to C3 improve the current app without changing the menu. Prompts U0 to U5 below are for the full redesign.

> **This repo uses a different order.** The owner's order is U0 first, then U1 to U5. C1 to C3 are
> a source of parts for U1 and U2, not a first step. See [README.md](README.md).

## State in this repo, 2026-12-28

Added to the kit text. The kit was drawn from the code of 2026-12-27; five packages of
[../PLAN-2027-02.md](../PLAN-2027-02.md) merged after that. This table maps them to the kit's
prompts, so U0 starts from the code as it is.

| Kit prompt | Already built by PLAN-2027-02 | Still to do for the kit |
|---|---|---|
| U0 Plan | Nothing. [FEATURES.md](FEATURES.md) now has a "Here" column for each feature, which is part 2 and part 5 of U0 | The plan file, with file and line for each control |
| U1 Sample data, shared parts | U1 (#34): all text 12 px or larger, WCAG AA in all 4 themes, `text-muted` token, `web/scripts/measure-ui.js`. U3 (#43): one modal `Dialog`, a name on every control. U4 (#44): `PageHeader`, `Select`, `EmptyState`, `StatTile` in `web/src/components/ui/`. U8 (#47): `TextDialog` and `ConfirmDialog` replace `prompt()` | Sample mode (none exists), the new tokens, and the parts not built yet: switch, chip, tabs, view switch, menu, side panel, bottom sheet, undo bar, meter |
| U2 Menu, Home, Library | U2 (#40): responsive shell from 390 px, 4 nav groups (Library, Research, Ingest, Lab) with 12 entries, Overview from the logo, icon rail at 1024 px, menu drawer under 768 px, one scroll container | The 5-item menu, the phone bottom bar, one Library with four views (this was PLAN U5), filters in the address |
| U3 Research, Discover | Nothing | All |
| U4 Settings, Usage, dialogs | The dialog primitives above | Every Settings page and Usage; today themes are in the header bar and costs are on Overview |
| U5 Finish | `measure-ui.js` measures type size, contrast, unnamed controls and sideways scroll | All |

What the kit changes in this repo, and what that costs:

| Kit change | Today | Note |
|---|---|---|
| 5 menu items: Home, Library, Research, Discover, Settings | 4 groups, 12 entries, Overview from the logo (`web/src/components/shell/nav.ts`) | Supersedes the 10-entry plan in PLAN-2027-02 |
| New light and dark palette (section 3), as the defaults | Catppuccin and Databricks, dark and light, plus System (`web/src/lib/theme.ts`, `web/src/index.css`) | The kit keeps all five; the new two are added. Each new pair must pass `measure-ui.js` like U1 |
| Figtree font, stored in the project | System font stack (`web/src/index.css`) | Ask the owner before downloading the font |
| Sizes: body 15, small 14, 44 px controls | 12 px floor; many controls are smaller than 44 px | The kit's floor is higher than U1's; U1's check still applies |
| Sample mode with 60 invented reels | None; the UI reads the real library through `/api` | Needed before any picture is taken. Real reels never go in a picture or a test |

Kit statements that were false for this repo, and what was done:

| Kit said | True here | Done |
|---|---|---|
| "Theme menu in the sidebar" (section 1) | The theme select is in the header bar since U2 | Annotated here |
| "13 menu items" (section 1), as one flat list | Still 13, but grouped since U2: 12 entries in 4 groups, plus Overview from the logo | Annotated here |
| `docs/mockups`, `docs/UI_*.md` | Pictures are in `docs/archive/ui_0.1/mockups/` (local only); the docs are in `docs/ui-kit/` | Paths in the prompts rewritten |
| `src/...` | The web app is under `web/src/...` | Paths rewritten |
| "photograph ... into docs/screens/before" | The pre-commit hook blocks PNG files | Path changed to `docs/archive/ui_0.1/screens/before`, which is gitignored |
| "Run ui-check" | No `ui-check` skill in this repo | Changed to the `ui-selfcheck` skill and `web/scripts/measure-ui.js` |

## 1. What changes

| Today | New |
|---|---|
| 13 menu items | 5: Home, Library, Research, Discover, Settings |
| Overview with counts and AI costs first | Home with search first; counts are lower on the page; costs are in Usage |
| Reels, Table, Board and Reader pages | One Library with four views and one filter bar |
| Tags page | Tags filter and Manage tags |
| Research and Knowledge pages | One Research area: Ask, Compare, Build, Knowledge |
| Compare page, which compares AI models | Settings > AI > Compare models |
| Sources and Sync pages | Settings > Import |
| Theme menu in the sidebar | Settings > Appearance, with all five current themes kept |

## 2. Which picture shows what

| Area | Pictures |
|---|---|
| Today | `before-overview.png` |
| Home | `after-home.png`, `after-home-dark.png`, `after-phone-home.png` |
| Library: Grid. The reel window below replaces its side panel | `after-library.png`, `after-library-dark.png`, `after-phone-library.png`, `after-phone-reel.png` |
| Library: Table and bulk actions | `after-table.png` |
| Library: Board, Reader | `after-board.png`, `after-reader.png` |
| Reel window, opened from any page | `before-reel-window.png`, `after-reel-window.png`, `after-reel-window-transcript.png`, `after-reel-window-facts.png`, `after-reel-window-text.png`, `after-reel-window-ai.png`, `after-reel-window-dark.png`, `after-reel-window-messages.png`, `after-phone-reel-window.png`. Read `REEL_WINDOW.md` first |
| Research | `after-ask.png`, `after-phone-ask.png`, `after-compare.png`, `after-build.png`, `after-knowledge.png`, `after-things.png` |
| Discover | `after-discover.png`, `after-phone-discover.png`, `after-try-it.png` |
| Settings | `after-import.png`, `after-ai-settings.png`, `after-ai-outside.png`, `after-rules.png`, `after-storage.png`, `after-privacy.png`, `after-appearance.png`, `after-phone-settings.png` |
| Usage | `after-usage.png`, `after-reel-usage.png` |
| Hosted version only | `after-account.png` |
| Everywhere | `after-dialogs.png`, `after-states.png` |

## 3. Look

| Part | Light | Dark |
|---|---|---|
| Page | `#f3f6f3` | `#101714` |
| Card, menu, field | `#ffffff` | `#1a231f` |
| Text | `#14211b` | `#e8f0eb` |
| Secondary text | `#526058` | `#a9b8af` |
| Accent: main button, link, selection | `#0b6146` | `#6fd0a4` |
| Text on main button | `#ffffff` | `#08231a` |
| Selected background | `#dcebe3` | `#1f3a2e` |
| Light line | `#d9e0da` | `#2d3a33` |
| Button border | `#b9c5bd` | `#46554c` |
| Field border | `#8b9a90` | `#738379` |
| Delete and errors | `#a3261b` | `#ff9d92` |
| Attention background | `#fdf0d5` | `#3a2f14` |

- Font: Figtree, stored in the project. Weights 400, 600 and 700.
- Sizes: page title 30, Home title 34, section 18, body 15, small 14, phone body 16.
- Corners: field and button 10, card 12 to 14, dialog 16. Buttons and fields are at least 44 high.
- Spacing steps: 4, 8, 12, 16, 24, 32, 40. Card padding 20 to 24. Page margin 16 on phones, 40 on desktop.
- One filled button for the main action in each group. Others are outlined; minor ones are text only; delete is red outline.
- Only dialogs have a shadow. No gradients, no emoji as icons.
- Phone: under 768 px the side menu becomes the bottom bar, cards stack, filters open from the bottom, and tables scroll inside their own box.
- Motion: 150 ms for small changes and 200 ms for panels. None when reduced motion is on.

## 4. Rules

1. The owner's library is private. Use invented sample data for all development, tests and pictures.
2. Keep the current backend. Put all requests in one typed client.
3. If a control has no backend yet, build the full screen and mark the control "Coming soon", with a reason. Never show invented results as real, and never let a button do nothing.
4. Record each missing backend request in `docs/ui-kit/UI_BACKEND_GAPS.md`: control, request, data needed.
5. Build shared parts once and reuse them. Pages contain no copied button or card styles.
6. Match layout, order, spacing and wording. If something works badly in real use, stop and suggest a change instead of guessing.
7. Tick a line in `UI_INVENTORY.md` only after trying it.

## 5. Prompts

Type `/clear` and paste one at a time.

### U0. Plan, no code changes

```text
Read docs/ui-kit/UI_CHANGES.md, docs/ui-kit/UI_SPEC.md, docs/ui-kit/UI_INVENTORY.md and docs/ui-kit/FEATURES.md. Open every picture in docs/archive/ui_0.1/mockups.

Do not change code and do not open my real library. Read the current frontend code and write docs/ui-kit/UI_PLAN.md:
1. The frontend stack, routes, state handling and current shared components.
2. Every control and card in the app today, its file and line, and its new place. Include small ones: menus, shortcuts, hover actions and dialogs. Add any that FEATURES.md misses.
3. Which new controls already have a backend request and which do not.
4. The order of work, with files to change.
5. Anything in the current app that the new design would lose.
Stop for my approval.
```

### U1. Sample data, before pictures and shared parts

```text
1. Make a sample mode with 60 invented reels and drawn thumbnails, separate from my real data. Include long titles, missing pictures, failed reels and non-English text.
2. Using sample mode only, photograph every current page and dialog at 375 and 1440 px into docs/archive/ui_0.1/screens/before.
3. Add the light and dark values from section 3 as design tokens. Build the shared parts: button in four styles, icon button, field, select, checkbox, radio, switch, tag, removable chip, tabs, view switch, filter button, card, reel card, table, list row, dialog, side panel, bottom sheet, menu, message, undo bar, loading, empty, chart bar and meter.
4. Show them all on a development-only page in light, dark, hover, focus, pressed, disabled and error states.
Run the `ui-selfcheck` skill and `web/scripts/measure-ui.js` and stop for my approval.
```

### U2. Menu, Home and Library

```text
Build the five-item menu, phone bottom bar, Home, all four Library views, the bulk action bar and the reel panel. Match their pictures.

Selecting a reel opens the new window in docs/ui-kit/REEL_WINDOW.md, not the side panel drawn in after-library.png.

Redirect every old address. Keep filters, view and open reel in the address. Keep every number from the old Overview: Home shows library counts, and Settings > Usage shows tokens and cost.
Test with 0, 1, 60 and 50,000 sample reels. Draw only visible rows.
Finish by ticking docs/ui-kit/UI_INVENTORY.md and listing every line not ticked, with the reason. Stop for my approval.
```

### U3. Research and Discover

```text
Build Ask, Compare, Build, Knowledge, Things mentioned, Discover and the Try it list. Match their pictures and messages.

Keep everything the current Research, Compare, Knowledge and Discover pages do. Show searching, writing, stopped, failed, AI off and "Not in your library". A source number must open the exact passage.
Update docs/ui-kit/UI_INVENTORY.md and docs/ui-kit/UI_BACKEND_GAPS.md.
```

### U4. Settings, Usage and dialogs

```text
Build every Settings page, the Usage dashboard, the single-reel page and all dialogs. Match their pictures.

Keep everything the current Sources and Sync pages do. Keep all five current themes plus the new light and dark. Any setting that affects privacy must be enforced by the server; if it is not yet, mark it "Coming soon" and do not show it as on.
Build the Account page only if hosted mode exists. Otherwise list it as waiting.
Update docs/ui-kit/UI_INVENTORY.md and docs/ui-kit/UI_BACKEND_GAPS.md.
```

### U5. Finish and prove nothing is missing

```text
1. Compare the finished app with every picture in docs/archive/ui_0.1/mockups and every line in docs/ui-kit/UI_INVENTORY.md and docs/ui-kit/FEATURES.md. Try each control yourself; do not trust earlier ticks.
2. Check 375, 768 and 1440 px, light and dark, keyboard only, 200% zoom and reduced motion. Run automated accessibility tests.
3. Show all messages in after-states.png by causing each one.
4. Take the "after" pictures at the same sizes as the "before" pictures.
5. Write docs/ui-kit/UI_REPORT.md: controls working, coming soon, changed and missing, with counts, plus every difference from the pictures.
Fix what is missing, then stop. Do not remove an old page until its new place works and I agree.
```
