# views/archive

The 13 pages of the earlier design, archived on 2026-12-28 (owner decision). Each old
address redirects to its new place; the page itself opens at `/archive/<name>` from
Settings > Archived pages. The list, the new places and the redirect are in
`../../components/shell/nav.ts` (ARCHIVED, `redirectFor`); the routes are in `../../App.tsx`.

| Change | File |
|---|---|
| Overview (`/archive/home`) | `HomePage.tsx` |
| Reels with the old drawer (`/archive/reels`) | `ReelsPage.tsx`, `ReelDrawer.tsx` |
| Reader; its `Paper` is also the Library's Reader view | `ReaderPage.tsx` |
| Tags; also the Library's Manage tags panel | `TagsPage.tsx` |
| Table, Board, Search | `TablePage.tsx`, `KanbanPage.tsx`, `SearchPage.tsx` |
| Ask, Knowledge | `ResearchChat.tsx`, `KnowledgePage.tsx` |
| Discover; also Discover > From Instagram | `DiscoverPage.tsx` |
| Sources, Sync; also Settings > Import | `SourcesPage.tsx`, `SyncPage.tsx` |
| Compare; also Settings > AI > Compare models | `ComparePage.tsx` |

Rules:

- A page that a new place shows takes a prop for it (`SourcesPage` `backend`, `SyncPage`
  `model`, `ComparePage` `embedded`); without the prop it renders as before. A fix here
  fixes both places.
- Links inside these pages still name the old addresses (`/reels?focus=`); the redirect
  sends them to the new place, with `focus` and `r` renamed to `reel`.
