# UI kit U0: the plan

The plan for the kit's U1 to U5, made from the code on `origin/main` at `ea2c5ab` (2026-12-28),
the kit's seven docs in this folder, the 47 pictures in `docs/archive/ui_0.1/mockups/` and the
kit's `new-components/` read from `reels-ui-kit (1).zip`. No code changed. No real library data
was opened. It stops here for the owner's yes.

| Count | Value |
|---|---|
| Controls and cards in the app today, mapped to a new place (section 2) | 172 |
| ... of which FEATURES.md does not list | 27 |
| New controls with a real `/api/` route today (section 3) | 25 |
| Backend gaps, for `UI_BACKEND_GAPS.md` (section 3) | 31 |
| Increments, one PR each (section 4) | 17 |
| Things the new design would lose (section 5) | 24 |
| Owner questions (section 6) | 16 |
| Bugs found while reading, filed in Plane | COD-747, COD-748, COD-749 |

## 1. The frontend today

### Stack

| Part | What | File |
|---|---|---|
| Build | Vite 5, TypeScript 5.6, `tsc -b && vite build` | `web/package.json` |
| UI | React 18.3, React Router 6.28 (`BrowserRouter`) | `web/src/main.tsx` |
| Style | Tailwind 3.4; colours are CSS variables per theme (`--ctp-*`), named `base`, `mantle`, `crust`, `surface0..2`, `overlay0`, `text`, `subtext`, `subtext1`, `muted`, `accent`, and the Catppuccin accents | `web/tailwind.config.js`, `web/src/index.css` |
| Icons | `lucide-react` 0.460 | |
| Class helpers | `clsx`, `tailwind-merge` as `cn`, `class-variance-authority` | `web/src/lib/utils.ts` |
| Tests | Vitest 2 + Testing Library + jsdom, 6 files in `web/src/__tests__/` | `web/package.json` |
| Font | System stack, `ui-sans-serif, system-ui, ...` | `web/src/index.css:208` |
| Not installed | Radix, cmdk, sonner, dnd-kit, any virtual list, any chart library | |

### Routes (`web/src/App.tsx:30` to `44`)

| Path | View | Nav group (`components/shell/nav.ts`) |
|---|---|---|
| `/` | redirect to `/home` | |
| `/home` | `HomePage` (Overview) | logo link |
| `/reels` | `ReelsPage` (+ `ReelDrawer` on `?focus=`) | Library |
| `/reader` | `ReaderPage` (`?r=`) | Library |
| `/tags` | `TagsPage` | Library |
| `/table` | `TablePage` | Library |
| `/board` | `KanbanPage` | Library |
| `/search` | `SearchPage` | Research |
| `/research` | `ResearchChat` (label "Ask") | Research |
| `/knowledge` | `KnowledgePage` | Research |
| `/sources` | `SourcesPage` | Ingest |
| `/sync` | `SyncPage` | Ingest |
| `/discover` | `DiscoverPage` | Ingest |
| `/compare` | `ComparePage` | Lab |

No 404 route: an unknown path renders the shell with an empty `main` and the title "Overview".

### State

| Concern | How it works today |
|---|---|
| Server data | Each view calls `api.*` in its own `useEffect` and keeps the result in `useState`. No cache, no shared store, no query library. `/api/reels` is fetched again by every Library page |
| Requests | One typed client, `web/src/lib/api.ts` (`get`, `post`, `failure`; 40 methods). Kit rule 2 is already met |
| Filters and sort | Component state, lost on reload, except `?focus=`, `?tag=`, `?collection=`, `?hand_tag=` read once by `ReelsPage.tsx:72` and `?r=` in `ReaderPage.tsx:44` |
| Saved views | `GET/POST /api/views`, applied by `ReelsPage.tsx:93` |
| Writes | Optimistic `setState` then `api.annotate`, errors swallowed (`.catch(() => {})`), for example `ReelsPage.tsx:81` |
| Theme | `localStorage["reels-theme"]`, applied before first paint (`lib/theme.ts:43`) |
| Polling | `setInterval` per page: Sync 2 s, Discover 3 s, Compare 3 s, Sources sync-one 2 s |
| Keyboard | One `keydown` listener on Reels (`ReelsPage.tsx:181`); the modal `Dialog` listens in capture phase |

### Shared components today

