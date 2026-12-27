"""Enumerate a public Instagram profile into video-reel URLs.

Owns: the profile handle parser and the paged web-API walk of one user's feed,
with the 429 backoff. Does not own: which source types exist or how a sync
dedups and ingests what this returns (`../sources.py`), or saved collections
(`collection.py`). `RateLimited` stays in `../sources.py`, where callers import it.
"""
from __future__ import annotations

from ..observability import log
from ..sources import RateLimited


def _profile_username(url: str) -> str:
    """Pull the handle from a profile URL: .../instagram.com/some_creator/ -> some_creator."""
    import re

    m = re.search(r"instagram\.com/([^/?#]+)", url)
    return (m.group(1) if m else url).strip("/@")


def _enumerate_profile(username: str, limit: int, browser: str = "chrome") -> list[str]:
    """List a public profile's video-reel URLs via the web API + your browser session.

    Anonymous access is 403-blocked by IG, so this reuses your logged-in cookies (the
    same approach as saved collections). Scraping another account is a ToS gray area;
    use sparingly. Raises on network/blocked responses; the caller records it as error.
    """
    import time

    import requests

    from .collection import IG_APP_ID, UA, _ig_cookies

    cookies = _ig_cookies(browser)
    s = requests.Session()
    s.cookies.update(cookies)
    s.headers.update({
        "User-Agent": UA, "X-IG-App-ID": IG_APP_ID,
        "X-CSRFToken": cookies.get("csrftoken", ""),
        "X-Requested-With": "XMLHttpRequest", "Referer": "https://www.instagram.com/",
    })
    # 1. resolve username -> numeric user id
    # 429 is IG throttling, not a broken source: back off and try again a couple
    # of times before giving up for this run. Never parallelise these calls.
    for attempt in range(3):
        r = s.get("https://www.instagram.com/api/v1/users/web_profile_info/",
                  params={"username": username}, timeout=30)
        if r.status_code != 429:
            break
        if attempt < 2:
            wait = 30 * (attempt + 1)
            log.warning("profile %s rate-limited (429) — waiting %ds", username, wait)
            time.sleep(wait)
    if r.status_code == 429:
        raise RateLimited(f"profile lookup rate-limited (429) for {username!r}")
    if r.status_code != 200:
        raise RuntimeError(f"profile lookup HTTP {r.status_code} for {username!r}")
    uid = r.json()["data"]["user"]["id"]

    # 2. page the user feed, keep video reels only
    urls: list[str] = []
    seen: set[str] = set()
    max_id: str | None = None
    while len(urls) < limit:
        params = {"count": 33}
        if max_id:
            params["max_id"] = max_id
        fr = s.get(f"https://www.instagram.com/api/v1/feed/user/{uid}/", params=params, timeout=30)
        if fr.status_code != 200:
            raise RuntimeError(f"profile feed HTTP {fr.status_code} for {username!r}")
        data = fr.json()
        for it in data.get("items", []):
            m = it.get("media", it)
            code = m.get("code")
            if code and code not in seen and m.get("media_type") == 2:  # 2 = video
                seen.add(code)
                urls.append(f"https://www.instagram.com/reel/{code}/")
        if not data.get("more_available") or not data.get("next_max_id"):
            break
        max_id = data["next_max_id"]
        time.sleep(1.0)
    return urls[:limit]
