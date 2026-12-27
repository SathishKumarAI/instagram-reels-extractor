# UI kit report

What each step of the kit built, what stays where it was, and what is still missing. U5 completes
this file; U2 starts it (2026-12-28, branch `feat/ui-kit-u2`); U3 adds to it (branch
`feat/ui-kit-u3`); U4 adds Settings, Usage and dialogs (branch `feat/ui-kit-u4`). All checks used sample mode (`VITE_SAMPLE=1`), never the real library.

## U2: menu, Home, Library, reel window, palette

| Increment | Built | Acceptance, measured |
|---|---|---|
| U2.1 | 5-item menu, phone bottom bar, Classic pages, not-found page | 13 of 13 old paths render their old page; each reached from Classic pages in 2 clicks; at 390 px the bar is visible and `scrollWidth == clientWidth` |
| U2.2 | Reel window on our `Dialog` | Note saved before Next; a late reply for reel A never shows on reel B; 9 of 9 messages caused |
| U2.3 | Library Grid, FilterBar, filters in the address, saved searches | 11 of 11 filters survive a reload; a saved search round-trips all 11 fields |
| U2.4 | Table view, bulk bar, virtual rows | 50,000 reels: at most 34 rows in the DOM; scroll to DOM update p95 11.6 ms, max 15.8 ms |
| U2.5 | Board (status, category) and Reader in the Library | 60 of 60 sample reels in exactly one Board column, on both boards |
| U2.6 | Home | Every Library number on Home equals the count of the list it opens (16 links) |
| U2.7 | Ctrl/Cmd+K palette | Opens on 20 routes; J, K, S, / do nothing while typing |

Final sweep after U2.7: `measure-ui.js` on 22 routes x 7 themes x 1440 and 375 px, 308 runs,
0 faults (under 12 px, below AA, unnamed, sideways).

## U3: Research and Discover

| Increment | Built | Acceptance, measured |
|---|---|---|
| U3.1 | Research at `/research/ask`, `/compare`, `/build`, `/knowledge` (with Topics and Things mentioned kinds). Ask keeps the thread and sends it as history, numbers its citations, quotes the exact passage in Sources and opens the reel window on it. Loaded on first visit (`React.lazy`) | 13 of 13 Ask messages caused in sample mode (table below); a scripted click on every button of the 4 tabs and Things mentioned: 74 clicks, each changed the page or showed a message, except two (Copy with sources needs a real click: tried by hand; All when All is already chosen); source 2 marks card 2, which opens the reel window on Key facts with the cited fact marked (test and browser) |

| U3.2 | Discover at `/discover/for-you`, `/try-it`, `/instagram`. For you: Surprise me, Hide thumbnails, Forgotten and Like what you saved lately with a reason per reel, Not interested with Undo, Needs a note. Try it list "Coming soon" (G21). From Instagram is the classic Discover page itself (Q6). Loaded on first visit | 20 Surprise me presses in 60 sample reels: 20 different reels (test, and 20 presses in the browser); Save, No and Later still send `POST /api/discover/{id}/{accept,reject,snooze}` (test); a scripted click on every Discover button: 43 clicks, 0 did nothing. Find candidates was pressed in sample mode only, where the request is answered in the browser ("Sample mode: this runs nothing") |

### Ask messages (after-states.png), each caused in sample mode

The words of a sample question cause each one (`SAMPLE_ASK` in `web/src/lib/sample/shim.ts`).
In real use each comes from what `/api/chat` sends (`web/src/views/research/ask.ts`).

| Message | Sample words | Real cause |
|---|---|---|
| Searching your reels, Stop | `slow` | The request is open |
| Writing from N reels, Stop | any answer | The reply has arrived; it is shown word by word (G10: the server does not stream) |
| Stopped before the answer arrived; Stopped: this answer is incomplete | Stop in either state | The owner pressed Stop |
| The answer could not be made, Try again, Show details | `broken` | HTTP error |
| You are offline, Try again | `offline` | The network request failed |
| Not in your library, Open closest reel, Search all reels | `moon` | No source, or an answer that cites none |
| Save your first reel, Add a reel, Try sample reels | `empty` | `archive is empty` |
| AI is off for questions, Open AI settings | `ai off` | `chat is off` (rag.py `TEXT_OFF`) |
| The AI is not running, Check again, Open AI settings | `not running` | `synthesis unavailable` |
| The model is too big for your card, Choose a smaller model | `too big` | `synthesis unavailable` naming the GPU or an offload |
| You have used most of your limit, Change limit, Use local AI | `limit near` | None yet (G30) |
| Monthly limit reached, Change limit, Use local AI | `limit reached` | None yet (G30) |

