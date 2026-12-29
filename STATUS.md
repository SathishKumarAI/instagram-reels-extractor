# instagram-reels-extractor — STATUS

Update this when you STOP working, not when you start.

- **Last touched:** 2026-12-28 (on the **Windows** box, not the Rocky Linux one)
- **Start here:** [docs/sessions/2026-12-28-plan-2027-02.md](docs/sessions/2026-12-28-plan-2027-02.md).
  UI kit U1 to U5 merged (#52 to #55, #57); old config modes archived (#56); 253 tests.
  U5: main chunk 586.09 kB to 177.79 kB; the 13 old pages are archived under `/archive/<name>`,
  old addresses redirect, Settings > Archived pages is the back door (owner, 2026-12-28).
  Next: the 14 px floor (1,700 elements under 14 px, all in archived parts), then U6 to U9.
- **PR #15 merged 2026-12-28:** `ocr.order_detections` puts each frame's OCR lines in
  reading order. Not measured: easyocr cannot import on this box. `extract.ocr` stays `false`.
- **Trap:** Vite reads `vite.config.js` before `vite.config.ts`. When the `.ts` changes, commit
  the new `.js` too. A stale `.js` sent sample-mode `/api` calls to port 8000 (found in U5).
- **v0.1.0 tagged 2026-12-28** on `main` after PRs #20 to #27 (192 tests). PR #15
  (OCR reading order) left out on purpose; see `CHANGELOG.md`.
- **2026-12-25: sync can now log in with its own instaloader session** (COD-725,
  branch `feat/instaloader-session`, PR open). `cookies.txt` was dead again (127 days
  old, probe `Exceeded 30 redirects.`, exit 4, zero source requests). New
  `auth.instaloader_session: <username>` wins over `cookies_file`; the probe, feed
  paging, `discover`, the Sync tab and yt-dlp all read cookies from that session, in
  memory. The Sync tab used to hardcode `chrome`; it now uses the config's auth like
  the CLI. **152 tests pass, ruff clean.** **Not verified live:** no session exists
  yet, and creating one needs your password.
- **The next action is yours:** in your own terminal (it prompts for a password), run
  `PYTHONUTF8=1 .venv-win/Scripts/python.exe -m reels_scrap.cli login <username>`,
  set `auth.instaloader_session: "<username>"` in `config-local.yaml`, then run
  `sync -c config-local.yaml`. Expect `auth ok (instaloader:<username>)` first.
  Instagram sometimes refuses an instaloader login with a checkpoint; approve it in
  the app and retry. Re-exporting `cookies.txt` still works as before.
- **2026-12-27: saved reels can come from Instagram's data export, with no login**
  (COD-727, branch `feat/export-importer`). `import-export <zip>` and an upload on
  the Sources page read the export's saved JSON and download through yt-dlp with
  auth forced off, caption only. URL ingest now stops on the first HTTP 429.
  **153 tests pass, ruff and `tsc -b` clean.** Verified live: CLI `--dry-run` on a
  synthetic export, API 400 on an HTML-only export, the card renders.
  **Not verified:** a real export (none on disk) and a real anonymous download.
  Next: request a Saved/JSON export and run `import-export --dry-run` on it.
- **Start here:** [docs/sessions/2026-12-27-plan-2027-01.md](docs/sessions/2026-12-27-plan-2027-01.md).
  The build plan is [docs/PLAN-2027-01.md](docs/PLAN-2027-01.md); next is J8 on
  `feat/dead-letter-ui` (COD-728). Open PRs: #21 (instaloader session), #22 (data
  export import), #23 (this plan). Sync is still blocked on a dead `cookies.txt`.
- **2026-12-28: J8 dead-letter (COD-728, branch `feat/dead-letter-ui`).** Failed reels
  now keep reason, URL and date (`deadletter.py`); the Sync tab lists them with Retry
  and Dismiss. Live: 11 dead ids across 7 sources, all "unknown" because they failed
  before reasons were kept. Retry was **not** pressed live: it costs an Instagram
  request and the session is dead. 153 tests pass.
- **2026-12-28: J6 backup (COD-729, branch `feat/backup`).** `backup -c config-local.yaml`
  snapshots to `~/vault/reels-backup`. First: 21,369 files, 7.23 GB, 98.8 s. Next: all
  linked, 6.5 s. `--verify` 14 s, 0 problems. **Same disk as the repo**: set
  `backup.dir` to another drive to survive a dead disk. Re-run
  `setup-windows.ps1 -Schedule` to register the 05:00 task (not done: it changes
  Task Scheduler).
