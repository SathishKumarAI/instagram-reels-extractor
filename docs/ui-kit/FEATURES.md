# Feature checklist

Prompt U0 completes this from the real code, and U5 proves it. Step numbers below belong to the full kit; ignore them here. No current feature may disappear without the owner's written yes.

Status: PLANNED, BUILT (with test name), CHANGED (owner agreed) or REMOVED (owner agreed).

> **In this repo, 2026-12-28.** Copied from the UI kit 0.1 (the ui kit's version; the build kit's
> copy differs only in step names, B5 and P0 for U0 and U5). The column **Here** was added by
> reading `web/src` and `src/reels_scrap/api/` on 2026-12-28: **present** (the app does it),
> **different** (the app does part of it, or does it another way; the note says how) or
> **missing**. The file named is the one that owns it; views are in `web/src/views/`,
> components in `web/src/components/`. Section 4 lists what the app has that the kit missed.
> The kit's Status column is left as the kit wrote it.

## 1. Features the app has today

Known only from the menu and Overview page. U0 must add everything inside each page, such as buttons, filters, shortcuts and exports.

| Today | New place | Step | Status | Here |
|---|---|---|---|---|
| Overview: total reels, starred, categories, tags, top tag | Home > Your library | E2 | PLANNED | present: 5 stat tiles, `HomePage.tsx` with `ui/stat-tile.tsx` |
| Overview: vision tokens, total cost, cost by category | Settings > Usage | M1, M2 | PLANNED | present: `HomePage.tsx`, data from `GET /api/stats` (`api/routes/exports.py`); since U4.2 also Settings > Usage, `views/settings/UsageTab.tsx` |
| Overview: category list that opens reels | Home > Collections and Library filter | E2 | PLANNED | different: each row opens `/reels` without the category filter (bug, filed as COD-745), `HomePage.tsx` |
| Overview: recently added | Home | E2 | PLANNED | present: last 8, `HomePage.tsx` |
| Surprise me | Home button and Discover | E2, E6 | PLANNED | different: random reel from the whole list, no "avoid the last 20", `HomePage.tsx` |
| Search | Home and Library, plus Ctrl/Cmd+K | R3, E3 | PLANNED | different: own page `/search`, no Ctrl/Cmd+K, `SearchPage.tsx` |
| Reels | Library > Grid | E3 | PLANNED | present: `ReelsPage.tsx` |
| Reader | Library > Reader | E3 | PLANNED | present: `ReaderPage.tsx` |
| Table | Library > Table | E3 | PLANNED | present: `TablePage.tsx` |
| Board | Library > Board | E3 | PLANNED | present: `KanbanPage.tsx` |
| Tags | Library > Tags filter and tag manager | E3 | PLANNED | present: own page with rename, merge and delete, `TagsPage.tsx` |
| Starred reels | Library filter and item panel | E3 | PLANNED | different: Status filter and card button; not in the reel drawer, `ReelsPage.tsx` |
| Knowledge | Research > Knowledge | R6 | PLANNED | present: `KnowledgePage.tsx` |
| Discover | Discover | E6 | PLANNED | present: `DiscoverPage.tsx` |
| Sources | Settings > Import | E7 | PLANNED | present: `SourcesPage.tsx`; since U4.1 also in Settings > Import, `views/settings/ImportTab.tsx` |
| Sync | Settings > Import, private edition only, off by default | E7 | PLANNED | present: own page, and a Sync now card on Sources too, `SyncPage.tsx`, `SourcesPage.tsx` |
| Compare, which compares AI models | Settings > AI > Compare models. Research > Compare is a new, different feature | R6 | PLANNED | present: `ComparePage.tsx`; since U4.1 also in Settings > AI, `views/settings/AiTab.tsx` |
| Research | Research > Ask | R5 | PLANNED | present: nav label is "Ask", `ResearchChat.tsx` |
| Themes: Catppuccin dark and light, Databricks dark and light, System | Settings > Appearance, with the new light and dark as defaults | E1, E4 | PLANNED | present: 7 radio cards in Settings > Appearance since U4.1 (the header select is gone), `views/settings/AppearanceTab.tsx`, `lib/theme.ts` |
| Old page addresses | Redirects | E2 | PLANNED | present since U5: each of the 13 old addresses redirects to its new place (query kept, `focus` and `r` become `reel`); the pages are archived at `/archive/<name>`, listed in Settings > Archived pages, `components/shell/nav.ts` ARCHIVED, `App.tsx`. The classic page files named below are now in `views/archive/` |

## 1b. Found in the code on December 27

The first plan was made before the code was read. These exist today and must stay. Items marked "no picture" need a small design in the same style, approved by the owner.