The other cards of after-states.png belong to other steps: Loading reels, No reels match,
Reels could not be loaded and the Undo bar are the Library's (U2); Note not saved and the note
conflict are the reel window's (U2.2, G9); Locked and Sign in wait for U4 (G29) or hosted mode.

### Checks after U3.1

`measure-ui.js` on 11 Research states (Ask with every message, Ask with the reel window on a
passage, Compare with reels and the picker, Build and its Preview, Knowledge with a topic open,
Topics, Things mentioned, the classic `/research` and `/knowledge`) x 6 themes x 1440 and
375 px: 132 runs, 0 faults. System is not a seventh palette: it shows Catppuccin dark or light,
both measured. Theme changes animate colour: a first pass that measured 60 ms after the change
counted mid-animation colours as faults; the counted pass waits 1.5 s or turns transitions off.
Typed text in every visible field (204 field checks): 0 below 4.5:1 (COD-750).
`ui_selfcheck.js` on the 4 tabs, Things mentioned and the open reel window: `[]` each.

### Checks after U3.2

`measure-ui.js` on 7 Discover states (For you, with the reel window from Surprise me, with
thumbnails hidden and one reel hidden; Try it list; From Instagram; the classic `/discover`;
Research Ask) x 6 themes x 1440 and 375 px: 84 runs; the 4 faults were mid-animation colours
behind the opening reel window, and a rerun of those states (24 runs) found 0. All other routes
(17: Home, Library views, Settings, every classic page, not found): 204 runs, 0 faults. Typed
text in fields: 216 checks, 0 under 4.5:1. `ui_selfcheck.js` on the 3 Discover tabs and the
reel window: `[]` each. Production JS: main chunk 586.7 kB (was 580.6), `ResearchPage` 32.5 kB
and `DiscoverArea` 7.3 kB load on first visit: 627.5 kB in all, 46.9 kB more than before U3.

Bug found and fixed: the find-in-transcript mark (U2.2) drew `text-crust` on `bg-yellow`, which
fails AA in the light themes. Now `text-text` on a yellow wash with a yellow underline
(`components/reel/ReelTabs.tsx`); the cited passage uses it too.

## U4: Settings, Usage and dialogs

Branch `feat/ui-kit-u4`, 2026-12-27.

| Increment | Built | Acceptance, measured |
|---|---|---|
| U4.1 | Settings at `/settings/import`, `/ai`, `/rules`, `/storage`, `/privacy`, `/appearance` (loaded on first visit). `/settings` shows the same tab row and Classic pages. Import is made of the classic Sources and Sync pages' own parts (`QuickAddReel`, `ImportExport`, `SourcesPage` with `backend` set, `SyncPage` with `model` set); AI shows the model list, a local AI check from `GET /api/health` and the classic Compare page itself. Appearance: 7 themes, Card details, Reader text size. The theme select left the header (L21) | Plan rows 152 to 172: 21 of 21 present (`settings.test.tsx`, one assertion per row); in the browser every Import and AI button was pressed once in sample mode. Theme: chosen with a real click, the page reloaded, `data-theme` and the checked card were still `kit-dark`. The rendered `main` of `/sources`, `/sync`, `/compare` and `/home` is byte-identical before and after the change |

### Privacy settings and the server

Owner rule: a setting that affects privacy must be enforced by the server. None of these is
yet, so each shows "Coming soon" with the reason and no switch at all, neither on nor off
(`settings.test.tsx` counts 0 switches on the Privacy tab).

| Setting | Server-enforced | Shown as |
|---|---|---|
| Hide thumbnails when the app opens | No (G29) | Coming soon; per-device Hide thumbnails on Home, Library, Discover is named |
| Lock after 10 minutes | No (G29) | Coming soon; the tab says the server answers only 127.0.0.1 |
| Use an outside AI service | No (G29) | Coming soon; the tab says the model of each run decides what leaves |
| Allow video frames | No (G29) | Coming soon |
| Where AI runs (AI tab) | No (G28) | 3 cards, none chosen, all disabled, with the reason |

### Checks after U4.1

