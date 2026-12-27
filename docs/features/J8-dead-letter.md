# J8: dead-letter you can see and act on

**Status:** in review, PR #24. **Plane:** COD-728. **Branch:** `feat/dead-letter-ui`.

## Problem (measured 2026-12-27)

| Fact | Where |
|---|---|
| A failed reel is stored as a bare id in `failed_ids`, one list per source, with **no reason** | `sources.py:461-470`, `output/sources_state.json` |
| `CLAUDE.md` and `PLAN-2026-08.md` say failures land "with a reason". They do not | `CLAUDE.md:87`, `PLAN-2026-08.md:166` |
| No endpoint lists the ids; the Sync tab shows only "N dead-lettered" | `api/routes/sync.py:83`, `SyncPage.tsx:145,227` |
| The only retry is `sync --retry-failed`, all sources at once, from the CLI | `cli/sources.py:52-53`, `sources.py:450` |
| The reason exists at failure time and is thrown away: `ingest_urls` fills `failures[id] = (url, error)` | `ingest/ytdlp.py`, `pipeline.py:93-96` |

## Behaviour

1. Every dead id keeps its **reason**, its **URL** and **when** it failed.
2. The Sync tab lists dead reels: source, id, reason (first line), when, and two actions.
3. **Retry** re-attempts that one reel now, through the same caption-only URL path as
   quick-add. On success it leaves the dead-letter; on failure the reason is updated.
4. **Dismiss** removes it from the dead-letter and records it as dismissed, so a later
   sync does not retry it and does not count it again.
5. `sync --retry-failed` keeps working and skips dismissed ids.

## Design

| Decision | Choice | Why |
|---|---|---|
| Where reasons live | New key `failed: {id: {reason, url, at}}` per source in `sources_state.json`, next to `failed_ids` | One file already owns per-source state; `failed_ids` stays for old readers |
| Old state without reasons | Read as `reason: "unknown (before 2027-01)"` | No migration step; no data lost |
| Reason text | First 300 characters of the exception text | yt-dlp errors are long; the first line is the decisive one |
| Dismissed ids | `dismissed: [id]` per source; counted as seen in dedup | Dedup already treats dead ids as seen (`sources.py:352`) |
| Retry | Reuse the caption-only URL runner; one id per call | Never parallel Instagram calls (`CLAUDE.md` conventions) |

## Files

| Change | File |
|---|---|
| Keep the reason when a download fails | `sources.py` (`poll_source`, text-source path) |
| List, retry, dismiss | `api/routes/sync.py`: `GET /api/dead-letter`, `POST /api/dead-letter/{id}/retry`, `POST /api/dead-letter/{id}/dismiss` |
| The list and its actions | `web/src/views/SyncPage.tsx`, `web/src/lib/api.ts` |
| The false claim | `CLAUDE.md:87` |

## Verification

- A test fails a download with a known error and finds that reason in the state file.
- A test loads old state (ids only) and gets the "unknown" reason, no crash.
- A test dismisses an id and checks the next poll does not count or retry it.
- Live: the Sync tab lists the real dead ids from `output/sources_state.json`.

## Out of scope

Reels whose **vision** failed: they are downloaded, so they are not in the dead-letter.
`extract-cmd --missing-vision` stays the repair path for those.
