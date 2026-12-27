"""The sidebar's What's new reads CHANGELOG.md, so the running version must have a section."""

from __future__ import annotations

from fastapi.testclient import TestClient

import reels_scrap.api.app as appmod
from reels_scrap import __version__
from reels_scrap.changelog import section

SAMPLE = """# Changelog

## v0.2.0 (2027-02-01)

Newer.

## v0.1.0 (2026-12-28)

First **tagged** version.

### Added

| PR | Change |
|---|---|
| #21 | `auth.instaloader_session` |
| #22 | import, **no login** |

Note under the table.

### Known gaps

| Gap | Where |
|---|---|
| sync blocked | `STATUS.md` |
"""


def test_one_version_section_parses_into_intro_and_tables():
    s = section("0.1.0", SAMPLE)
    assert (s["version"], s["date"], s["intro"]) == ("0.1.0", "2026-12-28", ["First tagged version."])
    added, gaps = s["sections"]
    assert added["title"] == "Added" and added["header"] == ["PR", "Change"]
    assert added["rows"] == [["#21", "auth.instaloader_session"], ["#22", "import, no login"]]
    assert added["text"] == ["Note under the table."]
    assert gaps["rows"] == [["sync blocked", "STATUS.md"]]


def test_parsing_stops_at_the_next_version():
    assert section("0.2.0", SAMPLE)["intro"] == ["Newer."]


def test_unknown_version_is_none():
    assert section("9.9.9", SAMPLE) is None


def test_running_version_has_a_changelog_section():
    # a version bump without a CHANGELOG.md entry would leave What's new empty
    s = section(__version__)
    assert s is not None and s["sections"], f"CHANGELOG.md has no section for v{__version__}"


def test_version_endpoint(cfg, tmp_path):
    body = TestClient(appmod.create_app(str(tmp_path / "config.yaml"))).get("/api/version").json()
    assert body["version"] == __version__
    assert body["changelog"]["version"] == __version__
