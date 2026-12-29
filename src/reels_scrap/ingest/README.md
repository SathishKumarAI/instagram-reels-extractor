# ingest/ - a source becomes reel URLs or downloaded reels

Read this table instead of the code.

| Change | File |
|---|---|
| Which ingester a `source.type` runs; reading a URLs file | `__init__.py` |
| Public download of reel URLs | `ytdlp.py` |
| Saved collections and the "All Posts" feed; cookies, session probe, `auth_blockers` | `collection.py` |
| A public profile's video reels (paged web API, 429 backoff) | `profile.py` |
| Profile, hashtag or saved posts through instaloader (opt-in) | `instaloader_src.py` |
| Saved reels from Instagram's data export, no login | `export.py` |
| Text sources: RSS, Atom, arXiv, GitHub releases | `feeds.py` |

## Rules that keep the table true

- Every Instagram request is serial, with a sleep between pages. Never
  parallelise them; stop on the first 429 (see the repo `CLAUDE.md`).
- `profile.py` is called only from `sources.enumerate_source`, through an import
  inside that function. `profile.py` imports `RateLimited` from `sources` at load
  time, so a top-level import the other way would be a cycle.
