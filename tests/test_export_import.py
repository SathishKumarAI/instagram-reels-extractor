"""Instagram data export -> reel URLs, downloaded with no login.

The fixture follows the 2024+ JSON shape (saved_saved_media / string_map_data).
The parser must not depend on it: a renamed key must still yield the URLs.
"""

from __future__ import annotations

import io
import json
import sys
import types
import zipfile
from pathlib import Path

from reels_scrap.ingest.export import ingest_url_list, urls_from_export

SAVED = {
    "saved_saved_media": [
        {"title": "creator_a", "string_map_data": {"Saved on": {
            "href": "https://www.instagram.com/reel/AAA111/", "timestamp": 1}}},
        {"title": "creator_b", "string_map_data": {"Saved on": {
            "href": "https://www.instagram.com/p/BBB222/", "timestamp": 2}}},
        # same reel saved twice, once through the /reels/ alias
        {"title": "creator_a", "string_map_data": {"Saved on": {
            "href": "https://instagram.com/reels/AAA111", "timestamp": 3}}},
    ]
}
LIKED = {"likes_media_likes": [{"string_list_data": [
    {"href": "https://www.instagram.com/reel/LIKED9/"}]}]}


def _zip(files: dict[str, object]) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        for name, doc in files.items():
            z.writestr(name, doc if isinstance(doc, str) else json.dumps(doc))
    return buf.getvalue()


def test_saved_posts_in_zip_become_deduped_reel_urls():
    raw = _zip({"your_instagram_activity/saved/saved_posts.json": SAVED})
    assert urls_from_export(raw) == [
        "https://www.instagram.com/reel/AAA111/",
        "https://www.instagram.com/p/BBB222/",
    ]


def test_liked_posts_are_ignored_when_saved_files_exist():
    raw = _zip({
        "your_instagram_activity/saved/saved_posts.json": SAVED,
        "your_instagram_activity/likes/liked_posts.json": LIKED,
    })
    assert "https://www.instagram.com/reel/LIKED9/" not in urls_from_export(raw)


def test_renamed_keys_still_yield_urls(tmp_path):
    p = tmp_path / "anything.json"
    p.write_text(json.dumps({"new_key": [{"x": {"link": "https://www.instagram.com/tv/CCC333/"}}]}),
                 encoding="utf-8")
    assert urls_from_export(str(p)) == ["https://www.instagram.com/tv/CCC333/"]


def test_unpacked_folder_and_broken_member_are_handled(tmp_path):
    d = tmp_path / "your_instagram_activity" / "saved"
    d.mkdir(parents=True)
    (d / "saved_posts.json").write_text(json.dumps(SAVED), encoding="utf-8")
    (d / "saved_collections.json").write_text("{not json", encoding="utf-8")
    assert len(urls_from_export(str(tmp_path))) == 2


def test_html_export_yields_nothing():
    assert urls_from_export(_zip({"saved/saved_posts.html": "<a href='x'>"})) == []


def test_import_runs_with_auth_forced_off(tmp_path, monkeypatch):
    cfg = tmp_path / "config.yaml"
    cfg.write_text(
        f"auth:\n  cookies_file: cookies.txt\n  cookies_from_browser: chrome\n"
        f"paths:\n  data_dir: {tmp_path.as_posix()}/data\n", encoding="utf-8")
    seen = {}

    def fake_run(c, config_path):
        seen.update(auth=c.auth, urls=Path(c.source.urls_file).read_text(encoding="utf-8").split(),
                    vision=c.extract.vision, type=c.source.type)
        return [], None

    monkeypatch.setattr("reels_scrap.pipeline.run_pipeline", fake_run)
    ingest_url_list(cfg, ["https://www.instagram.com/reel/AAA111/"])
    assert not seen["auth"].enabled
    assert seen["urls"] == ["https://www.instagram.com/reel/AAA111/"]
    assert seen["type"] == "urls" and seen["vision"] is False


def test_url_ingest_stops_on_first_429(tmp_path, monkeypatch):
    from reels_scrap.config import Config
    from reels_scrap.ingest.ytdlp import ingest_urls

    urls = tmp_path / "u.txt"
    urls.write_text("https://www.instagram.com/reel/A1/\nhttps://www.instagram.com/reel/B2/\n",
                    encoding="utf-8")
    tried = []

    class FakeYDL:
        def __init__(self, opts): pass
        def __enter__(self): return self
        def __exit__(self, *a): return False
        def extract_info(self, url, download=True):
            tried.append(url)
            raise RuntimeError("HTTP Error 429: Too Many Requests")

    monkeypatch.setitem(sys.modules, "yt_dlp", types.SimpleNamespace(YoutubeDL=FakeYDL))
    c = Config()
    c.source.urls_file = str(urls)
    c.source.resume = False
    c.paths.data_dir = str(tmp_path)
    failures: dict = {}
    ingest_urls(c, failures)
    assert tried == ["https://www.instagram.com/reel/A1/"]
    assert len(failures) == 1
