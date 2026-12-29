"""M8: hand tags live in annotations.json, never on the model-written record."""

from __future__ import annotations

from fastapi.testclient import TestClient

import reels_scrap.api.app as appmod
from reels_scrap.models import Reel
from reels_scrap.userstate import annotate, clean_tags


def test_hand_tags_are_trimmed_lowercased_capped_and_unique():
    raw = ["  Later ", "later", "", "x" * 60, *[f"t{i}" for i in range(30)]]
    out = clean_tags(raw)
    assert out[0] == "later"
    assert out[1] == "x" * 40
    assert len(out) == 20 and len(set(out)) == 20


def test_hand_tags_patch_keeps_flags_and_note(tmp_path):
    annotate(tmp_path, "AAA", {"starred": True, "note": "n"})
    cur = annotate(tmp_path, "AAA", {"tags": ["Try"]})
    assert cur == {"starred": True, "note": "n", "tags": ["try"]}


def test_hand_tags_never_touch_the_record_and_reach_the_grid(cfg, tmp_path):
    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))
    assert client.post("/api/reels/AAA/annotate", json={"tags": ["Buy", "buy"]}).json()["tags"] == ["buy"]

    # the record is model output; a re-extraction would overwrite a tag stored there
    assert Reel.load(tmp_path / "data" / "AAA.json").tags == []
    rows = {r["id"]: r for r in client.get("/api/reels").json()}
    assert rows["AAA"]["hand_tags"] == ["buy"]
    assert rows["BBB"]["hand_tags"] == []
    assert client.get("/api/reels/AAA").json()["annotation"]["tags"] == ["buy"]


def test_saved_view_keeps_the_hand_tag_filter(cfg, tmp_path):
    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))
    client.post("/api/views", json={"name": "to buy", "filters": {"hand_tag": "buy", "tag": ""}})
    assert client.get("/api/views").json()[0]["filters"]["hand_tag"] == "buy"


def test_removing_the_last_hand_tag_leaves_the_annotation_as_it_was(tmp_path):
    # the browser QA run (2026-12-28) found {'read': True} became {'read': True, 'tags': []}
    from reels_scrap.userstate import load_annotations

    annotate(tmp_path, "AAA", {"read": True})
    annotate(tmp_path, "AAA", {"tags": ["qa-test"]})
    annotate(tmp_path, "AAA", {"tags": []})
    assert load_annotations(tmp_path)["AAA"] == {"read": True}