| Component | File | Notes for the kit |
|---|---|---|
| Shell: `Header` (menu button, Back, h1 title, What's new chip, theme select) | `components/shell/Header.tsx` | Header is the page's only h1 |
| Shell: `Sidebar` / `SidebarNav` (rail at 768 px, labels at 1025 px, drawer under 768 px) | `components/shell/Sidebar.tsx` | Becomes the 5-item menu and the bottom bar |
| Nav map: `HOME`, `NAV_GROUPS`, `titleFor` | `components/shell/nav.ts` | One edit changes the menu |
| `Dialog`: focus trap, Escape in capture, backdrop click, focus return | `components/ui/dialog.tsx` | The one modal (U3 of PLAN-2027-02) |
| `TextDialog`, `ConfirmDialog` | `components/ui/text-dialog.tsx` | Replace `prompt()` and `confirm()` (U8) |
| `PageHeader` (subtitle, actions), `Select`, `EmptyState` (empty, loading, error line), `StatTile` | `components/ui/` | U4 primitives |
| `Button` (default, ghost, outline; h-9, h-8, icon), `Input` (h-10), `Card`, `Badge` | `components/ui/` | Below the kit's 44 px |
| `ModelBadge`, `QualityBadge`, `CollectionChip`, `TagChip`, `CollectionLegend`, `CollectionDot`, `HandTags`, `HandTagChip`, `ModelSelect`, `VariantActions`, `DeadLetterList`, `WhatsNew` | `components/` | App parts the kit's reel window reuses |
| `measure-ui.js`: 14 px floor (Q12; 12 px until 2026-12-28), WCAG AA, unnamed controls, sideways scroll | `web/scripts/measure-ui.js` | The acceptance probe for every increment below |

### The kit's `new-components/` (in the zip, not in the repo)

| Kit file | Needs | Relation to this repo |
|---|---|---|
| `reel/ReelWindow.tsx`, `ReelTabs.tsx`, `ReelSidePanel.tsx`, `useNote.ts`, `format.ts`, `types.ts` | Radix Dialog, Tabs; sonner | Replaces `views/ReelDrawer.tsx`. Uses the kit's `EmptyState({title,text})`, so it does not compile against ours as is |
| `library/FilterBar.tsx` + `ui/choice.tsx` | Radix Popover, cmdk | Replaces the 8 `Select`s in `ReelsPage.tsx:213` to `259`, 2 in `ReaderPage`, 2 in `TablePage` |
| `library/StatusBoard.tsx` | dnd-kit | Replaces the columns in `KanbanPage.tsx`; groups by status, not category |
| `library/CommandPalette.tsx` | Radix Dialog, cmdk | New: Ctrl/Cmd+K |
| `ui/action-button.tsx` (`ActionButton`, `IconButton`) | `ui/tooltip.tsx` (Radix Tooltip) | Clashes in purpose with `ui/button.tsx` |
| `ui/empty-state.tsx` | none | **Clashes by name** with `ui/empty-state.tsx`, used on 11 pages |
| `ui/tabs.tsx`, `tooltip.tsx`, `kbd.tsx`, `skeleton.tsx`, `toaster.tsx`, `useReturnFocus.ts` | Radix, sonner | New parts |
| `components.test.tsx` (20 tests) | the above | Port with the parts |

## 2. Every control and card today, and its new place

New places use the kit's 5-item menu. "Library" means one page with the views Grid, Table,
Board, Reader. **New** in the last column marks a row that `FEATURES.md` does not list.

### Shell (all pages)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 1 | Logo link "Reels Research" to Overview | `shell/Sidebar.tsx:22` | Sidebar brand, opens Home | |
| 2 | 12 nav links in 4 groups | `shell/Sidebar.tsx:46`, `nav.ts:10` | 5 items: Home, Library, Research, Discover, Settings | |
| 3 | Icon rail 768 to 1024 px, labels above | `shell/Sidebar.tsx:71` | Sidebar; phone bottom bar under 768 px | |
| 4 | Menu button and nav drawer under 768 px | `shell/Header.tsx:73`, `:38` | Removed: bottom bar replaces it | New |
| 5 | Close navigation button | `shell/Header.tsx:46` | Removed with the drawer | New |
| 6 | Back button (history or Home) | `shell/Header.tsx:84` | Kept in the top bar on non-Home pages; the reel-usage page has "< Usage" | New |
| 7 | Page title h1 "Group / Label" | `shell/Header.tsx:94` | Page title in the top bar (after-library shows "Library") | New |
| 8 | What's new version chip and dialog | `components/WhatsNew.tsx:147`, `:156` | Settings footer and sidebar footer (no picture) | |
| 9 | Theme select, 5 options | `shell/Header.tsx:18` | Settings > Appearance, 7 radio cards | |
| 10 | Sidebar footer "Private edition..." | none today | New in every picture | |

### Home (Overview)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 11 | Subtitle "Your Instagram knowledge base at a glance." | `HomePage.tsx:28` | "What are you looking for?" search hero | |
| 12 | Surprise me (random reel, opens `/reels?focus=`) | `HomePage.tsx:30` | Top bar on Home and Discover | |
| 13 | Stat tile Reels with starred count | `HomePage.tsx:40` | Home > Your library | |
| 14 | Stat tile Categories | `HomePage.tsx:41` | Home > Your library | |
| 15 | Stat tile Tags | `HomePage.tsx:42` | Home > Your library | |
| 16 | Stat tile Vision tokens with cost and `*` | `HomePage.tsx:43` | Settings > Usage | |
| 17 | Stat tile Top tag | `HomePage.tsx:44` | Home > Your library | |
| 18 | Cost per model list (ModelBadge, tokens, cost, hover title) | `HomePage.tsx:47` | Settings > Usage | |
| 19 | Categories list, each a button (cost per category) | `HomePage.tsx:72` | Home > Collections and Library filter; cost to Usage. Today it opens `/reels` unfiltered (COD-745) | |
| 20 | Recently added, 8 thumbnails | `HomePage.tsx:83` | Home > Recently added | |

### Library: Reels grid (`ReelsPage.tsx`)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 21 | Subtitle: reel count, category count, token and cost total with `cost_note` hover | `ReelsPage.tsx:203` | Count above the grid ("240 reels"); tokens to Usage | New |
| 22 | Collection select (Instagram saved collection) | `ReelsPage.tsx:213` | FilterBar: More filters > Collection | |
| 23 | Category select | `ReelsPage.tsx:219` | FilterBar: Category | |
| 24 | Account select | `ReelsPage.tsx:225` | FilterBar: More filters > Account | |
| 25 | Your tags select | `ReelsPage.tsx:231` | FilterBar: Tags (own and AI, two groups) | |
| 26 | Model select incl. "(no provenance)" | `ReelsPage.tsx:237` | FilterBar: More filters > AI model | |
| 27 | Status select: All, Starred, Unread, Archived | `ReelsPage.tsx:244` | FilterBar: Status, plus Starred chip | |
| 28 | Date posted select, 5 periods | `ReelsPage.tsx:250` | FilterBar: Date. The kit says "Date added"; no added date is stored (question 9) | |
| 29 | Sort select, 7 sorts | `ReelsPage.tsx:255` | Sort menu above the grid | |
| 30 | Search box (title, author, genre, tag) | `ReelsPage.tsx:260` | FilterBar search | |
| 31 | Saved view chips, apply | `ReelsPage.tsx:272` | Saved searches: Home rail and Library | |
| 32 | + Save view and its `TextDialog` | `ReelsPage.tsx:277`, `:279` | Save search link and dialog (after-dialogs) | |
| 33 | Export CSV, XLSX, MD links, "(filtered)" | `ReelsPage.tsx:283` to `285` | Library > Export dialog (What, Format) | |
| 34 | Tag filter strip with clear | `ReelsPage.tsx:288` | FilterBar active-filter chip with X | |
| 35 | Category section header: badge, count, tokens and cost per category | `ReelsPage.tsx:301` | Lost in the flat grid (section 5); cost to Usage | New |
| 36 | Reel card, click opens drawer and marks read | `ReelsPage.tsx:313` | Grid card opens the reel window | |
| 37 | Card hover: lift, scale, accent border, thumbnail zoom | `ReelsPage.tsx:315`, `:338` | Replaced: kit uses no shadow outside dialogs and 150 ms motion | New |
| 38 | Card Star button (top right) | `ReelsPage.tsx:319` | Card star, always shown (after-library) | |
| 39 | Card Archive button | `ReelsPage.tsx:326` | Reel window top bar; not on the kit card | New |
| 40 | Thumbnail dims when read | `ReelsPage.tsx:338` | Not drawn; keep as the read mark (question 10) | New |
| 41 | Card badges: genre, ModelBadge, QualityBadge | `ReelsPage.tsx:344` | Card details setting (no picture) | |
| 42 | Card author and date posted | `ReelsPage.tsx:349` | Card meta line | |
| 43 | Card collection chips, click filters and sets URL | `ReelsPage.tsx:363` | Card details setting | |
| 44 | Card hand-tag chips, click filters | `ReelsPage.tsx:371` | Card details setting | |
| 45 | Card AI tag buttons (first 4), click filters | `ReelsPage.tsx:378` | Card details setting | |
| 46 | Card likes, comments, tokens | `ReelsPage.tsx:386` | Card details setting | |
| 47 | Empty: no reels yet, or no match | `ReelsPage.tsx:402` | after-states: first-run screen; "No reels match" with Clear filters | |
| 48 | Key `/` focuses search | `ReelsPage.tsx:185` | Same key in Library | |
| 49 | Keys J, K, Up, Down move the open reel | `ReelsPage.tsx:188` | Reel window: Left, Right; keep J, K | |
| 50 | Key Escape closes the drawer | `ReelsPage.tsx:190` | Reel window: Esc | |
| 51 | Key S stars the open reel | `ReelsPage.tsx:191` | Reel window: S (kit drops it; keep) | |
| 52 | Deep links `?tag=`, `?collection=`, `?hand_tag=` | `ReelsPage.tsx:72` | Library filters in the address | |

### Reel drawer (`ReelDrawer.tsx`)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 53 | Modal right panel, title as dialog name | `ReelDrawer.tsx:34` | Reel window, 3 parts | |
| 54 | Copy all (Markdown of the reel) | `ReelDrawer.tsx:42` | Reel window top bar | |
| 55 | Close button | `ReelDrawer.tsx:46` | Reel window top bar | |
| 56 | Loading line | `ReelDrawer.tsx:50` | Skeleton (after-reel-window-messages) | |
| 57 | Genre badge, ModelBadge with model | `ReelDrawer.tsx:54` | Category chip on top; model in AI details | |
| 58 | Author | `ReelDrawer.tsx:56` | Under the video | |
| 59 | Original link | `ReelDrawer.tsx:57` | Open original (primary, top bar) | |
| 60 | PDF link | `ReelDrawer.tsx:60` | PDF in top bar, only when present | |
| 61 | Tokens in and out | `ReelDrawer.tsx:65` | AI details tab | |
| 62 | Collection chips, click filters (closes drawer) | `ReelDrawer.tsx:76` | Right side > Collections | |
| 63 | AI tags (not clickable) | `ReelDrawer.tsx:84` | Right side > Tags from AI, as links | |
| 64 | Your tags: chips, pick filters, remove X, add field (Enter or blur) | `ReelDrawer.tsx:92`, `HandTags.tsx:55` to `71` | Right side > Your tags | |
| 65 | Video with native controls | `ReelDrawer.tsx:97` | Left part, 9:16 | |
| 66 | Summary with Copy | `ReelDrawer.tsx:101` | Summary tab | |
| 67 | Key facts table with seconds and Copy | `ReelDrawer.tsx:105` | Key facts tab; first four under Summary | |
| 68 | Transcript with language and translated badge, Copy | `ReelDrawer.tsx:123` | Transcript tab, with Find | |
| 69 | Notes box, saves on blur, "saved / editing" line | `ReelDrawer.tsx:136`, `:201` | Right side > My note, saves 1 s after typing | |
| 70 | On-screen text, first 60 as chips | `ReelDrawer.tsx:140` | Text and caption tab | |
| 71 | Caption | `ReelDrawer.tsx:150` | Text and caption tab | |
| 72 | More like this links | `ReelDrawer.tsx:157` | Right side > More like this, with pictures | |
| 73 | Copy icon per section, check mark 1.2 s | `ReelDrawer.tsx:171` | "Copied" for 2 s | |

### Library: Reader (`ReaderPage.tsx`)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 74 | Index count | `ReaderPage.tsx:86` | "1 of 240" in the reading card | |
| 75 | Filter field | `ReaderPage.tsx:89` | FilterBar search | |
| 76 | Collection select | `ReaderPage.tsx:97` | FilterBar | |
| 77 | Sort select, 4 sorts | `ReaderPage.tsx:103` | Sort menu | |
| 78 | Index row (number, title, author, genre, date), selects `?r=` | `ReaderPage.tsx:115` | Reader title list | |
| 79 | Empty "No reels match", "Select a reel", loading | `ReaderPage.tsx:142`, `:150`, `:167` | after-states | |
| 80 | Paper title h2, author, date, genre | `ReaderPage.tsx:179` | Reading card heading | |
| 81 | ModelBadge, QualityBadge | `ReaderPage.tsx:184` | Reading card meta | |
| 82 | Re-run on the other model button and its error | `ReaderPage.tsx:190`, `VariantActions.tsx:103` | Reel window > AI details > Run again; Run again dialog | |
| 83 | Collection chips, open `/reels?collection=` | `ReaderPage.tsx:191` | Links to Library filter | |
| 84 | Source link | `ReaderPage.tsx:194` | Open original | |
| 85 | AI tags | `ReaderPage.tsx:198` | Reading card tags | |
| 86 | Your tags (HandTags), pick opens `/reels?hand_tag=` | `ReaderPage.tsx:208` | Reading card tags | |
| 87 | Abstract (summary) | `ReaderPage.tsx:215` | Reading body | |
| 88 | Key points with seconds | `ReaderPage.tsx:222` | Reading body | |
| 89 | Details (structured fields) | `ReaderPage.tsx:238` | Reading body (no picture) | |
| 90 | Transcript with translated label | `ReaderPage.tsx:254` | Reading body | |
| 91 | Caption, On-screen text | `ReaderPage.tsx:260`, `:267` | Reading body | |
| 92 | Model diff: 2 variant selects, claims count, cost and time per variant | `ReaderPage.tsx:315` | Reading body and Compare versions dialog | |
| 93 | Use this version (promote) x2 | `ReaderPage.tsx:321`, `VariantActions.tsx:117` | Keep version 1 / 2 dialog | |
| 94 | Only A, Only B claim lists | `ReaderPage.tsx:334` | Compare versions dialog | |
| 95 | "N claims both models make" disclosure | `ReaderPage.tsx:339` | Compare versions dialog | New |
| 96 | Links (URLs pulled from caption and summary) | `ReaderPage.tsx:277` | Reading body (no picture) | |
| 97 | Serif reading type, 16 to 17 px | `ReaderPage.tsx:175` | Smaller text, Larger text (4 sizes) | New |

### Library: Table (`TablePage.tsx`)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 98 | Subtitle "N of M reels, click a header to sort" | `TablePage.tsx:96` | "Showing 1 to 8 of 240" | |
| 99 | Category select | `TablePage.tsx:98` | FilterBar | |
| 100 | Account select | `TablePage.tsx:104` | FilterBar More filters | New |
| 101 | Min likes field | `TablePage.tsx:110` | Choose filters (no picture) | |
| 102 | Search field | `TablePage.tsx:113` | FilterBar search | |
| 103 | Export CSV (all reels, ignores filters) | `TablePage.tsx:114` | Export dialog | New |
| 104 | Bulk bar: N selected | `TablePage.tsx:122` | Bulk bar "3 selected" | |
| 105 | Bulk Star | `TablePage.tsx:123` | Bulk Star | |
| 106 | Bulk Archive | `TablePage.tsx:124` | Not in the kit's bulk bar; keep (section 5) | New |
| 107 | Bulk Copy list | `TablePage.tsx:125` | Bulk Export > copy (no picture) | |
| 108 | Bulk CSV, MD | `TablePage.tsx:126`, `:127` | Bulk Export | |
| 109 | Bulk Clear | `TablePage.tsx:128` | Bulk Clear | |
| 110 | Select all checkbox | `TablePage.tsx:136` | Select all | |
| 111 | Sortable headers, 11 columns, arrow | `TablePage.tsx:139` | Table headings; Choose columns (no picture) | |
| 112 | Row checkbox | `TablePage.tsx:159` | Select this reel | |
| 113 | Row number | `TablePage.tsx:161` | Dropped in the kit table | New |
| 114 | Title button opens `/reels?focus=` | `TablePage.tsx:163` | Opens the reel window in place | |
| 115 | Collection chips per row | `TablePage.tsx:171` | Choose columns | |
| 116 | Instagram link per row | `TablePage.tsx:189` | Reel window Open original | New |

### Library: Board (`KanbanPage.tsx`)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 117 | 3 status columns with counts, 60 cards each | `KanbanPage.tsx:27`, `:45` | StatusBoard; drops read reels today (COD-747) | |
| 118 | Card title opens `/reels?focus=` | `KanbanPage.tsx:47` | Opens the reel window | |
| 119 | Card Star | `KanbanPage.tsx:51` | Drag, or Move to | |
| 120 | Card Archive or Unarchive | `KanbanPage.tsx:55` | Drag, or Move to | |
| 121 | Empty "Nothing here." | `KanbanPage.tsx:62` | "Nothing here yet." | |

### Library: Tags (`TagsPage.tsx`)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 122 | Edit tags / Done toggle | `TagsPage.tsx:95` | Manage tags (top bar), a dialog or panel | |
| 123 | Collection legend (colour per collection, split rail) | `TagsPage.tsx:105`, `TagChip.tsx:132` | Manage tags (no picture) | New |
| 124 | Collection filter select | `TagsPage.tsx:109` | Manage tags | New |
| 125 | Sort: most used, A to Z | `TagsPage.tsx:113` | Manage tags | |
| 126 | Result line "#a to b, N reels" | `TagsPage.tsx:118` | Toast with Undo (no undo route; question 14) | New |
| 127 | Tag chip with count: filter (view) or rename (edit) | `TagsPage.tsx:123` | Tags filter; Manage tags: Find, Rename, Merge, Delete | |
| 128 | Rename dialog (empty deletes, existing merges) | `TagsPage.tsx:64` | Merge tags dialog | |
| 129 | Confirm merge or delete, with reel count | `TagsPage.tsx:74` | Merge tags dialog | |

### Research: Search (`SearchPage.tsx`)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 130 | Search field, autofocus, 300 ms debounce | `SearchPage.tsx:37` | Home search and Library search; Ctrl/Cmd+K | |
| 131 | Searching, index not ready, no match lines | `SearchPage.tsx:42` to `44` | after-states | |
| 132 | Hit card: kind, time, title, opens `/reels?focus=` | `SearchPage.tsx:49` | Library results "inside the text" (question 7) | |
| 133 | Hit collection chips | `SearchPage.tsx:58` | Same | |
| 134 | Hit score | `SearchPage.tsx:64` | Same | New |

### Research: Ask (`ResearchChat.tsx`)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 135 | Example question line | `ResearchChat.tsx:48` | Ask empty state | New |
| 136 | Conversation turns (multi-turn history sent to `/api/chat`) | `ResearchChat.tsx:50` | Ask; the kit draws one answer and "Ask another question" | New |
| 137 | Sources list: score badge, title link to Instagram, collection chips | `ResearchChat.tsx:63` | Sources rail with numbered citations | |
| 138 | "synthesising..." spinner | `ResearchChat.tsx:80` | Searching, answering states | |
| 139 | Question field, Enter sends | `ResearchChat.tsx:89` | Question box, Shift+Enter new line | |
| 140 | Send button | `ResearchChat.tsx:95` | Ask button | |

### Research: Knowledge (`KnowledgePage.tsx`)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 141 | Subtitle: reels and topics count; loading and error | `KnowledgePage.tsx:17`, `:21` | Research > Knowledge | |
| 142 | Topic card: name, reel count, overview, hashtags | `KnowledgePage.tsx:24` | Knowledge > Topic list and a "Topics" kind (question 8) | |
| 143 | Topic facts with reel id link | `KnowledgePage.tsx:45` | Same; opens the reel window | |
| 144 | Topic reel links (first 8) | `KnowledgePage.tsx:54` | Same | |

### Discover (`DiscoverPage.tsx`)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 145 | Harvesting badge | `DiscoverPage.tsx:100` | Discover > From Instagram (question 6) | |
| 146 | Find candidates button | `DiscoverPage.tsx:109` | Same | New |
| 147 | Request budget field | `DiscoverPage.tsx:114` | Same | |
| 148 | Rate note "~3s between calls..." and last-run summary with stop reason | `DiscoverPage.tsx:123`, `:126` | Same | |
| 149 | Error and queued notes | `DiscoverPage.tsx:132` | Toasts | |
| 150 | Candidate card: collection dot, match %, open link, author, caption, why | `DiscoverPage.tsx:17` to `39` | Same | |
| 151 | Save, No, Later | `DiscoverPage.tsx:41` to `45` | Same | |

### Settings > Import (Sources and Sync)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 152 | Sync now card: model select, Sync now, status line | `SourcesPage.tsx:55`, `:61`, `:63` | Settings > Import > Automatic sync card and Sync details | |
| 153 | Quick-add one reel: URL field, Add, message | `SourcesPage.tsx:89` | Import > Paste links | |
| 154 | Import saved reels, no login: file input, how-to text, message | `SourcesPage.tsx:124`, `:134` | Import > Instagram export | |
| 155 | Add a source: URL, name, type (6 types), Save, error | `SourcesPage.tsx:221` | Import > Saved lists (no picture) | New |
| 156 | Reload sources icon | `SourcesPage.tsx:261` | Import > Saved lists | New |
| 157 | Source row: name, type, reels, last run, URL | `SourcesPage.tsx:265` | Import > Saved lists | |
| 158 | Sync one source | `SourcesPage.tsx:284` (always `claude-cli`, COD-748) | Import > Saved lists | |
| 159 | Enabled / Disabled toggle | `SourcesPage.tsx:293` | A switch | |
| 160 | Sync status pill running / idle | `SyncPage.tsx:205` | Import > Sync details | |
| 161 | Sync now and model select | `SyncPage.tsx:221`, `:225` | Same | |
| 162 | Totals line: ingested, dead-lettered, errors, last-run clean | `SyncPage.tsx:231` | Same | New |
| 163 | Pipeline stages with progress bars | `SyncPage.tsx:61` | Same | |
| 164 | Live log, pinned to bottom | `SyncPage.tsx:27`, `:244` | Same, in a folding panel | |
| 165 | Per source table | `SyncPage.tsx:120` | Same | |
| 166 | Report stage chips | `SyncPage.tsx:255` | Same | New |
| 167 | Dead-letter list: link, source, reason, date, Retry, Dismiss, message | `DeadLetterList.tsx:227`, `:268`, `:272` | Same; also Home "N reels need attention" | |

### Settings > AI > Compare models (`ComparePage.tsx`)

| # | Control or card | File:line | New place | |
|---|---|---|---|---|
| 168 | Reel select, two model selects, Compare this reel, time hint | `ComparePage.tsx:166` to `181` | Settings > AI > Compare models (no picture) | |
| 169 | Errors per model | `ComparePage.tsx:186` | Same | |
| 170 | Metric rows with winner, 2 variant cards, claim diff | `ComparePage.tsx:26`, `:46`, `:82` | Same | |
| 171 | Batch: count field, quota estimate, Batch compare, Stop with progress, progress bar | `ComparePage.tsx:224` to `250` | Same | |
| 172 | Scoreboard table (10 columns), empty line, cost-column note, batch errors | `ComparePage.tsx:254`, `:303`, `:307` | Same | |

## 3. Backend: which new controls have a route

### Have a route today (25)

| New control | Route |
|---|---|
| Library list, filters, sort (client side) | `GET /api/reels` |
| Reel window content | `GET /api/reels/{id}` |
| Related reels, with pictures | `GET /api/reels/{id}/similar`, `GET /api/media/{id}/thumbnail` |
| Video, poster, PDF | `GET /api/media/{id}/{video,thumbnail,pdf}` |
| Star, Archive, Mark unread (single and bulk, one call per reel) | `POST /api/reels/{id}/annotate` |
| My note | `POST /api/reels/{id}/annotate` (no version check) |
| Add tag, Remove tag (own tags) | `POST /api/reels/{id}/annotate` |
| Manage tags: Rename, Merge, Delete | `GET /api/tags`, `POST /api/tags/rename` |
| Save search, saved search rows, delete one | `GET/POST /api/views`, `POST /api/views/{name}/delete` |
| Export (CSV, Markdown, Excel; filtered or selected) | `GET /api/export.{csv,md,xlsx}?ids=` |
| Search inside reels; Ctrl/Cmd+K reel part | `GET /api/search` |
| Ask (one shot, not streamed) | `POST /api/chat` |
| Knowledge topics; rebuild | `GET /api/knowledge`, `POST /api/knowledge/rebuild` |
| Your library numbers | `GET /api/stats` |
| Usage: totals, by model, by category | `GET /api/stats` |
| Run again (other model, as a variant) | `POST /api/reels/{id}/compare` |
| Compare versions, Keep version | `GET /api/reels/{id}/variants/diff`, `POST /api/reels/{id}/promote` |
| Compare models page | `/api/profiles`, `/api/compare/{batch,status,cancel,scoreboard}` |
| Paste one link | `POST /api/ingest` |
| Upload Instagram export | `POST /api/import-export` |
| Saved lists: list, add, switch on or off | `GET/POST /api/sources`, `POST /api/sources/{name}/toggle` |
| Sync now, Sync details | `POST /api/sync`, `GET /api/sync/status` |
| Needs attention, Retry, Dismiss | `GET /api/dead-letter`, `.../retry`, `.../dismiss` |
| Discover from Instagram | `/api/discover`, `/api/discover/{run,status}`, `/api/discover/{id}/{action}` |
| What's new | `GET /api/version` |

`GET /api/health` and `GET /api/report` have no UI today; Settings > AI "Check again" and Sync
details can read them.

### No route: list in `UI_BACKEND_GAPS.md` (31)

| # | New control | Request needed | Data needed |
|---|---|---|---|
| G1 | New collection, Add to collection, edit, reorder, delete | `GET/POST/PATCH/DELETE /api/collections` | App-owned collections, apart from Instagram's |
| G2 | Continue (last 3 opened) | `opened_at` in annotations | Open time per reel |
| G3 | Sort by last opened | as G2 | as G2 |
| G4 | Date added filter and column | `added_at` on `ReelSummary` | Ingest time (only post time is served) |
| G5 | Move to category, New category, Board by category | `POST /api/reels/{id}/annotate` with `genre`, or a category route | Owner override of the model's genre |
| G6 | Delete reel, Trash, Restore, Empty trash | `DELETE /api/reels/{id}`, `/api/trash` | Trash store with 30 days |
| G7 | Undo for tag merge and delete | an undo route, or the old tag list in the reply | Pre-change tag sets |
| G8 | Bulk actions in one call (tags, category, run again, delete) | `POST /api/reels/bulk` | Per-item result |
| G9 | Note conflict ("changed elsewhere") | version on annotate | Note version |
| G10 | Ask streamed, Stop | streamed `POST /api/chat`, cancel | Run id |
| G11 | Ask: Search in a collection or chosen reels | scope on `/api/chat` | Reel id filter |
| G12 | Citation opens the exact passage, "Open at 0:41" | passage and time per citation | Chunk times (transcripts have no times) |
| G13 | Helpful, Wrong rating | `POST /api/research/{id}/rating` | Rating store |
| G14 | Save answer as note; saved Answers, Guides, Notes | `POST/GET /api/knowledge/items` | Saved items |
| G15 | Copy with sources, Export answer | client side for copy; `GET /api/research/{id}/export` | Answer id |
| G16 | Research Compare table, Suggest columns, cell sources | `POST /api/research/{columns,compare}` | All |
| G17 | Research Build: outline, write sections, stop | `POST /api/research/{outline,build}`, cancel | All |
| G18 | Topic rename and merge | `PATCH /api/topics` | Topic overrides |
| G19 | Things mentioned, Merge, Fix | `GET/PATCH /api/things` | Entity extraction |
| G20 | Discover For you groups with reasons, Not interested | `GET /api/discover/library`, `POST .../hide` | Hidden list (groups can start client side) |
| G21 | Try it list | `/api/tasks` CRUD | Tasks |
| G22 | Usage by period, by day, by task; export usage | `GET /api/usage/{summary,export}` | Dated cost records |
| G23 | One reel: time and cost by step; Correct text; text versions | `GET /api/usage/items/{id}`, `POST /api/reels/{id}/text-versions` | Per-step timings |
| G24 | Graphics card panel (live) | `GET /api/ai/hardware` | `nvidia-smi` and `ollama ps` readings |
| G25 | Pause background work, work hours, when the card is busy | `POST /api/jobs/pause`, `PATCH /api/settings/ai` | Job control |
| G26 | Import preview, link check, history, Pause, Resume, Retry, Cancel | `POST /api/imports/preview`, `/api/imports` | Import jobs |
| G27 | Review duplicates, Review links | `GET /api/library/cleanup` | Duplicate and dead-link finder |
| G28 | AI settings: where AI runs, model per role, Check again, Test, Get another model, outside service and key | `/api/settings/ai`, `/api/ai/{detect,test,models}` | Config written by the server |
| G29 | Privacy: hide thumbnails default, app lock, block outside AI, allow frames; session unlock | `/api/settings/privacy`, `POST /api/session/unlock` | Server-enforced flags |
| G30 | Monthly limit, 80% and 100% messages | `PATCH /api/settings/budget` | Spend per month |
| G31 | Rules; Storage (videos, models, backups); Export everything; Delete library; sample library on first run | `/api/rules`, `/api/storage`, `/api/backups`, `POST /api/exports`, `POST /api/library/{delete,sample}` | Each |

Out of scope: Account and plan (no hosted mode; the API binds `127.0.0.1`).
Client only, no gap: Surprise me avoiding the last 20 (remember ids in `localStorage`), Hide
thumbnails on this device, Reader text size, Copy actions, per-reel Markdown or JSON export.

## 4. Order of work

Each row is one branch, one PR, one owner check. Every PR also runs `cd web && npx tsc -b`
(then `git checkout -- web/vite.config.d.ts web/vite.config.js`), `npx vitest run`, and
`measure-ui.js` on the routes it touches in all themes, with 0 faults. All pictures and browser
checks use sample mode, never the real library.

### Reuse, replace, extend

| Kit part | Decision |
|---|---|
| Kit `ui/empty-state.tsx` (`title`, `text`, `children`) vs ours (`kind`, `children`) | **Extend ours**, keep the name and the path: add optional `title` and `actions` props. With a `title` it draws the kit's card; without it, today's line. 11 callers stay unchanged; the ported `ReelWindow` calls it with `title` and `children` |
| Kit `ActionButton` and `IconButton` vs `ui/button.tsx` | **Extend `Button`**: add the looks `main`, `plain`, `quiet`, `on`, `danger` as variants, 44 px height, and focus ring. Add `IconButton` (with tooltip) to the same file. Do not add a second button file |
| Kit Radix `Dialog` in `ReelWindow`, `CommandPalette` vs `ui/dialog.tsx` | **Keep ours**, the one modal. Port both kit parts onto it; `useReturnFocus.ts` is not needed (ours returns focus). This drops `@radix-ui/react-dialog` (question 3) |
| `TextDialog`, `ConfirmDialog` | Reuse for Save search, Merge tags, New collection, Delete library (add a "type DELETE" option to `ConfirmDialog`) |
| `PageHeader`, `Select`, `StatTile`, `Card`, `Input` | Reuse. Restyle through tokens only. `Select` stays for long native lists inside forms; `Choice` (kit) is for filters |
| Shell, `nav.ts` | Rewrite `NAV_GROUPS` to 5 items; reuse the rail and `Dialog`; the drawer goes when the bottom bar ships |
| `measure-ui.js` | Reuse as the check; raise `MIN_PX` only if the owner takes the kit's 14 px floor (question 12) |
| Kit `ui/tabs`, `tooltip`, `choice`, `kbd`, `skeleton`, `toaster`; `FilterBar`, `StatusBoard`, `ReelWindow` parts | Add, ported to our tokens and our `Dialog` |

### Increments

| Id | Kit step | Increment | Files | Acceptance check (measured) |
|---|---|---|---|---|
| U1.1 | U1 | Sample mode: a fetch shim with 60 invented reels (long titles, no picture, failed, non-English), drawn SVG thumbnails, and a size knob for 50,000. On only with `VITE_SAMPLE=1` in dev; never in `vite build` | `web/src/lib/sample/` (new: `reels.ts`, `shim.ts`), `web/src/main.tsx`, `web/vite.config.ts` | In sample mode, the network panel shows 0 requests to `/api/`; Library shows 60 reels; a test asserts the prod bundle has no `sample` chunk |
| U1.2 | U1 | Before pictures of every page and dialog at 375 and 1440 px, sample mode | none in git (`docs/archive/ui_0.1/screens/before/`, gitignored) | 14 routes x 2 widths + 4 dialogs = 32 files exist; no PR |
| U1.3 | U1 | Kit light and dark as 2 new themes (tokens on `[data-theme]`), kept with the 5 current ones; Figtree if the owner says yes | `web/src/index.css`, `web/src/lib/theme.ts`, `web/tailwind.config.js`, `web/public/fonts/` | `measure-ui.js`: 0 contrast faults on 14 routes x 7 themes; computed `--ctp-base` of kit light is `#f3f6f3` |
| U1.4 | U1 | Packages (owner yes) and the base parts: `Button` looks, `IconButton`, `tooltip`, `tabs`, `choice`, `kbd`, `skeleton`, `toaster`, extended `EmptyState` | `web/package.json`, `web/src/components/ui/*`, `ui/README.md` | Kit tests for these parts pass; all old tests pass; 11 `EmptyState` callers render the same text (snapshot before and after) |
| U1.5 | U1 | The rest of the parts: switch, checkbox, radio card, removable chip, view switch, menu, side panel, bottom sheet, undo bar, meter, chart bar, reel card, list row; and a dev-only `/dev/parts` page in all states | `web/src/components/ui/*`, `web/src/views/DevParts.tsx`, `App.tsx` | `ui-selfcheck` on `/dev/parts` in 7 themes: 0 faults; route absent from the prod build |
| U2.1 | U2 | 5-item menu, phone bottom bar, sidebar footer; Classic pages for all 13 old paths (changed 2026-12-28, no redirects); 404 page | `shell/nav.ts`, `shell/Sidebar.tsx` (with the bottom bar), `shell/Header.tsx`, `App.tsx`, `views/SettingsPage.tsx` | A test visits each old path and finds its old page (13 of 13), and reaches each from Classic pages in 2 clicks; at 390 px the bottom bar is visible and `scrollWidth == clientWidth` |
| U2.2 | U2 | Reel window (kit C1), ported to our `Dialog` and `EmptyState`; open reel in the address; prev and next in list order; keys 1 to 5, Left, Right, J, K, S, Esc. `ReelDrawer` kept until the owner's yes | new `components/reel/*`, `views/ReelsPage.tsx` | Kit's reel tests plus: note saved before Next (test), a late reply for reel A never shows on reel B (test); 9 messages in after-reel-window-messages each caused in sample mode |
| U2.3 | U2 | Library page with Grid view, FilterBar, all 8 current filters and 7 sorts, filters and view in the address, saved searches with all fields (fixes COD-749) | new `views/library/LibraryPage.tsx`, `useLibraryFilters.ts`, `GridView.tsx`; `ReelsPage.tsx` becomes a redirect | Reload keeps every filter (test per filter); a saved search round-trips all 10 fields; 0 controls lost against rows 21 to 52 |
| U2.4 | U2 | Table view: bulk bar, choose columns, sticky header, Show more, virtual rows | `views/library/TableView.tsx` | 50,000 sample reels: under 200 rows in the DOM, scroll frame time under 16 ms in a trace |
| U2.5 | U2 | Board view (StatusBoard; fixes COD-747) and Reader view (prev, next, 4 text sizes, model diff, promote, re-run kept) | `views/library/BoardView.tsx`, `ReaderView.tsx` | Every sample reel is in exactly one Board column (test); Reader keeps rows 74 to 97 |
| U2.6 | U2 | Home: search first, Recently added, saved searches, library numbers, needs attention; categories open the filtered Library (fixes COD-745); Continue and New collection "Coming soon". Cost stays on Home until U4.2 | `views/HomePage.tsx` | Each number links to a list whose count matches it (test); Home at 390 px has no sideways scroll |
| U2.7 | U2 | Ctrl/Cmd+K palette: pages, reels by title, then passages from `/api/search` | new `components/library/CommandPalette.tsx`, `App.tsx` | Opens from every route; keys do nothing while typing in a field (test) |
| U3.1 | U3 | Research area with tabs Ask, Compare, Build, Knowledge. Ask keeps history, sources, collections; numbered citations; all 8 states; Compare and Build full screens marked "Coming soon" | new `views/research/*`, `ResearchChat.tsx`, `KnowledgePage.tsx` | Each state in after-states caused in sample mode; no button does nothing (scripted click on every control) |
| U3.2 | U3 | Discover: For you (groups worked out in the browser), Surprise me avoiding the last 20, Try it list "Coming soon", and the Instagram harvest kept | `views/DiscoverPage.tsx`, new `views/discover/*` | 20 Surprise me presses never repeat in 60 sample reels (test); Save, No, Later still call their routes |
| U4.1 | U4 | Settings shell with 7 tabs; Appearance with 7 themes; Import holds Sources, Sync, dead-letter (fixes COD-748); AI holds Compare models | new `views/settings/*`, `SourcesPage.tsx`, `SyncPage.tsx`, `ComparePage.tsx`, `shell/Header.tsx` | Rows 152 to 172 all present (checklist in the PR); theme choice survives reload |
| U4.2 | U4 | Usage from `/api/stats`; cost leaves Home in the same PR; one-reel page from `/api/reels/{id}` and variants; dialogs from after-dialogs; Rules, Storage, Privacy screens "Coming soon", no privacy switch shown as on | `views/settings/Usage.tsx`, `ReelUsage.tsx`, `ui/*` | Every number from the old Overview appears on Home or Usage (diff of rendered numbers before and after) |
| U5 | U5 | Audit against every picture and inventory line; 375, 768, 1440 px; 7 themes; keyboard only; 200% zoom; reduced motion; after pictures; `UI_REPORT.md`; then one PR per old page removed, each after the owner's yes | `docs/ui-kit/UI_REPORT.md`, `UI_INVENTORY.md`, `FEATURES.md` | Counts of working, coming soon, changed, missing; 0 `measure-ui.js` faults on every route and theme |

`UI_BACKEND_GAPS.md` is written in U2.2 (the first increment that shows a "Coming soon") and
grows in each later one.

## 5. What the new design would lose

From section 2 and `FEATURES.md` section 4. Each needs a place, or the owner's written yes to drop it.

| # | Today | Where it lives today | Why the kit loses it | Proposal |
|---|---|---|---|---|
| L1 | Grid grouped by category, with reel count and tokens and cost per category | `ReelsPage.tsx:301` | after-library is one flat grid | "Group by category" option in the sort menu; cost to Usage |
| L2 | Filters for account, saved collection, AI model, "(no provenance)" | `ReelsPage.tsx:213` to `243` | FilterBar shows Category, Tags, Date, Status, Starred | More filters |
| L3 | Date posted filter | `ReelsPage.tsx:250` | Kit filters date added | Keep "Date posted"; add "Date added" after G4 |
| L4 | Sorts by likes, comments, tokens, length | `ReelsPage.tsx:23` | Kit sort lists newest, oldest, title, last opened | Keep all 7 in the sort menu |
| L5 | Card details: likes, comments, model, quality, tokens, collections, own tags, AI tags | `ReelsPage.tsx:344` to `394` | Kit card shows picture, title, meta, star | Card details setting (question 10) |
| L6 | Archive from the card; dimmed read cards | `ReelsPage.tsx:326`, `:338` | Not drawn | Archive in the card menu; keep the dim |
| L7 | Excel export of the filtered list; export ignores nothing | `ReelsPage.tsx:284` | Export dialog draws formats; keep XLSX | Export dialog lists CSV, Markdown, Excel |
| L8 | Table columns likes, comments, model, tokens in and out, collections, link; min likes; row numbers | `TablePage.tsx:16`, `:110` | Kit table has 6 columns | Choose columns, default to the kit's 6 |
| L9 | Bulk Archive and Copy list | `TablePage.tsx:124`, `:125` | Kit bulk bar has no Archive | Add Archive to the bulk bar; Copy list in Export |
| L10 | Board by status | `KanbanPage.tsx:10` | after-board groups by category | Status first, category second (question 5) |
| L11 | Reader: serif paper, Details, Links, Model diff, promote, re-run | `ReaderPage.tsx:175` to `355` | after-reader draws a plain card | Keep in the Reader body; model diff also in Compare versions |
| L12 | Tag manager colours: collection legend, split rail | `TagChip.tsx:82`, `:132` | Manage tags has no picture | Keep in Manage tags |
| L13 | Semantic search page: kind, time, score per hit, index warning | `SearchPage.tsx` | No search page in the kit | Library "inside the text" results (question 7) |
| L14 | Ask with several turns of history | `ResearchChat.tsx:26` | after-ask draws one answer | Keep the thread; "Ask another question" adds a turn |
| L15 | Knowledge topics (overview, hashtags, facts) | `KnowledgePage.tsx` | Kit Knowledge is saved work | A "Topics" kind in Knowledge (question 8) |
| L16 | Discover from Instagram: Find candidates, budget, Save, No, Later, stop reason | `DiscoverPage.tsx` | Kit Discover is about the own library | A third Discover tab (question 6) |
| L17 | Add a source with 6 types (collection, saved, urls, rss, arxiv, github); reload; Enabled switch | `SourcesPage.tsx:221` to `299` | after-import draws paste, export, files | "Saved lists" card in Import |
| L18 | Sync: stage pipeline, live log, per-source table, stage chips, totals | `SyncPage.tsx` | after-import draws one Automatic sync card | Import > Sync details |
| L19 | Compare models page: one reel, metrics, claim diff, batch, scoreboard, cost note | `ComparePage.tsx` | No picture | Settings > AI > Compare models, as today |
| L20 | What's new chip with the version | `WhatsNew.tsx` | No picture | Sidebar footer next to "Private edition" |
| L21 | One-click theme in the header | `shell/Header.tsx:18` | Moved to Settings > Appearance | Accept (kit decision) |
| L22 | Back button | `shell/Header.tsx:84` | Not drawn except on one page | Keep in the top bar |
| L23 | Hand tags drawn dashed, apart from AI tags | `HandTags.tsx:13` | Kit draws both as chips | Keep the dashed style in the kit's colours |
| L24 | Keys J, K, S, `/` on Library | `ReelsPage.tsx:181` | Kit window uses Left, Right, 1 to 5 | Keep all; add the kit's |

## 6. Owner decisions

The owner accepted all 16 recommended answers on 2026-12-28, in chat. U1 applies Q1, Q2, Q3 and Q11.

| # | Question | Recommended answer | Decision |
|---|---|---|---|
| Q1 | Download Figtree (SIL OFL) into `web/public/fonts/`, weights 400, 600, 700? | Yes. Self-host 3 `woff2` files (about 60 KB) with `OFL.txt`; no Google Fonts request at run time | Accepted 2026-12-28. The google/fonts repository has only the variable `Figtree[wght].ttf` (62,712 bytes, weights 300 to 900), so U1.3 self-hosts that one file with `OFL.txt` |
| Q2 | Keep the 5 current themes beside the new light and dark? | Yes, 7 themes. New installs start on kit light; a saved choice is kept | Accepted 2026-12-28 |
| Q3 | Add the kit's 7 packages? | Add 6: `@radix-ui/react-popover`, `-tabs`, `-tooltip`, `cmdk`, `sonner`, `@dnd-kit/core`. Skip `@radix-ui/react-dialog`: our `Dialog` already does focus and Escape | Accepted 2026-12-28. Exact versions at least 2 weeks old; no `@radix-ui/react-dialog` |
| Q4 | Where does each old address go? | `/home` to `/`; `/reels` to `/library` (`?focus=` to `?reel=`); `/table`, `/board`, `/reader` to `/library?view=...` (`?r=` to `?reel=`); `/tags` to `/library?manage=tags`; `/search?q=` to `/library?q=&in=text`; `/research` to `/research/ask`; `/knowledge` to `/research/knowledge`; `/sources`, `/sync` to `/settings/import`; `/compare` to `/settings/ai/compare` | Accepted 2026-12-28. Changed 2026-12-28: old pages stay permanently next to the new design; no redirects. The answer now gives the new place of each old page, and the header links the two both ways (owner: "a combination of both: old pages + new design"). Changed again 2026-12-28: old pages archived under /archive/, old addresses redirect, Settings > Archived pages is the back door. Built in U5; `/discover` goes to `/discover/for-you`, `/compare` to `/settings/ai/compare` |
| Q5 | Board groups by status (today, kit code) or by category (after-board)? | Status by default, category as the second choice; category moves wait for G5 | Accepted 2026-12-28 |
| Q6 | Where does the Instagram harvest go? | A third Discover tab, "From Instagram". It makes IG requests, so it is not on For you | Accepted 2026-12-28 |
| Q7 | Where does semantic search go? | Library search with a "Titles / Inside the text" switch; inside the text shows today's hit list; the palette shows both | Accepted 2026-12-28 |
| Q8 | Do the aggregated Knowledge topics stay? | Yes, as the "Topics" kind and the left topic list in Knowledge | Accepted 2026-12-28 |
| Q9 | The kit's "Date added" does not exist in the data. | Show "Date posted" now; add G4 later | Accepted 2026-12-28 |
| Q10 | Card details: kit card, or today's full card? | A "Card details: Simple / Full" switch, Simple by default | Accepted 2026-12-28 |
| Q11 | Sample mode in the browser (fetch shim) or a sample library on the server? | Browser shim, dev only. It cannot touch `data/` or `output/` | Accepted 2026-12-28 |
| Q12 | Sizes: body 15 px, small 14 px, 44 px controls everywhere? | Yes, with dense Table rows at 40 px on a fine pointer; raise the `measure-ui.js` floor to 14 px in U5 | Accepted 2026-12-28. Done 2026-12-28 (`feat/ui-text-floor-14`): every `text-xs` is `text-sm`, `MIN_PX = 14`, 0 under 14 px on 52 addresses x 6 palettes x 3 widths |
| Q13 | Collections the app owns (Add to collection, New collection)? | "Coming soon" in U2; a backend package after U2 (G1) | Accepted 2026-12-28 |
| Q14 | Undo for tag merge and delete, and Delete reel with trash? | Keep the confirm dialog now; undo and trash wait for G6, G7 | Accepted 2026-12-28 |
| Q15 | The Account page? | Do not build it: no hosted mode. Listed as waiting | Accepted 2026-12-28 |
| Q16 | When may an old page be removed? | After U5, one PR per page, each with the owner's yes; until then each old route redirects but its view file stays | Accepted 2026-12-28. Changed 2026-12-28: old pages stay permanently next to the new design; no redirects. Changed again 2026-12-28: old pages archived under /archive/, old addresses redirect, Settings > Archived pages is the back door. No view file is deleted |

## Sources read

| Input | How |
|---|---|
| `docs/ui-kit/*.md` (9 files), including every "In this repo, 2026-12-28" note | Read in full |
| 47 pictures in `docs/archive/ui_0.1/mockups/` | Each opened with the Read tool (in 3 batches) and compared with `UI_INVENTORY.md` |
| `web/src` (49 files, 5,068 lines) and `src/reels_scrap/api/README.md`, 38 route decorators | Read; line numbers are from `ea2c5ab` |
| `reels-ui-kit (1).zip` `new-components/` (21 files) | Listed with `unzip -l`, read with `unzip -p`; nothing extracted or run |
