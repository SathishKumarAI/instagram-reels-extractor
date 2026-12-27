"""User annotations + saved views — the layer that turns the archive into a workflow.

Kept SEPARATE from the reel records in `data/` (which are extracted facts): user
state is subjective and shouldn't pollute or get overwritten by re-extraction.
Two small JSON stores under output/:

    annotations.json  ->  {reel_id: {starred, read, archived, note, tags}}
    views.json        ->  [{name, filters:{genre,account,tag,hand_tag,sort,status}}]

`tags` here are the owner's hand tags. `Reel.tags` is model output and a
re-extraction overwrites it, so a hand tag must never be written there.
"""
from __future__ import annotations

import json
import os
import threading
from pathlib import Path

ANNOTATIONS = "annotations.json"
VIEWS = "views.json"

_FLAGS = ("starred", "read", "archived")
HAND_TAG_MAX_LEN = 40
HAND_TAGS_MAX = 20

# The API runs handlers in a threadpool, and the UI's bulk actions send one POST per
# reel at once, so every read-modify-write holds this. Reads hold it too: on Windows
# os.replace fails while another thread has the target open.
# shortcut: one process only; a CLI writing these files at the same time is not locked out.
_LOCK = threading.RLock()


def _path(output_dir: Path, name: str) -> Path:
    return Path(output_dir) / name


def _write(path: Path, obj) -> None:
    """Write to a temp file beside `path`, then rename: a crash keeps the old file."""
    tmp = path.with_name(f"{path.name}.{os.getpid()}.tmp")
    try:
        tmp.write_text(json.dumps(obj, indent=2) + "\n", encoding="utf-8")
        os.replace(tmp, path)
    finally:
        tmp.unlink(missing_ok=True)


def load_annotations(output_dir: Path) -> dict:
    p = _path(output_dir, ANNOTATIONS)
    with _LOCK:
        return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def clean_tags(raw) -> list[str]:
    """Hand tags as stored: trimmed, lowercased, <=40 chars, unique, at most 20."""
    out: list[str] = []
    for t in raw if isinstance(raw, list) else []:
        t = str(t).strip().lower()[:HAND_TAG_MAX_LEN].strip()
        if t and t not in out:
            out.append(t)
    return out[:HAND_TAGS_MAX]


def annotate(output_dir: Path, reel_id: str, patch: dict) -> dict:
    """Merge a patch ({starred?/read?/archived?/note?/tags?}) into a reel's annotation.

    `tags` replaces the reel's whole hand-tag list: the UI sends the list it shows.
    """
    with _LOCK:
        data = load_annotations(output_dir)
        cur = data.get(reel_id, {})
        for k in _FLAGS:
            if k in patch:
                cur[k] = bool(patch[k])
        if "note" in patch:
            cur["note"] = str(patch["note"])[:2000]
        if "tags" in patch:
            cur["tags"] = clean_tags(patch["tags"])
            if not cur["tags"]:
                del cur["tags"]  # add-then-remove leaves the annotation as it was
        data[reel_id] = cur
        _write(_path(output_dir, ANNOTATIONS), data)
        return cur


def load_views(output_dir: Path) -> list[dict]:
    p = _path(output_dir, VIEWS)
    with _LOCK:
        return json.loads(p.read_text(encoding="utf-8")) if p.exists() else []


def save_view(output_dir: Path, name: str, filters: dict) -> list[dict]:
    """Add or replace a saved view by name. Returns the full list."""
    with _LOCK:
        views = [v for v in load_views(output_dir) if v.get("name") != name]
        views.append({"name": name, "filters": filters})
        _write(_path(output_dir, VIEWS), views)
        return views


def delete_view(output_dir: Path, name: str) -> list[dict]:
    with _LOCK:
        views = [v for v in load_views(output_dir) if v.get("name") != name]
        _write(_path(output_dir, VIEWS), views)
        return views
