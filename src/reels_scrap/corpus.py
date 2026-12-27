"""The one reel loader: `data_dir/*.json` parsed once, re-read only when a file changes.

Owns the parsed-record cache, its lock and the corpus signature that other caches
(the BM25 index in `search.py`) key on. Does not own writing records (`Reel.save`)
or any HTTP concern. Every caller of "all reels" (API, CLI, knowledge) comes here.

The returned `Reel` objects are shared between callers: treat them as read-only.
A caller that changes a reel loads its own copy with `Reel.load` and saves it; the
new mtime makes the next scan re-read the file.
"""

from __future__ import annotations

import os
import threading
import time
from pathlib import Path

from .config import Config
from .models import Reel

# A file written less than this long ago is re-read on every scan: a second write in
# the same filesystem clock tick with the same size would otherwise keep its key
# (the "racily clean" problem git solves the same way).
RACY_NS = 2_000_000_000

LOCK = threading.RLock()  # re-entrant: search.py holds it while it asks for the corpus
_CACHE: dict[Path, dict[str, tuple[tuple[int, int] | None, Reel]]] = {}


def stat_key(p: Path | os.DirEntry) -> tuple[int, int] | None:
    """(mtime_ns, size), or None when the file is too fresh to trust its key."""
    st = p.stat()
    if time.time_ns() - st.st_mtime_ns < RACY_NS:
        return None
    return st.st_mtime_ns, st.st_size


def _scan(cfg: Config) -> tuple[tuple, list[Reel]]:
    d = cfg.data_dir
    with LOCK:
        old = _CACHE.get(d, {})
        new: dict[str, tuple[tuple[int, int] | None, Reel]] = {}
        racy = False
        # scandir, not glob + stat: on Windows the stat comes with the directory
        # listing, so 755 records cost ~2 ms instead of ~10 ms
        with os.scandir(d) as it:
            entries = sorted((e for e in it if e.name.endswith(".json")), key=lambda e: e.name)
        for e in entries:
            try:
                key = stat_key(e)
            except FileNotFoundError:   # deleted between listing and stat
                continue
            hit = old.get(e.name)
            if key is None or hit is None or hit[0] != key:
                hit = (key, Reel.load(d / e.name))
            racy = racy or key is None
            new[e.name] = hit
        _CACHE[d] = new                 # files that vanished are dropped here
        # a racy file has no trustworthy key, so the signature must change every call
        sig = (("racy", time.monotonic_ns()) if racy
               else tuple((name, *k) for name, (k, _r) in new.items()))
        return sig, [r for _k, r in new.values()]


def load_reels(cfg: Config) -> list[Reel]:
    """Every ingested reel, sorted by file name. Fresh after any write to `data_dir`."""
    return _scan(cfg)[1]


def corpus(cfg: Config) -> tuple[tuple, list[Reel]]:
    """(signature, reels). The signature changes whenever any record file changes."""
    return _scan(cfg)
