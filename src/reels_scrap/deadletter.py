"""The dead-letter: reels a sync tried and could not ingest, and why.

Owns: the per-source dead-letter shape in output/sources_state.json, listing it,
and resolving one entry (cleared after a good retry, dismissed, or re-failed).
Does not own: polling sources or writing the rest of the state (`sources.py`), or
the HTTP routes (`api/routes/sync.py`).
"""

from __future__ import annotations

from datetime import date
from pathlib import Path


def _load(output_dir: Path) -> dict:
    from .sources import load_state

    return load_state(output_dir)


# Per source in sources_state.json: `failed_ids` (sorted ids, kept for old readers),
# `failed` {id: {reason, url, at}}, and `dismissed` [id]. Before 2027-01 only the ids
# were stored, although the docs said "with a reason"; those read as UNKNOWN_REASON.
REASON_CHARS = 300  # yt-dlp errors run long; the first line is the decisive one
UNKNOWN_REASON = "unknown (failed before reasons were kept, 2027-01)"


def failed_entries(s: dict) -> dict[str, dict]:
    """{id: {reason, url, at}} for one source's state, old id-only state included."""
    have = s.get("failed") or {}
    return {i: have.get(i) or {"reason": UNKNOWN_REASON, "url": "", "at": ""}
            for i in s.get("failed_ids", [])}


def dead_letter(output_dir: Path) -> list[dict]:
    """Every dead id across sources, newest failure first."""
    rows = [
        {"source": name, "id": i, **e}
        for name, s in _load(output_dir).items()
        for i, e in failed_entries(s).items()
    ]
    return sorted(rows, key=lambda r: (r["at"], r["source"], r["id"]), reverse=True)


def resolve_dead(output_dir: Path, source: str, reel_id: str, *,
                 dismiss: bool = False, reason: str | None = None) -> dict:
    """Leave one id's dead-letter entry: cleared, dismissed, or kept with a new reason.

    `reason` given = the retry failed again, so the entry stays and its reason updates.
    Raises KeyError when the source or id is not in the dead-letter.
    """
    from .sources import load_state, save_state

    state = load_state(output_dir)
    s = state[source]
    failed = failed_entries(s)
    entry = failed[reel_id]
    if reason is not None:
        entry.update(reason=reason[:REASON_CHARS], at=date.today().isoformat())
    else:
        del failed[reel_id]
        if dismiss:
            s["dismissed"] = sorted(set(s.get("dismissed", [])) | {reel_id})
    s["failed"] = dict(sorted(failed.items()))
    s["failed_ids"] = sorted(failed)
    save_state(output_dir, state)
    return entry
