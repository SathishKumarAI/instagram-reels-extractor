"""M12: promoting a variant never loses a record, and a re-run respects the GPU guard."""

from __future__ import annotations

from fastapi.testclient import TestClient

import reels_scrap.api.app as appmod
from reels_scrap.models import Reel
from reels_scrap.promote import PROMOTED_FIELDS, promote

LOCAL = {  # the shape extract/vision.py:run_variant stores
    "backend": "local", "model": "reels-vision", "summary": "short one",
    "key_points": ["kp"], "on_screen_text": ["SALE"], "genre": "product", "tags": ["gadget"],
    "structured": {"price": "$20"},
    "facts": [{"text": "the gadget costs $20", "timestamp": 3.0, "frame": None}],
    "tokens": {"input": 9, "output": 4, "backend": "local", "model": "reels-vision"},
    "elapsed_s": 5.1, "frames": 8, "created_at": "2026-12-01T00:00:00+00:00",
}
CLAUDE = {**LOCAL, "backend": "claude-cli", "model": "claude-sonnet-4-6", "summary": "older run",
          "tokens": {"input": 1, "output": 1, "backend": "claude-cli", "model": "claude-sonnet-4-6"}}


def _reel(tmp_path) -> Reel:
    r = Reel.load(tmp_path / "data" / "AAA.json")
    r.key_points, r.tags, r.structured = ["claude kp"], ["homelab"], {"tool": "coolify"}
    r.tokens = {"input": 100, "output": 50, "cost_usd": 0.3,
                "backend": "claude-cli", "model": "claude-sonnet-4-6"}
    r.variants = {"claude-cli": CLAUDE, "local": LOCAL}
    return r


def test_promote_then_promote_back_restores_the_record_field_for_field(cfg, tmp_path):
    orig = _reel(tmp_path)
    once, prev = promote(orig, "local")
    assert once.summary == "short one" and once.facts[0].text == "the gadget costs $20"
    assert prev == "claude-cli-previous"          # the stored claude-cli arm is not overwritten
    assert once.variants["claude-cli"] == CLAUDE and "local" not in once.variants

    back, prev2 = promote(once, prev)
    assert prev2 == "local"
    assert back.model_dump() == orig.model_dump()
    assert back.variants["local"] == LOCAL       # run metadata (elapsed_s, frames) survived


def test_promote_moves_every_listed_field(cfg, tmp_path):
    once, _ = promote(_reel(tmp_path), "local")
    for k in PROMOTED_FIELDS:
        got = once.model_dump(mode="json")[k]
        want = LOCAL[k]
        if k == "tokens":
            got = {x: v for x, v in got.items() if x != "run"}
        assert got == want, k


def test_promote_endpoint_saves_and_unknown_variant_is_404(cfg, tmp_path):
    _reel(tmp_path).save(tmp_path / "data")
    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))
    assert client.post("/api/reels/AAA/promote", json={"variant": "nope"}).status_code == 404
    res = client.post("/api/reels/AAA/promote", json={"variant": "local"}).json()
    assert res["previous"] == "claude-cli-previous"
    assert Reel.load(tmp_path / "data" / "AAA.json").summary == "short one"


def test_rerun_on_a_busy_gpu_is_409_and_runs_nothing(cfg, tmp_path, monkeypatch):
    import reels_scrap.compare as cmp
    import reels_scrap.sources as sources

    ran = []
    monkeypatch.setattr(cmp, "cfg_for_backend", lambda b, base="config.yaml": cfg)
    monkeypatch.setattr(sources, "local_gpu_blockers", lambda c: ["ollama is holding gemma4:12b (9GB)"])
    monkeypatch.setattr(cmp, "compare_reel", lambda *a, **k: ran.append(a) or {})
    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))
    r = client.post("/api/reels/AAA/compare", json={"backends": ["local"]})
    assert r.status_code == 409 and "gemma4:12b" in r.json()["detail"]
    assert ran == []
