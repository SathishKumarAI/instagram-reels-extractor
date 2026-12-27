"""CHANGELOG.md, one version's section, as data the UI can draw without a markdown library.

Owns: finding CHANGELOG.md and parsing one `## vX.Y.Z (date)` section into intro lines
and `### heading` blocks of table rows. Does not own: the route (`api/routes/health.py`)
or how it is drawn (`web/src/components/WhatsNew.tsx`).

The changelog is the one source; the UI reads it, so the two cannot drift.
"""

from __future__ import annotations

import re
from pathlib import Path

CHANGELOG = Path(__file__).resolve().parents[2] / "CHANGELOG.md"
_HEAD_RE = re.compile(r"^## v(\d+\.\d+\.\d+)(?:\s+\((\d{4}-\d{2}-\d{2})\))?\s*$")


def _plain(cell: str) -> str:
    """Drop the markdown emphasis and code marks; the UI shows plain text."""
    return re.sub(r"\*\*|`", "", cell).strip()


def section(version: str, text: str | None = None) -> dict | None:
    """`{version, date, intro, sections: [{title, rows, text}]}` for one version, or None."""
    if text is None:
        if not CHANGELOG.exists():
            return None
        text = CHANGELOG.read_text(encoding="utf-8")
    out: dict | None = None
    cur: dict | None = None
    for line in text.splitlines():
        m = _HEAD_RE.match(line)
        if m:
            if out is not None:
                break  # the next version starts: this one is done
            if m.group(1) == version:
                out = {"version": version, "date": m.group(2) or "", "intro": [], "sections": []}
            continue
        if out is None or not line.strip():
            continue
        if line.startswith("### "):
            cur = {"title": _plain(line[4:]), "rows": [], "text": []}
            out["sections"].append(cur)
        elif line.startswith("|"):
            cells = [_plain(c) for c in line.strip().strip("|").split("|")]
            if cur is not None and not all(re.fullmatch(r":?-+:?", c) for c in cells):
                cur["rows"].append(cells)
        else:
            (cur["text"] if cur else out["intro"]).append(_plain(line))
    if out:
        for s in out["sections"]:  # the first row of a markdown table is its header
            s["header"], s["rows"] = (s["rows"][0], s["rows"][1:]) if s["rows"] else ([], [])
    return out
