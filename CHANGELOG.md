# Changelog

One entry per tagged version. The reasoning behind each change is in its PR and
commit body; the measurements are in `docs/research/` and `docs/BACKUP.md`.

The header's "What's new" draws the section for the running version, so a version
bump needs its section here; `tests/test_changelog.py` fails without one.

## Unreleased

| Change | Where |
|---|---|
| The header shows the running version; its "What's new" dialog draws this file's section for that version | `GET /api/version`, `changelog.py`, `components/WhatsNew.tsx` |
| FastAPI reported version 1.0; it now reports the package version | `api/app.py` |
| All text is 12 px or larger and reaches WCAG AA in all 4 themes: `text-muted` replaces `text-overlay0`, hues as text read a per-theme ink, buttons fill with `accent` | `web/src/index.css`, `web/tailwind.config.js`, `web/scripts/measure-ui.js` |
| Responsive shell from 390 px: nav in 4 groups (Library, Research, Ingest, Lab; Overview from the logo), icon rail at 1024 px and below, a menu drawer below 768 px, one header bar with Back, title, version and theme; `main` is the only scroll container, so no page scrolls sideways or scrolls the document | `web/src/components/shell/`, `web/src/App.tsx` |
| One modal dialog for the reel drawer, the nav drawer and What's new: Tab stays inside, Escape closes from any field, focus returns to the opener. Every control has a name (1,511 were unnamed on /table) | `web/src/components/ui/dialog.tsx`, `web/src/views/` |
| `claude-haiku-5-5` is the one Claude model for new work: the default, every config, and `--model` on each `claude -p` call (it ran the session default before). Stored records are not re-run; their cost estimates keep their old rate | `config.py`, `llm.py`, `extract/vision.py`, `api/routes/exports.py`, `config*.yaml` |
| Pages are built from 4 primitives: a page header (subtitle and actions; the title is only in the shell bar, now the page's one h1), one select style (6 were in use), one empty, loading and error line, and a stat tile | `web/src/components/ui/`, `web/src/views/` |
| `config-claude.yaml`, `config-deep.yaml` and `config-fast.yaml` moved to `configs/archive/` (owner, 2026-12-28); `config.yaml` and `config-local.yaml` are the only active configs. Scripts and tests that named an archived file now use `config.yaml` | `configs/archive/README.md`, `scripts/`, `tests/test_profiles.py` |

## v0.1.0 (2026-12-28)

The first tagged version: 66 commits since 2026-06-16, 20 of them squash-merged PRs.
**192 tests pass** on this tag; CI (pytest, ruff, tsc, vitest, secret scan) is green.

### What the tool does at this version

| Area | State |
|---|---|
| Library | 755 reels, 7 categories; vision spend about $208 (719 Claude, 31 local at $0) |
| Ingest | Incremental `sync` of saved collections; dead session stops the run (exit 4), busy GPU stops it (exit 3) |
| Extraction | Claude vision or local GPU vision (`reels-vision`, qwen2.5vl 7B); caption, transcript, OCR stages |
| Search | Hybrid BM25 + dense by default: exact-name recall@8 0.330 to 0.995 |
| UI | Overview, Search, Reels, Reader, Table, Board, Tags, Knowledge, Discover, Sources, Sync, Compare, Research |

### Added in the last cycle (PRs #20 to #27)

| PR | Change |
|---|---|
| #21 | `auth.instaloader_session`: sync can log in with its own session instead of a browser cookie export |
| #22 | `import-export`: saved reels from Instagram's data export, **no login**; URL ingest stops on the first HTTP 429 |
| #23 | `docs/PLAN-2027-01.md`, feature specs in `docs/features/`, PRD refresh, session logs in `docs/sessions/` |
| #24 | Dead-letter keeps reason, URL and date; Sync tab lists it with Retry and Dismiss |
| #25 | `backup`: hard-linked snapshots with retention; 7.23 GB first run 98.8 s, nightly 6.5 s |
| #26 | Hybrid search, measured in `docs/research/SEARCH-HYBRID-2027-01.md` |
| #27 | Hand tags, cost per model, quality badge (thin, ok, rich), re-run a reel on the other model and promote it |
| #20 | README approach section and two read-only audits (`docs/reports/`) |

### Fixed in the last cycle

| Fix | PR |
|---|---|
| The Sync tab hardcoded `chrome` cookies, which Windows cannot read | #21 |
| `mkstemp`'s open handle made temp-file cleanup fail on Windows; quick-add left `tmp*.txt` in `data/` | #22, #24 |
| Failed reels never kept a reason, although the docs said they did | #24 |
| Backup verify could only check sizes after the first snapshot was pruned | #25 |
| The CI file-name secret scan flagged `docs/sessions/*.md` | #23 |

### Known gaps at this version

| Gap | Where |
|---|---|
| Sync is blocked until a new Instagram session exists | `STATUS.md` |
| PR #15 (OCR reading order) is **not** in v0.1.0: its A/B was never run | PR #15 |
| Batch compare has no GPU guard | COD-735 |
| Promote does not refresh markdown, PDF or the search index | PR #27 |
| Backup default is on the same disk as the repo | `docs/BACKUP.md` |
