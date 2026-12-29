# api/routes

One route group per file. Each file exposes `build(cfg, config_path) -> APIRouter`.
The app factory, schemas and shared helpers are one level up: see `../README.md`.

| Change | File |
|---|---|
| Add a route group, or change the order the app includes them | `__init__.py` `ROUTERS` |
| `/api/reels`, one reel, similar reels, media files | `library.py` |
| Annotations, saved views, tags and tag rename | `library.py` |
| `/api/search`, `/api/chat`, `/api/knowledge` and its rebuild | `qa.py` |
| `/api/stats`, the csv / md / xlsx exports, token prices | `exports.py` |
| Sources, `/api/sync` and its status, `/api/report`, single-URL ingest, data-export import | `sync.py` |
| Dead-letter list, retry and dismiss | `sync.py` |
| Variant diff, one-reel compare, promote, model profiles | `compare.py` |
| Batch compare, its status and cancel, the scoreboard | `compare.py` |
| The GPU check before a compare starts local vision (409 when busy) | `compare.py` `_gpu_busy` |
| Discovery candidates, a discovery run, Save / No / Later | `discover.py` |
| `/api/health` and `/api/version` | `health.py` |

## Rules

- A file starts a background job only with a module-level status dict and one daemon
  thread (`_SYNC`, `_BATCH`, `_DISCOVER`). A second start is a 409, not a queue.
- Heavy imports stay inside the handler, so the API starts without ollama or an index.
