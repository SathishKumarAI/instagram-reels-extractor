"""M11: one function decides thin / ok / rich, and both the grid and the reader get it."""

from __future__ import annotations

from fastapi.testclient import TestClient

import reels_scrap.api.app as appmod
from reels_scrap.api.deps import RICH_MIN_SCORE, THIN_MAX_SCORE, quality
from reels_scrap.models import Fact, Reel


def _reel(facts: int, filled: int, summary: str = "s", empty: int = 0) -> Reel:
    structured = {f"k{i}": "v" for i in range(filled)} | {f"e{i}": [] for i in range(empty)}
    return Reel(id="X", url="u", summary=summary, structured=structured,
                facts=[Fact(text=f"f{i}") for i in range(facts)])


def test_quality_thresholds_sit_on_the_score_boundaries():
    assert quality(_reel(THIN_MAX_SCORE - 2, 2))[0] == "thin"
    assert quality(_reel(THIN_MAX_SCORE - 1, 2))[0] == "ok"
    assert quality(_reel(RICH_MIN_SCORE - 3, 2))[0] == "ok"
    assert quality(_reel(RICH_MIN_SCORE - 2, 2))[0] == "rich"


def test_quality_ignores_empty_structured_keys_and_a_missing_summary_is_thin():
    # empty keys are the schema talking, not the model finding something
    assert quality(_reel(6, 1, empty=5))[0] == "thin"
    assert quality(_reel(20, 5, summary="  "))[0] == "thin"
    assert quality(_reel(6, 1, empty=5))[1] == "6 facts, 1/6 structured fields, summary"


def test_quality_reaches_the_grid_and_the_reader(cfg, tmp_path):
    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))
    rows = {r["id"]: r for r in client.get("/api/reels").json()}
    assert rows["AAA"]["quality"] == "thin" and "1 facts" in rows["AAA"]["quality_why"]
    assert client.get("/api/reels/AAA").json()["quality"] == "thin"