| Today | New place | Step | Status | Here |
|---|---|---|---|---|
| Reel window: every item in `REEL_WINDOW.md` | New reel window | E3 | PLANNED | present: today's drawer, a modal since U3, `ReelDrawer.tsx` |
| Reels: filters for account, saved collection, your own tags, AI model and date posted | Library filters (no picture) | E3 | PLANNED | present: 8 selects, `ReelsPage.tsx` |
| Reels: Unread, Starred, Archived | Library > Status filter and reel window | E3 | PLANNED | present: Status select; opening a card marks it read, `ReelsPage.tsx` |
| Reels: sort by likes, comments, tokens, length, title, date | Library > Sort | E3 | PLANNED | present: also newest and oldest, `ReelsPage.tsx` |
| Reels: saved views | Saved searches | E3 | PLANNED | different: save and apply only; `api.deleteView` exists but no control calls it, `ReelsPage.tsx` |
| Reels: export CSV, XLSX and MD | Library > Export; keep XLSX | E3 | PLANNED | present: exports the filtered list, `ReelsPage.tsx`, `api/routes/exports.py` |
| Reels: keys /, J, K, arrows, S, Esc | Same keys in Library | E3 | PLANNED | present: Up and Down arrows only, `ReelsPage.tsx` |
| Reel cards: likes, comments, quality, model, tokens, collections, your tags | Card details setting (no picture) | E3 | PLANNED | present: `ReelsPage.tsx`, `QualityBadge.tsx`, `ModelBadge.tsx`, `TagChip.tsx` |
| Table: minimum likes, copy list, and columns for likes, comments, length, model and tokens | Table > Choose columns and filters (no picture) | E3 | PLANNED | present: also CSV and MD for the selected rows (no XLSX), `TablePage.tsx` |
| Board: To read, Starred, Archived | Board grouped by status, with category as a second choice (no picture) | E3 | PLANNED | present: buttons, no dragging, `KanbanPage.tsx` |
| Reader: abstract, details, links, model diff | Reader and reel window (no picture for links or model diff) | E3 | PLANNED | present: also Re-run on the other model and Promote, `ReaderPage.tsx`, `VariantActions.tsx` |
| Compare: compares AI models on the same reels, with batch run and scoreboard | Must stay as its own page: Settings > AI > Compare models (no picture) | R6 | PLANNED | present: batch with Stop, scoreboard with empty and cost columns, `ComparePage.tsx` |
| Discover: Save, No, Later | Keep these choices in Discover (no picture) | E6 | PLANNED | present: also request budget and the stop reason, `DiscoverPage.tsx` |
| Overview: cost per model | Settings > Usage (no picture) | M2 | PLANNED | present: `HomePage.tsx`; since U4.2 also `views/settings/UsageTab.tsx` |
| Sources: list of saved-collection addresses, reload, sync one source, model for this run, quick add, import without login | Settings > Import (partly drawn) | E7 | PLANNED | present: also Enabled or Disabled per source, `SourcesPage.tsx`, `ModelSelect.tsx` |
| Sync: live log, results by source with seen, new, ingested and dead | Settings > Import > Sync details (no picture) | E7 | PLANNED | present: also the stage list and the dead-letter list, `SyncPage.tsx` |
| What's new message | Settings and menu (no picture) | E4 | PLANNED | present: version chip in the header opens it, `WhatsNew.tsx`, `GET /api/version` |

## 2. Extra features

