"""auth.instaloader_session: sync reads cookies from the session `reels-scrap login`
saved, instead of a cookies.txt export that dies when the browser session rotates."""

from __future__ import annotations

import instaloader
import pytest

from reels_scrap.config import Config
from reels_scrap.ingest.collection import _ig_cookies, browser_spec


def _fake_session(monkeypatch, cookies):
    def load(self, username, filename=None):
        if cookies is None:
            raise FileNotFoundError(username)
        self.context.load_session(username, cookies)

    monkeypatch.setattr(instaloader.Instaloader, "load_session_from_file", load)


def test_instaloader_spec_yields_session_cookies(monkeypatch):
    _fake_session(monkeypatch, {"csrftoken": "abc", "sessionid": "s3ss"})
    assert _ig_cookies("instaloader:me") == {"csrftoken": "abc", "sessionid": "s3ss"}


def test_missing_session_says_how_to_create_it(monkeypatch):
    _fake_session(monkeypatch, None)
    with pytest.raises(RuntimeError, match="reels-scrap login me"):
        _ig_cookies("instaloader:me")


def test_session_without_sessionid_is_rejected(monkeypatch):
    _fake_session(monkeypatch, {"csrftoken": "abc"})
    with pytest.raises(RuntimeError, match="sessionid"):
        _ig_cookies("instaloader:me")


def test_configured_session_wins_over_cookies_file():
    cfg = Config()
    cfg.auth.cookies_file = "cookies.txt"
    cfg.auth.instaloader_session = "me"
    assert browser_spec(cfg) == "instaloader:me"


def test_explicit_cookies_txt_override_disables_the_session():
    # enumerate and download must use one set of cookies, so the yt-dlp path
    # (which reads cfg.auth) has to drop the session too
    cfg = Config()
    cfg.auth.instaloader_session = "me"
    assert browser_spec(cfg, "other.txt") == "other.txt"
    assert cfg.auth.cookies_file == "other.txt"
    assert cfg.auth.instaloader_session == ""


def test_explicit_instaloader_override_reaches_download_path():
    cfg = Config()
    assert browser_spec(cfg, "instaloader:me") == "instaloader:me"
    assert cfg.auth.instaloader_session == "me"
