"""Snapshots of data/ and output/, hard-linked against the previous one, with retention.

Owns: taking a snapshot, listing snapshots, verifying one against its manifest, and
pruning old ones. Does not own: the CLI (`cli/backup.py`) or scheduling
(`scripts/setup-windows.ps1 -Schedule`).

A file whose size and mtime match the previous snapshot is a hard link to it, so a
nightly snapshot of a 6.7 GB library costs only the files that changed (rsync
--link-dest, with the stdlib). Deleting an old snapshot removes links, never the
data another snapshot still points at.
"""

from __future__ import annotations

import fnmatch
import hashlib
import json
import os
import re
import shutil
import time
from datetime import datetime
from pathlib import Path

from .observability import log

NAME_FMT = "%Y-%m-%d_%H%M%S"
_NAME_RE = re.compile(r"^\d{4}-\d{2}-\d{2}_\d{6}$")
PARTIAL = ".partial"
MANIFEST = "manifest.json"
# never back up a credential, even one that strays into data/ or output/ (PRIVACY.md:
# "a backup of a secret is still a secret")
NEVER = ("cookies*.txt", "cookies*.bak", "session-*", "*.session", ".env", ".env.*")


def _sha256(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def snapshots(root: Path) -> list[Path]:
    """Complete snapshots, oldest first. A `.partial` folder is never one."""
    if not root.exists():
        return []
    return sorted(p for p in root.iterdir() if p.is_dir() and _NAME_RE.match(p.name))


def snapshot(sources: dict[str, Path], root: Path, now: datetime | None = None) -> dict:
    """Snapshot each `{name: folder}` into `<root>/<timestamp>/<name>/`. Returns stats.

    Written to `<timestamp>.partial` and renamed when complete, so an interrupted run
    never leaves a folder that looks like a good snapshot.
    """
    t0 = time.monotonic()
    root.mkdir(parents=True, exist_ok=True)
    for stale in root.glob(f"*{PARTIAL}"):
        if _NAME_RE.match(stale.name.removesuffix(PARTIAL)):
            shutil.rmtree(stale)
    prev = (snapshots(root) or [None])[-1]
    # a linked file inherits its hash, so verify still checks content after the
    # snapshot that first copied it is pruned
    prev_manifest = json.loads((prev / MANIFEST).read_text(encoding="utf-8")) if prev else {}
    name = (now or datetime.now()).strftime(NAME_FMT)
    work = root / (name + PARTIAL)
    work.mkdir()
    manifest: dict[str, list] = {}
    stats = {"linked": 0, "copied": 0, "bytes_copied": 0, "skipped_secret": 0}
    cross_volume = False

    for label, src in sources.items():
        for f in sorted(p for p in Path(src).rglob("*") if p.is_file()):
            rel = f"{label}/{f.relative_to(src).as_posix()}"
            if any(fnmatch.fnmatch(f.name.lower(), pat) for pat in NEVER):
                stats["skipped_secret"] += 1
                continue
            st = f.stat()
            dst = work / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            old = prev / rel if prev else None
            if (not cross_volume and old and old.is_file()
                    and (o := old.stat()).st_size == st.st_size
                    and o.st_mtime_ns == st.st_mtime_ns):
                try:
                    os.link(old, dst)
                    stats["linked"] += 1
                    sha = (prev_manifest.get(rel) or [None] * 3)[2] or _sha256(dst)
                    manifest[rel] = [st.st_size, st.st_mtime_ns, sha]
                    continue
                except OSError as e:
                    # another volume (an external drive) cannot hold a hard link
                    log.warning("backup: hard link failed (%s); copying every file", e)
                    cross_volume = True
            shutil.copy2(f, dst)
            stats["copied"] += 1
            stats["bytes_copied"] += st.st_size
            manifest[rel] = [st.st_size, st.st_mtime_ns, _sha256(dst)]

    (work / MANIFEST).write_text(json.dumps(manifest, indent=0) + "\n", encoding="utf-8")
    final = root / name
    work.rename(final)
    stats.update(path=str(final), files=len(manifest), seconds=round(time.monotonic() - t0, 1))
    return stats


def verify(snap: Path) -> list[str]:
    """Problems in one snapshot: missing files, wrong sizes, bad hashes. Empty = good."""
    manifest = json.loads((snap / MANIFEST).read_text(encoding="utf-8"))
    bad = []
    for rel, (size, _mtime, sha) in manifest.items():
        p = snap / rel
        if not p.is_file():
            bad.append(f"missing: {rel}")
        elif p.stat().st_size != size:
            bad.append(f"size changed: {rel}")
        elif sha and _sha256(p) != sha:
            bad.append(f"hash mismatch: {rel}")
    return bad


def keep_set(names: list[str], keep_daily: int, keep_weekly: int) -> set[str]:
    """Which snapshot names retention keeps: newest per day for the last `keep_daily`
    days that have one, newest per ISO week for the last `keep_weekly` weeks, and
    always the newest of all."""
    when = sorted(((datetime.strptime(n, NAME_FMT), n) for n in names), reverse=True)
    keep: set[str] = {when[0][1]} if when else set()
    days: dict = {}
    weeks: dict = {}
    for dt, n in when:  # newest first, so the first seen per bucket is its newest
        days.setdefault(dt.date(), n)
        weeks.setdefault(dt.isocalendar()[:2], n)
    keep.update(list(days.values())[:keep_daily])
    keep.update(list(weeks.values())[:keep_weekly])
    return keep


def prune(root: Path, keep_daily: int, keep_weekly: int) -> list[str]:
    """Delete snapshots retention does not keep. Only touches timestamp-named folders."""
    snaps = snapshots(root)
    keep = keep_set([s.name for s in snaps], keep_daily, keep_weekly)
    gone = [s for s in snaps if s.name not in keep]
    for s in gone:
        shutil.rmtree(s)
    return [s.name for s in gone]
