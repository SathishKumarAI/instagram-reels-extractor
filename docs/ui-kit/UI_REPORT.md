# UI kit report

What each step of the kit built, what stays where it was, and what is still missing. U5 completes
this file; U2 starts it (2026-12-28, branch `feat/ui-kit-u2`). All checks used sample mode
(`VITE_SAMPLE=1`), never the real library.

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
| `/research` | Ask | the Research menu item opens it | Research area with tabs (U3.1) |
| `/knowledge` | Knowledge | none yet | Research > Knowledge (U3.1) |
| `/discover` | Discover | the Discover menu item opens it | For you and Try it list (U3.2) |
| `/sources`, `/sync` | Sources, Sync | none yet | Settings > Import (U4.1) |
| `/compare` | Compare models | none yet | Settings > AI > Compare models (U4.1) |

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
| Header at 390 px | Title, the classic link, version and theme share one row; the title truncates | U4 moves the theme to Settings |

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