`measure-ui.js` on the 7 Settings addresses and the classic `/sources`, `/sync`, `/compare`
x 7 themes x 1440 and 375 px (a same-origin frame of that width, transitions off, 120 ms
after each theme): 140 runs, 0 faults. Typed text in fields: 112 checks, 0 under 4.5:1. `ui_selfcheck.js` on the 7 addresses: `[]` each.

### Waiting

| Page | Why |
|---|---|
| Account and plan (after-account) | Not built (owner Q15): there is no hosted mode; the API binds 127.0.0.1 and has no sign-in |

## Old addresses

Owner decision 2026-12-28, "a combination of both: old pages + new design": **no old address
redirects**. Every old page keeps its address for good, is listed under Settings > Classic pages
(2 clicks from any page, 1 from the desktop sidebar link) and in the palette. Where a new place
exists the header links the two both ways ("Try the new ...", "Open the classic ... page").

| Old address | Renders | New place (header link) | What the new place does not do yet |
|---|---|---|---|
| `/home` | Overview | `/` Home | Cost moves to Settings > Usage in U4.2; until then both show it |
| `/reels` | Reels with the old drawer | `/library` | Grid selection checkboxes (Table has them) |
| `/table` | Table | `/library?view=table` | Show more: replaced by virtual rows |
| `/board` | Board, now with a Read column (COD-747) | `/library?view=board` | Category moves (G5) |
| `/reader` | Reader | `/library?view=reader` | Add a note beside the text; the note is in the reel window |
| `/tags` | Tags | `/library?manage=tags` (the same page in a side panel) | none |
| `/search` | Search | `/library?in=text` | none: the same hit list |
| `/research` | Ask | `/research/ask` | Save, rate, scope (G13, G14, G11); the thread is kept only while Ask is open |
| `/knowledge` | Knowledge | `/research/knowledge?kind=topics` | none: the same topics, facts and reels |
| `/discover` | Discover | `/discover/instagram` shows this same page; the menu opens `/discover/for-you` | Try it list (G21) |
| `/sources`, `/sync` | Sources, Sync | `/settings/import` (back: Sources from the header, Sync from Sync details) | Import preview, history, own files (G26); automatic sync |
| `/compare` | Compare models | `/settings/ai`, the same page in the Compare models card | none |

No old page component was deleted. `views/ReelDrawer.tsx` stays: the classic `/reels` uses it.

## Bugs

| Id | Bug | Fixed in |
|---|---|---|
| COD-749 | A saved view dropped the date and search filters; applying one switched the sort to most liked | U2.3, new Library and classic `/reels` |
| COD-746 | No control deleted a saved view | U2.3, both |
| COD-747 | A read reel that was not starred or archived was in no Board column | U2.5, both boards |
| COD-745 | Overview category rows opened the reels unfiltered | U2.6, new Home and classic `/home` (and `/reels` reads `?genre=`) |
| new | `text-base` is a colour here (`base`), not a size: the Home search and the palette field drew typed text white on white | U2.7; `class-names.test.ts` now fails on it |
| new | Two open dialogs both closed on one Escape | U2.2, `dialog.tsx` keeps a stack |
| COD-748 | A source's own Sync always ran on `claude-cli`, whatever model was chosen | U4.1, classic `/sources` and Settings > Import (`settings.test.tsx` fails without the fix) |
| new | Sample mode's sync status claimed 60 new reels after a "sync" that ran nothing | U4.1, `lib/sample/shim.ts` (sample only) |
| COD-750, not fixed | `measure-ui.js` does not measure the text inside an input, so it missed the white-on-white bug | filed in Backlog |

## Differences from the pictures

| Picture | Here | Why |
|---|---|---|
| after-library: reel side panel | The reel window (`REEL_WINDOW.md`) | The kit says so |
| after-library: Date added | Date posted | No added date is stored (Q9, G4) |
| after-library: card checkboxes | No selection on the grid | Selection and the bulk bar are in Table |
| after-library: Delete, Export in the panel | Not built | No delete route (G6); Copy all gives the Markdown |
| after-board: by category | By status first, By category second, no moves by category | Q5; G5 |
| after-reader: Add a note | Not built | The note is in the reel window |
| after-reel-window: time buttons on the transcript, Open as full page | Not built | Transcripts have no times; no full-page address yet |
| after-reel-window: Play from 0:12 | A time on each key fact; a button only when a video is saved | Sample reels have no video, so the button was not tried |
| after-home: Continue | "Coming soon" card | G2 |
| after-phone-library: Grid view, Select | The view switch and the Table's checkboxes | One switch for all widths |
| Header at 390 px | Title, the classic link, version and theme share one row; the title truncates | Since U4.1 the theme is in Settings > Appearance, so the row has room |
| after-import: Paste links box, Check links | One link and Add (the classic Quick-add card) | `POST /api/ingest` takes one URL (G26) |
| after-import, after-ai-settings: card titles | The classic cards keep their titles (Quick-add one reel, Import saved reels) | They are the classic parts themselves, so the two places cannot drift |

