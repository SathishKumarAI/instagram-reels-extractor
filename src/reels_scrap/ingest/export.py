"""Saved reels from Instagram's own data export, with no login.

The user asks Instagram for "Download your information" (Saved, JSON) and hands
this module the ZIP, the unpacked folder, or one JSON file. Nothing here holds a
credential: the URLs are downloaded through the public yt-dlp path with auth off.

Owns: export -> reel URLs, and running those URLs through the caption-only ingest.
Does not own: vision. Run `extract-cmd --missing-vision` afterwards.

The parser does not trust one schema. It walks every JSON value and keeps each
instagram.com/reel|p|tv/<code> link, so a renamed key on Instagram's side still
yields the URLs instead of silently yielding none.
"""

from __future__ import annotations

import io
import json
import re
import zipfile
from pathlib import Path

from ..observability import log

_URL_RE = re.compile(
    r"https?://(?:www\.)?instagram\.com/(reel|reels|p|tv)/([A-Za-z0-9_-]+)", re.IGNORECASE
)
MAX_EXPORT_BYTES = 200 * 1024 * 1024  # a Saved-only JSON export is KB; media exports are GB
_MAX_MEMBER_BYTES = 50 * 1024 * 1024  # guard against a zip bomb in one member


def _walk(value, out: dict[str, None]) -> None:
    if isinstance(value, dict):
        for v in value.values():
            _walk(v, out)
    elif isinstance(value, list):
        for v in value:
            _walk(v, out)
    elif isinstance(value, str):
        for kind, code in _URL_RE.findall(value):
            kind = "reel" if kind.lower() == "reels" else kind.lower()
            out[f"https://www.instagram.com/{kind}/{code}/"] = None


def _json_docs(src: Path | bytes) -> list[tuple[str, bytes]]:
    """(name, bytes) for every JSON document in a ZIP, folder, or single file."""
    if isinstance(src, bytes):
        if src[:2] != b"PK":
            return [("upload.json", src)]
        zf = zipfile.ZipFile(io.BytesIO(src))
    elif src.is_dir():
        return [(str(p), p.read_bytes()) for p in sorted(src.rglob("*.json"))]
    elif zipfile.is_zipfile(src):
        zf = zipfile.ZipFile(src)
    else:
        return [(str(src), src.read_bytes())]
    with zf:
        return [
            (i.filename, zf.read(i))
            for i in zf.infolist()
            if i.filename.lower().endswith(".json") and i.file_size <= _MAX_MEMBER_BYTES
        ]


def urls_from_export(src: Path | str | bytes) -> list[str]:
    """Reel URLs in an Instagram data export, de-duplicated, in file order.

    An export can hold more than saved posts (likes, your own posts) when the user
    ticks more boxes. When any file has "saved" in its path, only those count.
    """
    docs = _json_docs(Path(src) if isinstance(src, str) else src)
    saved = [d for d in docs if "saved" in d[0].lower()]
    out: dict[str, None] = {}
    for name, raw in saved or docs:
        try:
            _walk(json.loads(raw.decode("utf-8")), out)
        except (UnicodeDecodeError, json.JSONDecodeError) as e:
            log.warning("export: skipping %s (%s)", name, e)
    return list(out)


def ingest_url_list(config_path: str | Path, urls: list[str]) -> None:
    """Download + caption these URLs, no vision, no login. Already-ingested ones skip.

    Used by `import-export` and `POST /api/import-export`. The API's single-URL
    quick-add stays separate on purpose: it keeps the config's cookies.
    """
    import os
    import tempfile

    from ..config import AuthCfg, Config
    from ..pipeline import run_pipeline

    c = Config.load(config_path)
    c.auth = AuthCfg()  # the point of this path: no credential, ever
    c.extract.transcript = c.extract.ocr = c.extract.vision = False
    c.output.pdf = c.output.docs_site = False
    fd, name = tempfile.mkstemp(suffix=".txt", dir=c.data_dir)
    os.close(fd)  # an open handle makes the unlink below fail on Windows
    f = Path(name)
    f.write_text("\n".join(urls) + "\n", encoding="utf-8")
    c.source.type = "urls"
    c.source.urls_file = str(f)
    c.source.limit = max(c.source.limit, len(urls))
    c.source.resume = True
    try:
        run_pipeline(c, config_path)
    finally:
        f.unlink(missing_ok=True)
