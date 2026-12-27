# Ready-made components and page plan

Based on the app's code on December 27: React 18.3, Vite 5, Tailwind 3.4, React Router 6, Lucide icons, and hand-written parts in the shadcn/ui style (`badge`, `button`, `card`, `dialog`, `input`).

> **In this repo, 2026-12-28.** Corrections to this file:
>
> | Kit said | True here |
> |---|---|
> | Parts are `badge`, `button`, `card`, `dialog`, `input` | `web/src/components/ui/` also has `empty-state`, `page-header`, `select`, `stat-tile` and `text-dialog` (PLAN-2027-02 U4 and U8). The stack versions are right (`web/package.json`) |
> | Copy `new-components/` | It is not in the repo. It is in the kit zips in `docs/archive/ui_0.1/` (local only); `reels-ui-kit (1).zip` is the newest |
> | Copying will not overwrite a file | `new-components/src/components/ui/empty-state.tsx` has the same name as the existing `web/src/components/ui/empty-state.tsx`, which every page uses since U4. Step 2 of C1 stops there; merge the two by hand |
> | Sync needs "a clear failure list with Retry and Dismiss" | Present since #24: `web/src/components/DeadLetterList.tsx` |
> | Tags need "Confirm before merging" | Present since #47: `ConfirmDialog` in `web/src/views/TagsPage.tsx` |
> | Paths `src/...` | Rewritten to `web/src/...`. The theme colors C1 checks (`base`, `mantle`, `surface0` to `2`, `subtext`, `subtext1`, `text`, `accent`, `yellow`) exist in `web/tailwind.config.js` |
>
> The packages in section 1 are not installed. Ask the owner before adding them.

## 1. Code that is ready to add

In `new-components/src/components`. Written for this app, with its own theme colors. Tested on the same React, Tailwind and Vite versions: 20 tests, type check, build, and a real browser in Catppuccin dark and light at 390, 900 and 1440 px.

| Part | Replaces | Built on |
|---|---|---|
| `reel/ReelWindow` with tabs, notes, tags, video | `views/ReelDrawer.tsx` | Radix Dialog and Tabs |
| `library/FilterBar` with `ui/choice` | The 8 drop-downs in `ReelsPage`, 4 in `ReaderPage`, 2 in `TablePage` | Radix Popover, cmdk |
| `library/StatusBoard` | Columns in `KanbanPage` | dnd-kit |
| `library/CommandPalette` | New: Ctrl/Cmd+K search | Radix Dialog, cmdk |
| `ui/tabs`, `tooltip`, `action-button`, `empty-state`, `skeleton`, `kbd`, `toaster` | Hand-made versions across pages | Radix, Sonner |

Pictures of the working code: `docs/archive/ui_0.1/mockups/working-reel-window-dark.png`, `working-reel-window-light.png`, `working-reel-window-phone.png`, `working-filters-board.png`, `working-quick-search.png`.

**Not proven:** connection to the real backend, the two Databricks themes in a browser, and very large libraries.

### Packages

```bash
npm install @radix-ui/react-dialog@1.3.8 @radix-ui/react-tabs@1.2.8 @radix-ui/react-tooltip@1.5.3 @radix-ui/react-popover@1.5.1 cmdk@1.1.1 sonner@2.0.8 @dnd-kit/core@6.3.1
```

All seven allow React 18 and use the MIT license.

**Do not run `shadcn init` with the newest version.** Its Vite guide is for Tailwind 4 and tells you to replace `web/src/index.css`, which would remove the current themes. For more shadcn/ui parts, its Tailwind 3 guide names version 2.3.0; look at each file before adding it, and change its colors to this app's names.

## 2. Page plan

"Ready" means the code is in this kit. "Radix", "cmdk" and similar mean Claude Code builds it with that library.