| New | Step | Status | Here |
|---|---|---|---|
| Ask with cited answers that open the exact moment | R4, R5 | PLANNED | different: answers list their sources; a source opens the reel, not a moment, `ResearchChat.tsx` |
| Compare table with a source for each cell | R6 | PLANNED | missing |
| Build guides, checklists and briefs | R6 | PLANNED | missing |
| Related reels and disagreements | R4, R7 | PLANNED | different: "More like this" in the drawer (`GET /api/reels/{id}/similar`); no disagreements, `ReelDrawer.tsx` |
| Collections: create, edit, reorder, delete | E3 | PLANNED | missing: collections are Instagram's saved collections, read only |
| Personal notes, bulk actions, undo and trash | E3 | PLANNED | different: notes save in the drawer; Table selection gives Copy list, CSV and MD; no undo, no trash, `ReelDrawer.tsx`, `TablePage.tsx` |
| Saved searches | E3 | PLANNED | different: saved views of the Reels filters, `ReelsPage.tsx` |
| Duplicate and dead-link finder | E7 | PLANNED | missing: the dead-letter list is reels a sync could not download, not a link check |
| Paste link, Instagram export and phone share | E7, F2 | PLANNED | different: Quick-add one reel and Import saved reels are present; no phone share, `SourcesPage.tsx` |
| Local GPU, model choice and local-only mode | G1 to G3 | PLANNED | different: model choice per run and local vision are present; local-only is a config choice, not a switch, `ModelSelect.tsx`, `config-local.yaml` |
| Hide thumbnails, app lock, full export, full delete | E4 | PLANNED | missing |
| Phone layout and keyboard use | E1 to E4 | PLANNED | different: shell works from 390 px with a menu drawer (U2), not a bottom bar; keys on Reels only, `shell/` |
| One-command install, backup and restore | C1, C2 | PLANNED | different: `backup` CLI with snapshots and `--verify`, no UI; restore is manual (`docs/BACKUP.md`) |
| Progress, retry and AI spending limits | D3, D4 | PLANNED | different: sync stages and log, dead-letter Retry; no spending limit |
| Dashboard: cost, tokens, limit and forecast | M1, M2 | PLANNED | different: cost and tokens on Overview; no limit, no forecast |
| Live graphics card load, memory, temperature and power | M1, M2 | PLANNED | missing in the UI: the backend checks the GPU before a run (`modelreg.gpu_blockers()`) |
| Each reel: all text created, tokens, time and cost by step | M3 | PLANNED | different: tokens and model per reel; no time or cost by step |
| Correct transcripts; run again and compare models | M3 | PLANNED | different: run again and compare are present; transcripts cannot be edited, `VariantActions.tsx`, `ComparePage.tsx` |
| Work hours and pause, storage view | M4 | PLANNED | missing |
| Things mentioned, Try it list, smart rules | M4 | PLANNED | missing |
| Read-only access from an AI assistant | R7 | PLANNED | missing |
| Accounts, separation, billing and AWS | F1 to F3, W1 to W5 | PLANNED | out of scope for this repo: it is local only, the API binds `127.0.0.1` |
| Customer's own GPU with the web app | W4 | PLANNED | out of scope for this repo |

## 3. Later, only if people ask

Weekly digest, quizzes, shared team libraries, TikTok and YouTube, browser extension, knowledge graph.

## 4. In the app, not in the kit's list (added 2026-12-28)

These must also stay. None has a picture in the kit.

| Feature | Owner file |
|---|---|
| Dead-letter list with a reason per reel, Retry (one Instagram request) and Dismiss | `components/DeadLetterList.tsx`, `api/routes/sync.py` |
| Import saved reels from Instagram's data export, no login | `SourcesPage.tsx` `ImportExport`, `POST /api/import-export` |
| Backup: hard-linked snapshots with retention, `--list`, `--verify` (CLI only) | `src/reels_scrap/cli/backup.py`, `docs/BACKUP.md` |
| Hybrid search, BM25 plus dense, with match kind, time and score on each hit | `SearchPage.tsx`, `api/routes/qa.py` |
| Hand tags on a reel (trimmed, lowercased, 40 characters, 20 per reel) | `components/HandTags.tsx`, `userstate.py` `clean_tags` |
| Tag manager: rename, merge or delete across every reel, with a confirm dialog | `TagsPage.tsx`, `ui/text-dialog.tsx` |
| Quality badge (thin, ok, rich) with its reason | `components/QualityBadge.tsx`, `api/deps.py` `quality` |
| Promote a variant to be the record; the old one is kept as a variant | `components/VariantActions.tsx`, `api/routes/compare.py`, `promote.py` |
| Re-run one reel on the other model (409 when the GPU is busy) | `components/VariantActions.tsx` |
| Local and cloud diff of one reel in the Reader | `ReaderPage.tsx` `ModelDiff` |
| What's new: header version chip, draws this version's `CHANGELOG.md` section | `components/WhatsNew.tsx`, `changelog.py` |
| Copy all as Markdown, PDF link, transcript language and "translated" mark | `ReelDrawer.tsx` |
| Collection chips in one colour per collection; a click filters Reels | `components/TagChip.tsx` |
| Enable or disable a source | `SourcesPage.tsx`, `POST /api/sources/{name}/toggle` |
| Sync stops before an Instagram request on a dead session (exit 4) or a busy GPU (exit 3) | `src/reels_scrap/cli/`, `CLAUDE.md` |
| Health checks: disk, index, cookies, local vision (API only, no UI) | `api/routes/health.py` |
| Last run's per-reel stage report (API only, no UI) | `GET /api/report`, `api/routes/sync.py` |
| Rebuild the knowledge page (API only, no UI) | `POST /api/knowledge/rebuild`, `api/routes/qa.py` |
| Responsive shell: 4 nav groups, icon rail at 1024 px, menu drawer under 768 px, Back button | `components/shell/` |

## Tally, 2026-12-28

| Here | Rows |
|---|---|
| present | 31 |
| different | 17 |
| missing | 10 |
| out of scope | 2 |
| added (section 4) | 19 |
