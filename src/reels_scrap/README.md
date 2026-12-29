# reels_scrap/ - the package

Read this table instead of the code. Each subpackage with more than four files has
its own README; follow the link.

| Change | File |
|---|---|
| The package version string | `__init__.py` `__version__` |
| The reel record every stage passes along | `models.py` |
| A config key, or its default | `config.py` |
| Stage order: ingest, extract, structure, render | `pipeline.py` |
| Fetch a reel or a feed (yt-dlp, saved collections, profiles, RSS) | `ingest/` ([README](ingest/README.md)) |
| What the vision model is told, and how its answer is read | `extract/` ([README](extract/README.md)) |
| Per-reel markdown | `structure.py` |
| PDF, docs site, consolidated docs | `render/` |
| Collection docs and the master index | `docs.py` |
| Collection membership manifests | `collections.py` |
| The source registry (`sources.json`), run state, `sync` polling, the GPU guard | `sources.py` |
| The dead-letter: reels a sync could not ingest, and why | `deadletter.py` |
| Proposing reels worth saving | `discover.py` |
| The one cached reel loader | `corpus.py` |
| Search (dense, BM25, fused) | `search.py` |
| Research chat (RAG with citations) | `chat/` |
| Knowledge view: topics aggregated over the corpus | `knowledge/` |
| Text LLM calls (`claude -p` or API) | `llm.py` |
| Vision concurrency and retry | `ratelimit.py` |
| Model registry, installs, `gpu_blockers` | `modelreg.py` |
| Named model profiles | `profiles.py` |
| The model bench, and its report | `bench.py`, `benchreport.py` |
| Two backends over one reel, diffed | `compare.py` |
| Promote a stored variant to the primary record | `promote.py` |
| User annotations and saved views | `userstate.py` |
| Snapshots of `data/` and `output/` | `backup.py` |
| `CHANGELOG.md` as data for the UI | `changelog.py` |
| Logging and the per-run manifest | `observability.py` |
| An HTTP endpoint | `api/` ([README](api/README.md)) |
| A CLI command | `cli/` ([README](cli/README.md)) |

## Rules that keep the table true

- `sources.py` keeps every name that callers or tests patch on it:
  `poll_all`, `poll_source`, `enumerate_source`, `local_gpu_blockers`. They call
  each other through module globals, so a test stub on `sources` reaches them.
  Move one of these and the stub silently misses.
- `RateLimited` lives in `sources.py`; `discover.py` and `ingest/profile.py`
  import it from there.