## Inventory lines not ticked (U2 sections)

172 lines are ticked in [UI_INVENTORY.md](UI_INVENTORY.md), each tried in the browser in sample
mode (scripted clicks in a frame, and real clicks for the copy buttons). The rest of the Home,
Library, reel window and phone sections:

| Line | Sections | Why not ticked |
|---|---|---|
| Date added, Added | Library views, Table | No added date is stored; Date posted is shown (Q9, G4) |
| Add to collection, New collection | Library, Table, reel window, Home | Coming soon: no app collections (G1) |
| Delete | Library, Table, phone item | No delete route (G6); the Table button says coming soon |
| Add tags, Move to category, Run again (bulk), New category | Table, Board | Coming soon: no bulk or category route (G8, G5) |
| Select this reel | Library (grid), Library dark | The grid has no selection; Table does |
| Star this reel (Table) | Table | The table has no star per row; select it and use Star in the bulk bar |
| Show more (Table) | Table | Replaced by virtual rows |
| Transcript line such as 0:12, Play, Play from 0:12 | Library, reel window | Transcripts have no times; sample reels have no video, so the play buttons were not drawn |
| PDF | reel window | Not tried: drawn only for a reel with a PDF |
| Open as full page | reel window | Not built: no full-page address yet |
| Copy transcript, Copy facts, Copy on-screen text, Copy caption | reel window tabs | Scripted clicks have no user activation, so the clipboard refused; Copy all and Copy summary were tried by hand. Same code path |
| Process now | reel window messages | Coming soon: no request processes one reel |
| Next reel (in "could not be opened"), Open original (in "No video saved") | reel window messages | Drawn, not clicked |
| Add a note, Star, Ask about this reel | Reader | The note is in the reel window; Star not tried; Ask about this reel is coming soon (G11) |
| Everything in phone Home, phone item, phone reel window; Hide thumbnails, Add a reel, Grid view, Select in phone Library | phone sections | Not tried at phone width; the same controls were tried at 1440 px |

## Inventory lines not ticked (U3 sections)

| Line | Section | Why not ticked |
|---|---|---|
| Save as note, Helpful, Wrong, Search in; phone Save as note, Helpful, Wrong, In: Gardening | Ask, phone Ask | Coming soon (G14, G13, G11) |
| Copy (phone Ask) | phone Ask | Not tried at phone width; Copy with sources was tried at 1440 px |
| Suggest columns, Compare 3 reels, Export CSV, Export Markdown, When to sow, Column heading, Open source 1, Try a row again, Save to Knowledge, Copy with sources | Research, Compare | Coming soon: no request fills the table (G16). Column rename works, but "offers to fill it again" cannot |
| Read, Stop, New outline, Write the rest, Export Markdown | Research, Build | Coming soon (G17); Export Markdown gives the outline only and was not clicked (it downloads a file) |
| Rename topics | Research, Knowledge | Coming soon (G18) |
| Tools, Places, Products, Recipes, Links box, Show reels, Merge, Fix, Search tools ... | Research, Things mentioned | Coming soon (G19): the kind buttons toggle, but there is no list |
| Try sample reels, Change limit, Use local AI | Messages | Coming soon (G31, G30, G28) |
| Undo, Clear filters, Save now, Copy text, Keep mine, Keep the other, Show both, Unlock, Sign in, Forgot password, Password, Email | Messages | Not Research messages: Library and reel window (U2), Settings (U4), hosted mode |
| Add from a reel, Change date, Write result, Remove, Set date, Read result, Try again, Done checkbox | Discover, Try it list | Coming soon: no task store (G21); only Add from a reel is drawn |
| Try it list | phone Discover | The tab was tried at 1440 px, not at phone width |