- **2026-12-28: E2 hybrid search (COD-730, branch `feat/hybrid-search`).** BM25 over the
  full reel documents, fused with dense by RRF, is the default. Live index, 200 queries
  per set: exact names recall@8 0.330 (dense) to 0.995 (hybrid); plain titles 0.820 to
  0.910; about 43 ms per query either way. `scripts/eval_search.py` reproduces it.
- **2026-12-27, branch `feat/library-leftovers`:** M8 hand tags (COD-731). Stored as
  `annotations[id].tags` via `annotate`, never on `Reel.tags`. Drawer and reader can
  add and remove them (dashed outline chip); the Reels grid filters on one and saved
  views keep it as `hand_tag`. `ReelDrawer` moved out of `ReelsPage.tsx` (584 lines)
  into `views/ReelDrawer.tsx`.
- **Same branch:** M10 cost per model (COD-732). `/api/stats` gained `by_model`, one row
  per `tokens.model` (records without one group as `(no provenance)`), costed the same
  way as the totals: real `cost_usd`, else the `PRICES` estimate, local = $0. Overview
  lists the rows under the stat tiles.
- **Same branch:** M11 quality badge (COD-733). `api/deps.py:quality` scores a record as
  facts + non-empty structured keys (no summary is thin): <=7 thin, >=11 rich. Over the
  live 755 records: 106 thin (14.0%), 403 ok, 246 rich. Badge on cards and in the
  reader, counts in the tooltip. See `docs/research/QUALITY-BADGE-2027-01.md`.
- **Same branch:** M12 re-run and promote (COD-734). `POST /api/reels/{id}/promote
  {variant}` swaps `promote.py:PROMOTED_FIELDS` into the record and keeps the old
  record as a variant (`<backend>-previous` when the key is taken); promote then
  promote back is field for field equal (tested). `POST /compare` now applies the
  sync GPU guard per arm and answers **409** with the reason; before, it had none.
  Reader: "Re-run on <other model>" and "Use this version". Trap: a promote does not
  re-render the record's markdown/PDF or rebuild the search index; run
  `render-cmd` and `index` for that.
- **Both of today's branches are merged to `main` and deleted** — PR **#16** (docs,
  COD-176) and PR **#17** (the session guard, COD-177), squashed as `fa9833e` and
  `583f2ad`. On `main`: **146 tests pass**, `ruff check src tests` clean,
  `scrub-personal.py --check` clean, 0 broken relative links across 61 tracked
  markdown files.
- **The next action is yours, and nothing else is blocked on code:** re-export
  `cookies.txt`, then
  `PYTHONUTF8=1 .venv-win/Scripts/python.exe -m reels_scrap.cli sync -c config-local.yaml`.
  Expect `auth ok (cookies.txt)` as the first line; if it prints `auth: …` and exits
  **4**, the new export did not take.
- **The Instagram session is dead — sync cannot run until it is re-exported.**
  A local-vision sync on 2026-09-08 failed **20 of 20 sources** with
  `Exceeded 30 redirects.` and ingested nothing. `cookies.txt` was 19.6 days old and
  its `sessionid` row *claims* expiry 2027-08-04 — the invalidation is server-side, so
  the file's own timestamp is not evidence. Re-export `cookies.txt` (see
  `docs/INSTAGRAM-ACCESS.md`) and re-run; sync is incremental, nothing was lost.
  The GPU was free (1.7/16GB, 15%, no foreign model) and `reels-vision` was resident —
  this was purely auth.
- **Fixed 2026-09-08 (COD-177): the session probe now stops the run.**
  `auth_blockers()` in `ingest/collection.py` mirrors `local_gpu_blockers` — one
  probe, a list of reasons, `REELS_IGNORE_AUTH=1` to override. `sync` exits **4**
  before any source runs; the API's `_job` sets `_SYNC.error` and returns, so the
  Sync tab says it once instead of 20 times. **Verified live against the currently
  dead cookie: one `auth:` line, exit 4, zero source requests** (it was 20 identical
  errors and 20 requests this morning). Rate-limited counts as a blocker too — more
  requests are the last thing a 429 needs.
