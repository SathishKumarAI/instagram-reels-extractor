"""M10: /api/stats splits cost per model, so a mixed corpus is not one blended number."""

from __future__ import annotations

from fastapi.testclient import TestClient

import reels_scrap.api.app as appmod
from reels_scrap.models import Reel


def _tokens(tmp_path, rid, tokens):
    r = Reel.load(tmp_path / "data" / f"{rid}.json")
    r.tokens = tokens
    r.save(tmp_path / "data")


def test_cost_per_model_uses_real_cost_then_estimate_and_local_is_free(cfg, tmp_path):
    _tokens(tmp_path, "AAA", {"input": 1_000_000, "output": 0, "backend": "local", "model": "reels-vision"})
    _tokens(tmp_path, "BBB", {"input": 10, "output": 5, "cost_usd": 0.5,
                              "backend": "claude-cli", "model": "claude-sonnet-4-6"})
    Reel(id="CCC", url="u", summary="s",
         tokens={"input": 1_000_000, "output": 0}).save(tmp_path / "data")

    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))
    rows = {m["model"]: m for m in client.get("/api/stats").json()["by_model"]}
    assert rows["reels-vision"]["cost_usd"] == 0.0           # local priced at $0, not sonnet
    assert rows["reels-vision"]["backend"] == "local"
    assert rows["claude-sonnet-4-6"]["cost_usd"] == 0.5      # the CLI's real number wins
    # no tokens.model: own row, estimated at the pre-provenance default (sonnet $3/1M in)
    assert rows["(no provenance)"]["cost_usd"] == 3.0
    assert sum(m["reels"] for m in rows.values()) == 3


def test_new_default_does_not_reprice_stored_records(cfg, tmp_path):
    # cfg runs on the new default (claude-haiku-5-5); old work keeps its old rate
    _tokens(tmp_path, "AAA", {"input": 1_000_000, "output": 0, "model": "claude-sonnet-4-6"})
    _tokens(tmp_path, "BBB", {"input": 1_000_000, "output": 1_000_000, "model": "claude-haiku-5-5"})
    Reel(id="CCC", url="u", summary="s",
         tokens={"input": 1_000_000, "output": 0}).save(tmp_path / "data")

    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))
    rows = {m["model"]: m for m in client.get("/api/stats").json()["by_model"]}
    assert rows["claude-sonnet-4-6"]["cost_usd"] == 3.0     # sonnet $3/1M in, as before
    assert rows["claude-haiku-5-5"]["cost_usd"] == 0.6      # $0.10 in + $0.50 out
    assert rows["(no provenance)"]["cost_usd"] == 3.0       # pre-provenance: sonnet era
