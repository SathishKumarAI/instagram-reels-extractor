# views

One file per page; the new design's areas are folders. The 13 pages of the earlier design
are archived in `archive/` (owner decision 2026-12-28): each old address redirects to its new
place, and the page opens at `/archive/<name>` from Settings > Archived pages.

| Change | File |
|---|---|
| The route table and which areas load on first visit | `../App.tsx` |
| New Home at `/` | `home/HomeView.tsx` |
| New Library, its views and filters | `library/` (table in its README) |
| Research: Ask, Compare, Build, Knowledge | `research/` (table in its README) |
| Discover: For you, Try it list, From Instagram | `discover/` |
| Settings tabs: Import, AI, Rules, Storage, Privacy, Usage, Appearance; one reel's usage | `settings/` (table in its README) |
| `/settings` itself: the tab row and the Archived pages list; the not-found page | `SettingsPage.tsx` |
| Archived Overview, Reels (with `ReelDrawer.tsx`), Reader, Tags, Table, Board, Search | `archive/HomePage.tsx`, `ReelsPage.tsx`, `ReaderPage.tsx`, `TagsPage.tsx`, `TablePage.tsx`, `KanbanPage.tsx`, `SearchPage.tsx` |
| Archived Ask, Knowledge, Discover (Discover is also From Instagram) | `archive/ResearchChat.tsx`, `KnowledgePage.tsx`, `DiscoverPage.tsx` |
| Archived Sources, Sync, Compare (also shown inside Settings > Import and AI) | `archive/SourcesPage.tsx`, `SyncPage.tsx`, `ComparePage.tsx` |
| Which old address goes where; the Archived pages list | `../components/shell/nav.ts` ARCHIVED, `redirectFor` |
| The dev-only parts gallery `/dev/parts` | `DevParts.tsx` |

An archived page that a new place reuses takes a prop for it (`SourcesPage` `backend`,
`SyncPage` `model`, `ComparePage` `embedded`); without the prop it renders as before.