- **Docs pass done 2026-09-08** (COD-176, PR #16):
  README rewritten around `sync` (the old one documented `reels-scrap run` on a Linux
  venv and never mentioned sync, `sources.json`, the local-GPU path, the GPU guard or
  the `--missing-vision` repair pass); new `docs/INSTAGRAM-ACCESS.md` (four ways to
  hand it a session, blast radius of each, hardening, the expiry symptom); new
  `docs/README.md` index that marks which docs are historical and records how
  decisions get made here; `USAGE.md` corrected against `--help` and the real config
  defaults; `PRIVACY.md` gained the "ignoring your own files" procedure. Five
  superseded docs carry a banner, 22 gained a `See also` footer.
  **140 tests pass, 0 broken relative links across 95 markdown files,
  `scrub-personal.py --check` clean.** Pre-existing and untouched: ruff reports 2
  `RUF100` in `app.py` (a newer ruff no longer enables `BLE001`).
- **Where I stopped (previous session):** everything below is **merged to `main`** — PRs #8–#13, six
  squash merges, branches left on the remote (nothing deleted).
  **140 tests pass, ruff clean.** `tsc -b` not re-run: no frontend file changed all
  session.

  | PR | What |
  |---|---|
  | #8 | `extract/` split (`prompts` / `normalise` / `vision`) · `api/app.py` 939 → 59 lines, 7 route groups · caption prompt v1 |
  | #9 | prompt v2 (sponsorship 1/17 → 15/17) · frame cache keyed on the sampling spec · harness gains `--backend`/`--frame-width`/`--no-blind`/`by_kind` |
  | #10 | `cli.py` 644 → `cli/` package, 6 modules · `__main__.py` restores `python -m reels_scrap.cli` |
  | #11 | two project-scoped skills in `.claude/skills/` |
  | #12 | `tokens.model` records the model that **ran** (live: config said sonnet-4-6, CLI ran `claude-opus-5`) · prices refreshed, per-record, local = $0 |
  | #13 | OCR text reaches the prompt (15 lines) — the stage had written to nothing |

  Three files were over the 500-line ceiling this morning; none are now. The
  biggest is `cli/pipeline.py` at 205.
- **Two skills now load automatically in this repo** (`.claude/skills/`):
  `measuring-extraction-changes` (run the A/B harness, read `by_kind`, never trust
  an aggregate) and `splitting-oversized-modules` (split by concern, re-export old
  names, verify against a contract diff). **Not subagent-tested** — see their README.
- **Correction to the line below — the aggregate number was hashtag copying.**
  Splitting markers by kind (link / sponsorship / tag) on the same 7 reels:

  | arm | link | sponsorship | tag | facts |
  |---|---|---|---|---|
  | before any prompt change | 6/7 | **2/17** | 25/175 | 5.29 |
  | v1 prompt | 7/7 | **1/17** | 50/175 | 5.86 |
  | v2 prompt (shipped) | 7/7 | **15/17** | 63/175 | 6.14 |

  Links were nearly fine already; v1 made **sponsorship worse** by lumping `#ad` in
  with "copy every identifier into `structured.links`". v2 splits them —
  `links` = URLs/@handles only, hashtags to `tags`, sponsorship stated as a fact.
  The harness now reports `by_kind`, so no future change gets judged on the
  aggregate. Full write-up: `docs/research/CAPTION-ABLATION-2026-08-20.md`.
- **Measured and deliberately NOT changed:** `frame_max_width` 1440 loses to 720 on
  every metric; `minicpm-v45` ties `reels-vision` on link/sponsorship and adds ~0.9
  facts at the same speed — not enough to move the default the whole corpus used.
  (Both were only measurable after fixing the frame cache, which ignored
  `max_width` and would have answered "no effect" for the wrong reason.)
- **The caption reached the model all along; it was never told to mine it.**
  `scripts/ablate_caption.py` runs each reel twice on the same cached frames, once
  as stored and once with the caption blanked, and counts caption-only markers
  (`#tag`/`@handle`/URL present in the caption, absent from transcript and
  on-screen text). Blanking cost 4.5× the markers, so delivery was never the bug.
  Naming identifiers as evidence in `SCHEMA_INSTRUCTION` + `LOCAL_NUDGE`'s `links`
  field took recall **0.169 → 0.453** on the same 11 reels / 296 markers (blind arm
  0.034). 3 of 11 reels lost a marker they had. Also found: `max_tokens: 1500` in
  `config-local.yaml` truncated 1 reel in 12 mid-JSON and all 3 attempts failed —
  now 4000. Full method + ceilings: `docs/research/CAPTION-ABLATION-2026-08-20.md`.
- **Two live findings, neither fixed:**
  - `extract/ocr.py` writes `reel.ocr_text` and **nothing reads it** — not the
    prompt, not the index. 23 reels carry it. Wire it in or delete the stage.
  - `search._reel_document` indexes title/genre/summary/structured/transcript —
    **not** caption, `key_points` or `on_screen_text`. The identifiers just
    recovered land in `structured.links`, so they are indexed, but a rare exact
    token (`@handle`, a URL) is weak for dense retrieval anyway; lexical fallback
    is the real fix and does not exist.
- **Previously:** local sync green end to end and Epic M's M2/M3/M7 shipped.
  - **Sync (`config-local.yaml`, local GPU vision), 3m40s:** all **20 sources ok**
    — the saved-feed collection fix is holding — **1 new reel** (`DcLKTQduNqp`,
    a PhD-fellowship post) ingested and extracted locally: **6 facts / 5 tags /
    289-char summary / 4 structured fields**, in line with the bench's local arm.
    Index: 755 reels, 6 re-embedded, 749 reused (0.55s class, not the 4m rebuild).
  - **`extract-cmd --missing-vision`: 0 reels.** Last session's 4 leftovers are
    gone; nothing on disk is waiting for a summary.
  - GPU was free before the run (1.4/16GB, no foreign model) — `gpu_blockers()`
    let it start, and no reel hit the 240s timeout.
- **M2/M3/M7 done 2026-08-20** (Epic M's remaining P1/P2 UI slice):
  - **M2 — `GET /api/reels/{id}/variants/diff?a=&b=`**: diffs variants **already
    stored**, so it is read-only, $0 and instant. `POST /compare` re-runs models
    at ~30s and ~$0.34; 641 reels already carry both arms, so the reader wanted
    the difference, not another run. Reader gained a *Model diff* section: only-a /
    only-b claims side by side, shared claims folded away, and a picker when a reel
    has more than two arms (one live reel has three: `claude-cli`, `local`,
    `local-prev`). Verified live: `Cs1FGNcoynY` reads 5 Claude-only, 6 local-only,
    5.5s vs $0.27.
  - **M3 — model filter** on the Reels grid, persisted in saved views.
    `(no provenance)` is an explicit option; without it the handful of records with
    no `tokens.model` cannot be found at all.
  - **M7 — the shelf travels with the hit**: `SearchHit.collections` and
    `Citation.collections` filled from `reels_by_collection()`; chips render on
    search hits (click filters the grid) and on chat sources. Search hits became a
    `div` — a chip is a button and a button cannot nest inside one.
  - **132 tests pass**, ruff clean, `tsc -b` + `vite build` clean.
- **The GPU is shared with your other projects, and that is what broke the sync.**
  A local-vision run started onto a card already holding another repo's
  `gemma4:12b`; ollama put 3 of 29 layers on CPU (`ollama ps` says
  `17%/83% CPU/GPU`) and every reel died on the 240s read timeout — 40 minutes,
  5 reels, 3 dead-lettered, nothing learned. Two guards now:
  1. **Before the run** — `gpu_blockers()` (`modelreg.py`) refuses to start when a
     foreign model is resident, free VRAM is under the model's `vram_gb` + 2GB KV
     cache, or utilisation is ≥50%. `sync` exits 3 in under a second, before it
     spends an Instagram request. `REELS_IGNORE_GPU=1` overrides.
  2. **During the run** — a failed local call re-reads `ollama ps`; anything but
     `100% GPU` raises `GpuContended`, which `with_retry(fatal=…)` refuses to
     retry. One reel wasted instead of 9 attempts x 240s x every remaining reel.
  A start-of-run check cannot see a job that starts later — that is exactly what
  happened at 13:33 (`src.train --fold 0 --epochs 4` claimed the card mid-sync),
  and it is why the second guard exists.
- **`vision_concurrency` 3 → 1** in `config-local.yaml`: three in-flight requests
  at 32k ctx multiply the KV cache off a 16GB card.
- **A failed vision used to be invisible forever.** The reel is downloaded, so it
  is no longer "new" and `sync` never revisits it; `--retry-failed` only re-attempts
  *ingest* failures. `extract-cmd --missing-vision` is the repair pass (empty
  summary + a video on disk). Measured: found the 4 leftovers first try.
- **Local vision itself is healthy** — on a free card, `reels-vision` did
  `DcOZQvgzHGG` at 6 facts / 5 tags / 302-char summary / 4 structured fields,
  in line with the 08-06 bench. The timeouts were contention, never the model.
- **Instagram retired the per-collection endpoint (2026-08-17).**
  `api/v1/feed/collection/{id}/posts/` answers **404 with logged-out HTML** for
  every collection, while `api/v1/feed/saved/posts/` returns 200 on the same
  cookies and the collection page itself loads logged in — the route is gone, the
  session is fine. `i.instagram.com` answers `status: fail`. 19 of 20 sources had
  been failing since. **Fix: a collection is now the saved feed filtered on each
  item's `saved_collection_ids`** (`ingest/collection.py`), one scan cached per
  process (TTL 600s so the long-lived API server does not go blind to new saves)
  serving all 19 — fewer requests than before. Ceiling: a collection is visible
  only as deep as the scan (`COLLECTION_SCAN = 1000` saved posts).
- **`_frames_with_time` crashed on a reel with no video:** `cfg.data_dir /
  reel.video_path` ran before the `if not reel.video_path` guard, so an image
  post raised `TypeError: … 'WindowsPath' and 'NoneType'` — it killed 7 of 49
  reels in a compare batch. Guard runs first now; regression test added.
- **Claude vs local on today's 49 new reels** (41 both arms did; the other 7 are
  image posts Claude summarised from text, 1 lost to truncated local JSON):

  | arm | facts | tags | summary | fields | empty | sec | $/reel | total |
  |---|---|---|---|---|---|---|---|---|
  | claude-cli (sonnet-4-6) | 7.78 | 5.54 | 850 | 3.56 | 0 | ~26 (wall) | $0.37 | **$15.27** |
  | local (reels-vision) | 6.22 | 5.24 | 352 | 3.44 | 1 | 10.7 | $0 | **$0** |

  Claim agreement 0.104 — local misses 6.5 claims/reel and adds 4.9 the reference
  does not make. Structured coverage has closed since the 2026-08-06 bench
  (3.44 vs 3.56, was 1.8 vs 4.0); facts and summary length are still the gap.
  Sync does not time a single reel, so the Claude seconds are wall-clock/49 at
  `vision_concurrency: 3`, not a per-reel measurement.
- **Windows port — four things had to change:**
  1. `.venv` is a Linux venv (`/home/deva/...`) — created `.venv-win` (py3.12,
     `pip install -e ".[docs]"`). `web/node_modules` needed a fresh `npm install`.
  2. Chrome 127+ encrypts cookies app-bound → yt-dlp **cannot** read them
     (`Failed to decrypt with DPAPI`, yt-dlp #10927). Closing Chrome does not help.
     `_ig_cookies()` now also accepts an exported Netscape `cookies.txt`
     (keeps `#HttpOnly_` rows — that is where `sessionid` lives), and
     `_browser_spec()` points the yt-dlp download path at the same file.
     Run with `--browser cookies.txt`; re-export when the session expires.
  3. `read_text()`/`write_text()` default to cp1252 on Windows and choke on emoji
     captions — `Reel.save/load` now force utf-8. Other callsites still bare:
     run with `PYTHONUTF8=1` (or `setx PYTHONUTF8 1`).
  4. A missing `mkdocs` binary used to kill the whole sync; now best-effort like PDF.
- **Sync was ~70 min slower than it should be:** `build_index` re-embeds the whole
  corpus (~3.5 min at 600 reels) and ran **once per source**. Now
  `run_pipeline(refresh_index=False)` per source + one index build at the end of
  `poll_all`.
- **New: Sync tab** (`/sync`, `web/src/views/SyncPage.tsx`) — pipeline strip
  (enumerate → download → extract+vision → docs → index), live `run.log` tail,
  per-source table, run-now button. Follows CLI-started syncs too, since `live`
  is derived from `run.log` mtime. Backed by an extended `GET /api/sync/status`.
- **New: local GPU vision** — Ollama on the RTX 5070 Ti.
  `scripts/ollama-vision.Modelfile` builds `reels-vision` from `qwen2.5vl:7b-q8_0`
  at 32k ctx (stock 4096 rejects even 4 frames). `config-local.yaml` points there
  with 6 frames @720px + 1500 max_tokens — parity with the Claude path.
  `LOCAL_NUDGE` in `extract/vision.py` spells out the schema floors for the local
  backend only (a 7B reads "3-8 facts" as "3"). Measured on 3 reels vs their
  stored Claude records: tags 5 vs 5-6, summary ~275 vs ~320 chars, facts 4-6 vs 8,
  **3-5s vs ~30s per reel**, $0. Caveat: it invented an anime title once — the 7B
  will guess a name Claude leaves out. Use with `sync -c config-local.yaml`.
- **Found the invisible reels:** saving a reel *without picking a collection* puts it
  only in the default "All Posts" feed, which had no source. `fetch_saved_feed()`
  (`ingest/collection.py`) + a `saved-all` source in `sources.json` closed it —
  first run: 26 new detected, **7 ingested**. Corpus now 672.
- **Security posture (repo is safe to publish):** no credential was ever committed
  (`git log --all -- cookies*` empty), no sessionid-shaped value in any tracked
  file, and `.githooks/pre-commit` now blocks credential filenames, sessionid/API-key
  values, and reel media — even via `git add -f`. Enable per clone:
  `git config core.hooksPath .githooks`. Checklist in `docs/PRIVACY.md`.
- **Plan + backlog written:** `docs/PLAN-2026-08.md` (requirements, 3 headline
  features, phasing) and `docs/BACKLOG-120.md` (134 items across 12 epics).
  Repo `CLAUDE.md` added for agents.
- **P0 slice DONE 2026-08-04** (all 43 tests pass, no `PYTHONUTF8` needed any more):
  - utf-8 on 43 read/write sites + stdout/stderr reconfigure in the CLI
  - `run.log` rotates (5MB × 3)
  - cookie-expiry probe prints `auth session ok (cookies.txt)` before a sync
  - `RateLimited` — 429 retries with backoff, then "will retry next run" (⏳, not ✗)
  - non-video posts skipped at enumerate: `saved-all` 200 → **182 real reels**,
    no more "No video formats found" dead-letters
  - `vision_concurrency: 3`
  - **incremental search index: 3m46s → 0.55s** (`index --full` forces a rebuild)
- **Compare tab DONE 2026-08-04** (backlog D1-D5, F3): `variants` on the reel record,
  `POST /api/reels/{id}/compare`, `/api/compare/batch|status|cancel|scoreboard`,
  and a `/compare` tab with metrics strip, side-by-side variants, claim diff and a
  corpus scoreboard. Claim matching uses **containment, not Jaccard** — Claude writes
  `No. 1 is "Project Based Learning" at github.com/...` where local writes
  `no. 1 PROJECT BASED LEARNING`; Jaccard scored that 0.3 and called it a
  disagreement. After the fix that reel reads 6 shared / 1 Claude-only / 0 local-only.
- **First scoreboard (4 reels, both backends):**

  | backend | facts | tags | summary chars | structured fields | sec | cost |
  |---|---|---|---|---|---|---|
  | claude-cli | 7.0 | 6.0 | 286 | 4.25 | 19.2 | $1.34 |
  | local | 5.0 | 5.0 | 205 | 1.75 | 7.9 | $0.00 |

  Claim disagreement averages 0.66 — still high, and `structured` coverage is the
  widest gap (4.25 vs 1.75 fields). Sample is 4 reels; run a bigger batch before
  switching the default backend.
- **Two-pass local extraction (C3): built, measured, left OFF.** 15 reels, same
  frames: 2-pass gets +0.94 facts but shorter summaries, *fewer* structured fields
  and 24% more time. Flag is `extract.vision_local_two_pass`.
  The bigger win came out of that measurement — local models nest `structured`
  under the genre (`{"educational": {...}}`) where Claude returns it flat, so every
  local record read as 1 field when it had 4. `_unwrap_structured()` normalises both.
- **Corpus-wide local variant backfill running** (`scripts/backfill_local_variants.py`,
  ~6s/reel, ~65 min for 665 reels, $0). Stores `variants.local` and leaves the active
  Claude record untouched — re-processing in place would have been a downgrade.
- **Docs scrubbed (K5):** real collection names, handles and collection ids replaced
  with stand-ins across 14 tracked files + the new docs.
  `scripts/scrub-personal.py --check` gates it (exit 1 if anything leaks back).
- **Coloured tag chips DONE (G1-G3):** `GET /api/tags` returns each tag with the
  collections it appears in; `web/src/components/TagChip.tsx` hashes the collection
  name (FNV-1a) to a Catppuccin accent, so a tag is the same colour everywhere.
  **664 of 1603 tags span 2+ collections**, so the split colour rail is the common
  case, not an edge case. Tags page gained a collection filter, sort and legend.
- **Discover pipeline DONE (B1, B5-B10):** `reels-scrap discover`, `/api/discover*`,
  and a Discover tab (card grid, Save / No / Later). First live run found **27
  candidates scoring 0.80-0.83** against collection centroids. Three bugs found by
  running it for real:
  1. `Budget` killed the run on the first `HTTP 429` — as designed.
  2. `author` holds the **display name**, not the handle, so profile lookups were
     doomed. Added `Reel.author_handle` (yt-dlp `channel`/`uploader_id`).
     **B2 (repeat-author candidates) is inert until reels are re-ingested** —
     the 673 existing records have no handle.
  3. Hashtags: our tags are slugs (`open-source`) and IG has none — use caption
     hashtags (`opensource`). And `/tags/web_info/` returns 200 with **zero**
     media; `/tags/<tag>/sections/` is the endpoint that carries posts.
- **`author_handle` backfilled — 663 reels**, from the feed payloads we already
  page (`user.username` was there and discarded). Zero extra Instagram requests.
  8 creators now qualify as repeat-saves, so author-based discovery has input.
- **Phase 4 (production) done:** `scripts/setup-windows.ps1` (idempotent bootstrap;
  `-Schedule` = nightly sync + weekly discovery, `-Autostart` = API at logon),
  rich `/api/health` (disk, index freshness, cookie age, local vision, `?deep=true`
  session probe), CI with pytest + ruff + tsc + a full-history secret scan, and
  `docs/SETUP.md` written for someone who is not you. Ruff: **78 findings → 0**.
- **Incremental index now keys on a content hash, not mtime.** Writing a Compare
  variant or backfilling `author_handle` rewrites a reel's json without changing
  its indexed text — on an mtime key that forced a full 665-reel re-embed. One
  4m14s rebuild installs the hashes; every run after is **1.0s**.
- **Both backfills finished (2026-08-05):** local variants **635 ok / 6 failed**
  in 90.8 min (641 of 674 reels now carry a `variants.local`), and GPU transcripts
  (C6) across the corpus — **454 transcribed, 123 silent, 0 failed** in 19.6 min at
  6.5× realtime. 527 reels have transcript text.
- **Epic M P1 slice DONE 2026-08-05 (M1, M4, M5, M6):**
  - `reels_by_collection()` in `collections.py` — one manifest inverter, replacing
    the loop that was copy-pasted into `/api/reels` and `/api/tags`.
  - `GET /api/reels/{id}` now returns `collections`. It never did, so the reader's
    collection chips had been rendering an empty list all along.
  - `ReelSummary.model` added (`tokens.model` was stored, never exposed).
  - `web/src/components/ModelBadge.tsx` — provenance badge on card, drawer, reader
    and a new table column; `backendChip` moved out of `ReelsPage` (the reader was
    importing it cross-view).
  - `CollectionChip` in `TagChip.tsx` — same FNV-1a accent as the tags page, so a
    shelf is one colour everywhere. Click filters the grid;
    `/reels?collection=<slug>` is the deep link from reader and table.
  - Measured on the live corpus: **644 Claude / 25 local / 5 unknown**, 19 shelves,
    **175 reels on 2+ shelves**, 10 on none.
- **The model bench is built and has been run (2026-08-06).** This is now a
  research project with its own home: `docs/research/`.
  - **Profiles** (`profiles.py`): a model is a *name*, and `reel.variants` is keyed
    by it, so eight models coexist on one reel. `claude-cli`/`api`/`local` still
    resolve with no config change — the 641 stored variants never moved. A model
    in `models.yaml` resolves by name too, which is why the hand-commented
    `config-local.yaml` is never rewritten.
  - **Registry** (`models.yaml`, `modelreg.py`): `models list|pull`. **7/7
    installed**, ~38GB. Each entry earns its place by the contrast it tests; a
    pull is always explicit and a hand-built model is never rebuilt.
  - **Bench** (`bench.py`): `bench sample|run|report`. One seeded, genre-stratified
    30-reel sample, cached frames and transcripts reused, resumable, one model
    resident at a time. Failures land in `runs.jsonl`, never in an average.
  - **Report**: `docs/research/BENCH-2026-08-06.md` — metrics, agreement vs the
    Claude arm, attempts, and a written why-they-differ pass grounded in quoted
    claims. Also `MODELS.md`, `UI-TABS.md`, `COSTS.md`, and one prompt per build
    step in `docs/research/prompts/`.
- **What the bench found** (30 reels, identical frames, $0 for every local arm):

  | model | facts | tags | summary | fields | empty | sec | $/reel |
  |---|---|---|---|---|---|---|---|
  | claude-cli (ref) | 7.4 | 5.7 | 833 | 4.0 | 0 | 29.7 | $0.34 |
  | qwen3vl-8b | 6.4 | 5.9 | 419 | 3.0 | 0 | 42.9 | $0 |
  | qwen3vl-4b | 5.9 | 5.3 | 448 | 2.5 | 2 | 29.6 | $0 |
  | gemma4-12b | 5.6 | 4.9 | 377 | 2.7 | 2 | 60.9 | $0 |
  | minicpm-v45 | 5.6 | 6.6 | 401 | 2.1 | 0 | **7.3** | $0 |
  | reels-vision | 5.2 | 4.9 | 293 | 1.8 | 1 | 7.7 | $0 |
  | qwen3vl-2b | 0.9 | 3.1 | 177 | 21 empty | | 44.9 | $0 |
  | deepseek-ocr | arm abandoned — 0 usable in 10 attempts | | | | | | |

  Different failure classes, not one axis. **minicpm-v45** is the value pick —
  within 0.8 facts of the 8B at a fifth of the time. **qwen3vl-4b is the risky
  one**: the only arm asserting claims that contradict the reference ("Touching
  the kitchen area is now considered illegal under the 2025 rules"). **qwen3vl-2b
  is unusable as shipped.** **deepseek-ocr can read but cannot be instructed** —
  its template-echo output contained real on-screen text.
- **Nine pipeline bugs found by running the experiment** — each one had been
  making a model look worse than it is:
  1. reasoning models put the answer in `reasoning`, not `content`;
  2. a 1500- then 4000-token budget ran out before the JSON closed (now 8000);
  3. a greedy `{.*}` spanned several objects — take the finished one, not the sketch;
  4. `"facts": ["…"]` (a claim with no frame) was dropped entirely;
  5. `_is_fragment` rejected any claim starting lower case, deleting the output of
     models that do not capitalise;
  6. an empty variant counted as a processed reel;
  7. the claim matcher scored the narration ("Frame 2 displays…"), punishing the
     models that obey our own grounding instruction — agreement 5% → 12%;
  8. every text-mode subprocess decoded as cp1252 on Windows;
  9. `claude -p <prompt>` passed the prompt as argv, so a large analysis silently
     degraded to "unavailable" (WinError 206). Prompts go on stdin now.
- **Also shipped:** any installed model can run a sync (`/api/sync` + one shared
  `ModelSelect` on Sync, Sources and Compare); the Compare scoreboard shows
  `$/reel`, `$ total` and an `empty` column; a UI sync no longer silently skips
  transcripts and OCR.
- **Where it stands:** **114 tests pass**, ruff clean, `tsc -b` + `vite build`
  clean. 13 tabs. Corpus 674 reels. API + Vite dev server both up.
- **Known gaps, stated plainly:**
  - ~~Every local model misses caption-derived claims — the caption may not be
    reaching the model.~~ **Answered 2026-08-20: it reaches it.** Recall is now
    0.45, not 1.0; the remaining miss is real but is partly tag spam the metric
    counts anyway. Only the local arm was measured — the Claude arm is unmeasured
    under the new prompt.
  - `deepseek-ocr` was stopped at 10 of 30 attempts once the failure mode repeated
    ten times; the report says so rather than implying a full arm.
  - The Claude arm is 28 of 30: two reels return exit 0 with empty stdout from the
    CLI, twice each.
  - Author-based discovery is code-complete but Instagram 429s the profile
    endpoint after heavy use. The hashtag path works (27 candidates).
  - Local RAG chat (L1) not built. The UI was verified by build + live API, not by
    eye — no Chrome extension on this box, and the devtools MCP loses its browser.
- **Next session, in order:**
  1. **Re-measure the Claude arm** under the v2 prompt:
     `scripts/ablate_caption.py --backend claude-cli --limit 6` (~$2, ~3 min).
     Every number in this file is local-arm only.
  2. **The corpus predates all of it.** 719 of 755 records were written before the
     prompt changes, so their `structured.links` is empty and their `tokens.model`
     label is unverifiable. Owner's call: re-extract (**Batch API is 50% off and
     this is not latency-sensitive** — needs `ANTHROPIC_API_KEY`, which is not set
     on this box) or leave the back catalogue and only improve going forward.
  3. **Text-only path for talking-head reels** — `extract/text_summary.py` already
     exists; a reel with a strong transcript and little overlay does not need six
     frames of VLM. Needs a routing signal measured, not guessed.
  4. Epic M **M12** (re-run one reel on the other model from the reader — the diff
     panel is its natural home) and **M10** (per-model cost rollup in the UI;
     `routes/exports.py` now prices each record correctly but nothing groups by
     model yet).
  5. Optional: order the OCR lines by frame and re-run `--blank ocr` — it may
     remove the 0.5-fact cost that keeps the stage off by default.
- **Blocked on:** nothing. Two decisions are the owner's: whether a local model
  becomes the sync default, and whether to re-extract the corpus with one.
