# views

One file per page. The pages of the earlier design (the classic pages) stay at their old
addresses for good (owner decision 2026-12-28); the new design's areas are folders.

| Change | File |
|---|---|
| The route table and which areas load on first visit | `../App.tsx` |
| New Home at `/` | `home/HomeView.tsx` |
| New Library, its views and filters | `library/` (table in its README) |
| Research: Ask, Compare, Build, Knowledge | `research/` (table in its README) |
| Discover: For you, Try it list, From Instagram | `discover/` |
| Settings tabs: Import, AI, Rules, Storage, Privacy, Usage, Appearance; one reel's usage | `settings/` (table in its README) |
| `/settings` itself: the tab row and the Classic pages list; the not-found page | `SettingsPage.tsx` |
| Classic Overview, Reels (with `ReelDrawer.tsx`), Reader, Tags, Table, Board, Search | `HomePage.tsx`, `ReelsPage.tsx`, `ReaderPage.tsx`, `TagsPage.tsx`, `TablePage.tsx`, `KanbanPage.tsx`, `SearchPage.tsx` |
| Classic Ask, Knowledge, Discover | `ResearchChat.tsx`, `KnowledgePage.tsx`, `DiscoverPage.tsx` |
| Classic Sources, Sync, Compare (also shown inside Settings > Import and AI) | `SourcesPage.tsx`, `SyncPage.tsx`, `ComparePage.tsx` |
| The dev-only parts gallery `/dev/parts` | `DevParts.tsx` |

A classic page that a new place reuses takes a prop for it (`SourcesPage` `backend`,
`SyncPage` `model`, `ComparePage` `embedded`); without the prop it renders as before.
