# PRD — Reels Research Platform

**One line:** turn your private Instagram saved collections (and public accounts)
into a local, searchable, categorized knowledge base — captions, transcripts,
AI summaries, tags, key facts with provenance — that you own.

**Status (2026-12-27):** in daily use, 755 reels. This doc owns product scope and
priorities; the current build plan is [PLAN-2027-01.md](PLAN-2027-01.md).

---

## 1. Problem

People save hundreds of reels (jobs, PhD, AI, tutorials, ideas) they never revisit.
Instagram gives no search, no text, no structure, no export — the knowledge is
trapped in a scroll feed. Existing scrapers dump media; none extract *meaning*.

## 2. Users

| Persona | Need |
|---------|------|
| **Primary — the archivist (you)** | one place to search + categorize everything saved, locally, privately |
| Researcher | pull a topic (e.g. "PhD interview tips") across collections with citations |
| Job-seeker | filter jobs/topic-jobs reels, export to a sheet, track to-apply |

## 3. Goals / non-goals

**Goals:** local-first & private · text from every reel (caption + transcript + AI
vision) · category + tag + account organization · search + Q&A · export · cheap/fast
extraction · usable dashboard.

**Non-goals:** cloud SaaS, multi-tenant, reposting/publishing, growth/analytics for
*your* account, anything that violates IG ToS at scale.

## 4. Principles

1. **Private by default** — data never leaves the machine except the one documented
   egress (AI vision → Claude). `vision:false` = fully air-gapped. See `PRIVACY.md`.
2. **Local-first** — runs offline; `serve` binds 127.0.0.1.
3. **Incremental & idempotent** — every sync pulls only new reels, no duplicates.
4. **Degrade gracefully** — a missing extra disables one feature, never the core.
5. **A login is optional** (owner rule, 2026-12-27). Every way of adding reels that
   needs an Instagram session has a path that needs none: public URLs, and the user's
   own data export (`import-export`). A session only adds reach (private accounts,
   automatic sync); it is never required.
6. **The library is backed up** (from J6). It cannot be re-made: Instagram removes
   reels, and the vision spend so far is about $208.

## 5. Features

### Shipped ✅
| Area | Feature |
|------|---------|
| Ingest | saved-collection fetch (session cookies) · incremental `sync` · dedup by shortcode · dead-letter for non-video |
| Sources | `sources.json` registry · **Sources tab** (add/enable/disable URLs) · profile + urls + collection types |
| Extract | caption · transcript (whisper CPU, no torch) · **AI vision** (genre/summary/facts) · **tags** · **token metering** |
| Organize | category grouping · **tags** (clickable) · **account/author filter** · **sort** (likes/comments/tokens/duration/title) |
| Views | Reels (cards, grouped) · **Table (Excel-style, sortable) + CSV export** · Knowledge (topics) · Research (RAG chat) |
| Cost/speed | claude-only fast mode · frame cache · configurable `max_frames` · API-backend parallel path |
| Ops | two-track envs (venv/conda) · gated extras · privacy hardening · git-history scrub |
| Since 2026-08 | local GPU vision (`reels-vision`, $0) · Compare tab and per-reel model diff · discovery · saved views and status flags · xlsx/md export · scheduled sync and discovery (`setup-windows.ps1 -Schedule`) · `/api/health` · session and GPU guards that stop a run (exit 4, exit 3) |
| Open PRs | #21 sync logs in with its own instaloader session · #22 import saved reels from Instagram's data export, no login |

### Roadmap (from [PLAN-2027-01.md](PLAN-2027-01.md), owner pick 2026-12-27)

| Order | Feature | Why |
|---|---|---|
| 1 | **J8 dead-letter you can act on** | Failed reels keep no reason today and the UI shows only a count |
| 2 | **J6 backup with retention** | 6.7 GB of library, no backup at all |
| 3 | **E2 hybrid search** | Exact names fail pure dense search |
| 4 | **M8, M10, M11, M12** | Manual tags, cost per model, quality badge, re-run and promote |
| Later | F5 local RAG chat, G8 GPU transcripts, near-duplicate detection | Blocked on VRAM or a fragile install; see the plan, section 5 |

The old roadmap (2026-07) is shipped except near-duplicate detection.

## 6. Architecture (one glance)

`ingest → extract (caption/transcript/vision) → structure → render (docs) + index
(embeddings) → API (FastAPI) → UI (React)`. Flat `data/` pool keyed by reel
shortcode; per-source membership manifests; state watermark in `sources_state.json`.
Full detail in `ARCHITECTURE.md`.

## 7. Metrics (how we know it's working)

- Coverage: % reels with summary / genre / tags / transcript.
- Freshness: reels added per sync; time since last sync per source.
- Cost: tokens + $ per reel / per collection / per run.
- Usefulness: searches run, RAG questions answered, CSV exports.

## 8. Risks

| Risk | Mitigation |
|------|-----------|
| IG rate-limits / blocks (esp. profiles) | incremental + backoff + dead-letter; prefer own saved lists; feed URLs |
| ToS (scraping others' profiles) | opt-in, disabled by default, documented |
| Vision cost/latency (claude-cli) | claude-only mode, frame cap, API-parallel path, haiku option |
| Privacy leak to git | gitignore + example templates + history scrub + pre-push check |

## 9. Milestones

- **M0 (done)** — ingest→extract→docs→search→API→UI, 11 collections, tags+tokens.
- **M1** — full-archive backfill + cost dashboard + account facet + scheduled sync.
- **M2** — saved views + status flags + richer export.
- **M3**: local-LLM vision (fully air-gapped) + dedup. Local vision shipped 2026-08; dedup open.
- **M4 (2027-01)**: reliability and the second pass: J8, J6, E2, Epic M leftovers.

## See also

- [PLAN-2027-01.md](PLAN-2027-01.md): the current build plan
- [features/README.md](features/README.md): one spec per feature
- [PLAN-2026-08.md](PLAN-2026-08.md): the previous plan, kept for its reasoning
- [ARCHITECTURE.md](ARCHITECTURE.md) — how it was built
- [../README.md](../README.md) — what it does today