| Page and file | What to improve | Components | Must keep |
|---|---|---|---|
| Overview, `HomePage` | Search and recent reels first; calmer numbers | Ready: quick search, empty state, skeleton | Cost by category and by model, Surprise me, cost note |
| Reels, `ReelsPage` | 8 drop-downs in one row are hard to scan | Ready: filter bar, reel window, messages. Virtual list for 500 or more cards | Saved views, all sorts, CSV, XLSX and MD export, keys / J K arrows S Esc |
| Reader, `ReaderPage` | Long page, 4 drop-downs | Ready: filter bar, reel tabs. Resizable list and text | Quotes, details, links, run again, model diff, promote |
| Table, `TablePage` | Many columns; actions far from rows | Ready: filter bar. Column chooser with Radix menu; fixed header; bulk bar | All columns, minimum likes, copy list, both exports |
| Board, `KanbanPage` | Buttons instead of dragging | Ready: status board, reel window | To read, Starred, Archived |
| Tags, `TagsPage` | Hard to clean up | Ready: choice, messages. Confirm before merging | A to Z and count sorts, collection legend |
| Knowledge, `KnowledgePage` | Long list of cards | Topic list on the left; Radix accordion; ready reel window | Topics, facts with times, links |
| Discover, `DiscoverPage` | Repeated decisions are slow | Card stack with keys for Save, No and Later; ready messages with Undo | Reasons, budget, stop reason, run button |
| Search, `SearchPage` | Results hard to judge | Highlight matches; group by reel; ready reel window opening at the found time | Match type, score, time, index warning |
| Research, `ResearchChat` | Sources far from the answer | Numbered sources beside the answer; multi-line box; Stop | Notes, sources, collections |
| Compare, `ComparePage` | Dense results | Two columns with shared and different facts; scoreboard table; progress bar | Batch run, stop, profiles, scoreboard, cost note, salvaged and empty counts |
| Sources, `SourcesPage` | Many tasks on one page | Tabs: Add, Saved lists, Import file, Run | Enable switch, limits, sync one source, model choice, export import |
| Sync, `SyncPage` | Status is hard to read | Step progress, clear failure list with Retry and Dismiss, log in a folding panel | Live log, by-source table, failed list |
| Everywhere: `Header`, `Sidebar`, `WhatsNew` | 13 menu items | Ready: quick search, tooltips. Grouped menu | Theme choice, What's new |

Optional later: TanStack Virtual for long lists, TanStack Table for the Table page, Recharts for the usage page, react-resizable-panels for Reader. All are MIT licensed. For video, the browser's own player is used now. If more is needed, use Video.js 10, not Vidstack, which only receives security fixes.

## 3. Connecting the reel window

| Window needs | In `web/src/lib/api.ts` |
|---|---|
| `reel` | `api.reel(id)` joined with the list's reel, so likes, star and archive are present |
| `similar` | `api.similar(id)` |
| `videoUrl`, `posterUrl`, `pdfUrl` | `api.media(id, "video" / "thumbnail" / "pdf")`, only when `video_path`, `thumbnail_path` or `has_pdf` is set |
| `onFlag`, `onNote`, `onTags` | `api.annotate(id, patch)`; copy the patch names used in `ReelDrawer`, `ReelsPage` and `HandTags` |
| `note` | The saved annotation; update it after a save so reopening shows the new text |
| `position`, `onPrevious`, `onNext` | The filtered and sorted list on the page |
| `aiActions` | Existing run-again and compare buttons |

Pass `videoUrl` only when a video exists. Ignore a reply if the user has already moved to another reel.

## 4. Prompts for Claude Code

### C1. Add the components and the reel window

```text
Read docs/ui-kit/UI_COMPONENTS.md and docs/ui-kit/REEL_WINDOW.md, and open the working-*.png and after-reel-window*.png pictures.

Privacy: never open my real library, print its content or photograph it. Test with invented reels.

1. Read ReelDrawer.tsx, ReelsPage.tsx, api.ts, HandTags.tsx and the tailwind config. Check that the `cn` helper and the colors base, mantle, surface0, surface1, surface2, subtext, subtext1, text, accent and yellow exist. List anything the new code would lose, and any name that clashes. Wait for my yes.
2. Work on a new git branch. Install the seven packages in section 1. Copy new-components/src/components into web/src/components. Do not overwrite an existing file; stop if one has the same name. Do not run shadcn init and do not change index.css.
3. Run the type check, tests and build before connecting anything.
4. Connect ReelWindow as in section 3 wherever ReelDrawer opens. Add Toaster once at the root. Keep the open reel in the address.
5. Check all five themes, 390, 768, 1100 and 1440 px, and keyboard only.
6. Keep ReelDrawer until I approve the new window. Show me "before" and "after" pictures with sample reels.
```

### C2. Reels, Table, Reader and Board

```text
Use docs/ui-kit/UI_COMPONENTS.md section 2. Add FilterBar to Reels, Table and Reader, StatusBoard to Board, and CommandPalette for the whole app.

Keep every filter, sort, saved view, export and shortcut listed under "Must keep". Keep the filters in the address and in saved views exactly as now. J, K and S must not act while the reel window or quick search is open.
Moving a card on the board must change the same star, read and archive values as today's buttons. Read KanbanPage first, because one reel may fit more than one column.
Build the column chooser, fixed header and bulk bar for Table. Measure scrolling with 5,000 invented reels, and add a virtual list if it is not smooth.
One page at a time: test, commit, show before and after, then continue.
```

### C3. The remaining pages

```text
Use docs/ui-kit/UI_COMPONENTS.md section 2 for Overview, Tags, Knowledge, Discover, Search, Research, Compare, Sources, Sync and the menu.

For each page: list what it does today, write a short plan, wait for my yes, then build it with the shared components. Add loading, empty, error and done messages. Use existing theme colors only.
Do not remove anything under "Must keep". Finish with a list of every control before and after.
```
