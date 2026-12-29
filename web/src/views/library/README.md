# views/library

The new Library at `/library`: one filter bar, four views, the reel window. The old
Reels, Table, Board, Reader, Tags and Search pages are archived under `views/archive/` (owner, 2026-12-28): the old address redirects here, and the page opens at `/archive/<name>` from Settings > Archived pages.

| Change | File |
|---|---|
| A filter, a sort, the address keys, what a saved search stores | `filters.ts` |
| Which address keys exist (`view`, `reel`, `in`, `group`, `manage`) and history | `useLibraryFilters.ts` |
| Loading the list, star, archive and read writes that undo on failure | `useReels.ts` |
| The top actions, the filter bar options, Export, Sort, Group, Card details, `/` | `LibraryPage.tsx` |
| A grid card, Simple or Full details, grouping by category | `GridView.tsx` |
| Saved search chips, Save search, Delete | `SavedSearches.tsx` |
| The table: columns, heading sort, bulk bar, virtual rows | `TableView.tsx` |
| Which Board column a reel is in, what a move writes | `board.ts` |
| The board: columns by status or category, drag and Move to | `BoardView.tsx` |
| The reading view: index, Previous, Next, text size (the paper is `../archive/ReaderPage.tsx` Paper) | `ReaderView.tsx` |

Shared parts: the filter bar and the text search hits are in `components/library/`, the reel
window in `components/reel/`. A new filter touches `filters.ts` (field and test) and
`LibraryPage.tsx` (its control).
