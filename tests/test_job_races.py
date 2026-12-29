"""One background job of each kind at a time, and no lost or half-written user state.

Catches COD-736: `POST /api/sync` checked `running`, ran ~120 ms of validation (an
`ollama list` subprocess), then set it. Ten clicks in that window started ten sync
threads, which means parallel Instagram calls. Compare and discover had the same
check-then-set shape. Catches COD-179: `annotate()` was an unlocked
read-modify-write, so a bulk archive kept only some of its flags.
"""
from __future__ import annotations

import json
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import reels_scrap.api.app as appmod
from reels_scrap import userstate
from reels_scrap.api.routes import compare as compare_routes
from reels_scrap.api.routes import discover as discover_routes
from reels_scrap.api.routes import sync as sync_routes

N = 10


@pytest.fixture()
def release():
    """Stub jobs block on this event so `running` stays true while the POSTs race."""
    ev = threading.Event()
    yield ev
    ev.set()
    time.sleep(0.05)  # let the stub jobs finish before the next test resets state
    sync_routes._SYNC["running"] = False
    compare_routes._BATCH["running"] = False
    discover_routes._DISCOVER["running"] = False


@pytest.fixture()
def tight_switching():
    """Switch threads often, so a check-then-set window is hit if it exists."""
    old = sys.getswitchinterval()
    sys.setswitchinterval(1e-6)
    yield
    sys.setswitchinterval(old)


def _race(client: TestClient, url: str, body: dict) -> list[int]:
    gate = threading.Barrier(N)

    def post(_):
        gate.wait()
        return client.post(url, json=body).status_code

    with ThreadPoolExecutor(N) as ex:
        return list(ex.map(post, range(N)))


def _stub_sync(monkeypatch, release, started: list):
    import reels_scrap.ingest.collection as collection
    import reels_scrap.modelreg as modelreg
    import reels_scrap.sources as sources

    def slow_status():
        time.sleep(0.12)  # the real `ollama list` subprocess takes about this long
        return []

    def fake_poll_all(*a, **k):
        started.append(1)
        release.wait(5)
        return []

    monkeypatch.setattr(modelreg, "status", slow_status)
    monkeypatch.setattr(collection, "auth_blockers", lambda spec: [])
    monkeypatch.setattr(collection, "browser_spec", lambda c, b=None: "cookies.txt")
    monkeypatch.setattr(sources, "poll_all", fake_poll_all)


def test_ten_sync_posts_start_one_sync(cfg, tmp_path, monkeypatch, release):
    started: list = []
    _stub_sync(monkeypatch, release, started)
    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))

    codes = _race(client, "/api/sync", {"backend": "claude-cli"})
    time.sleep(0.2)

    assert sorted(codes) == [200] + [409] * (N - 1), codes
    assert len(started) == 1


def test_failed_sync_validation_does_not_block_the_next_sync(cfg, tmp_path, monkeypatch, release):
    started: list = []
    _stub_sync(monkeypatch, release, started)
    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))

    assert client.post("/api/sync", json={"backend": "no-such-model"}).status_code == 400
    assert sync_routes._SYNC["running"] is False
    assert client.post("/api/sync", json={"backend": "claude-cli"}).status_code == 200


def _stub_compare(monkeypatch, release, started: list):
    import reels_scrap.compare as compare_mod

    real_load = compare_routes.Reel.load.__func__

    def slow_load(cls, path):
        time.sleep(0.05)  # the `only_missing` scan reads every record from disk
        return real_load(cls, path)

    def fake_compare_reel(*a, **k):
        started.append(1)
        release.wait(5)

    monkeypatch.setattr(compare_routes.Reel, "load", classmethod(slow_load))
    monkeypatch.setattr(compare_mod, "compare_reel", fake_compare_reel)


def test_ten_batch_compare_posts_start_one_batch(cfg, tmp_path, monkeypatch, release):
    started: list = []
    _stub_compare(monkeypatch, release, started)
    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))

    codes = _race(client, "/api/compare/batch", {"n": 2, "backends": ["claude-cli"]})
    time.sleep(0.2)

    assert sorted(codes) == [200] + [409] * (N - 1), codes
    assert len(started) == 1


def test_empty_batch_compare_does_not_block_the_next_batch(cfg, tmp_path, monkeypatch, release):
    started: list = []
    _stub_compare(monkeypatch, release, started)
    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))
    for p in Path(cfg.data_dir).glob("*.json"):
        rec = json.loads(p.read_text(encoding="utf-8"))
        rec["variants"] = {"claude-cli": {}}
        p.write_text(json.dumps(rec), encoding="utf-8")

    r = client.post("/api/compare/batch", json={"backends": ["claude-cli"]})
    assert r.status_code == 409 and "nothing left" in r.json()["detail"]
    assert compare_routes._BATCH["running"] is False
    r = client.post("/api/compare/batch", json={"backends": ["claude-cli"],
                                                "only_missing": False})
    assert r.status_code == 200


def test_batch_compare_on_a_busy_gpu_is_409_and_runs_nothing(cfg, tmp_path, monkeypatch, release):
    """COD-735: the batch skipped the GPU guard one-reel compare has, so a local arm
    started onto a busy card and every reel died on the 240s read timeout."""
    import reels_scrap.compare as compare_mod
    from reels_scrap import modelreg
    from reels_scrap.config import Config

    local = Config.load(tmp_path / "config.yaml")
    local.extract.vision_backend = "local"
    local.extract.vision_local.model = "reels-vision"
    local.extract.vision_local.base_url = "http://127.0.0.1:11434/v1"
    monkeypatch.setattr(compare_mod, "cfg_for_backend", lambda b, base="config.yaml": local)
    monkeypatch.delenv("REELS_IGNORE_GPU", raising=False)
    monkeypatch.setattr(modelreg, "resident_models", lambda: [("gemma4:12b", "8.1 GB", "100% GPU")])
    monkeypatch.setattr(modelreg, "gpu_state", lambda: (13.2, 15.9, 92))
    started: list = []
    _stub_compare(monkeypatch, release, started)
    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))

    r = client.post("/api/compare/batch", json={"backends": ["local"]})
    assert r.status_code == 409 and "gemma4:12b" in r.json()["detail"]
    assert compare_routes._BATCH["running"] is False
    assert started == []

    monkeypatch.setenv("REELS_IGNORE_GPU", "1")     # the same override sync honours
    assert client.post("/api/compare/batch", json={"backends": ["local"]}).status_code == 200


def test_ten_discover_posts_start_one_run(cfg, tmp_path, monkeypatch, release, tight_switching):
    import reels_scrap.discover as discover_mod

    started: list = []

    def fake_discover(*a, **k):
        started.append(1)
        release.wait(5)
        return {}

    monkeypatch.setattr(discover_mod, "discover", fake_discover)
    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))

    codes = _race(client, "/api/discover/run", {})
    time.sleep(0.2)

    assert sorted(codes) == [200] + [409] * (N - 1), codes
    assert len(started) == 1


def test_bulk_annotate_keeps_every_flag(tmp_path):
    """The UI's bulk archive sends one POST per selected reel, all at once."""
    ids = [f"R{i:03d}" for i in range(200)]
    with ThreadPoolExecutor(32) as ex:
        list(ex.map(lambda i: userstate.annotate(tmp_path, i, {"archived": True}), ids))

    kept = userstate.load_annotations(tmp_path)
    assert sum(1 for i in ids if kept.get(i, {}).get("archived")) == 200


def test_views_survive_concurrent_saves(tmp_path):
    names = [f"v{i}" for i in range(100)]
    with ThreadPoolExecutor(32) as ex:
        list(ex.map(lambda n: userstate.save_view(tmp_path, n, {}), names))

    assert {v["name"] for v in userstate.load_views(tmp_path)} == set(names)


def test_a_crash_mid_write_leaves_the_old_file(tmp_path, monkeypatch):
    userstate.annotate(tmp_path, "AAA", {"starred": True})
    userstate.save_view(tmp_path, "mine", {"genre": "x"})
    before_ann = (tmp_path / userstate.ANNOTATIONS).read_text(encoding="utf-8")
    before_views = (tmp_path / userstate.VIEWS).read_text(encoding="utf-8")

    def torn_write(self, text, encoding=None, **k):
        with open(self, "w", encoding=encoding) as f:
            f.write(text[: len(text) // 2])
        raise OSError("disk full")

    monkeypatch.setattr(Path, "write_text", torn_write)
    with pytest.raises(OSError):
        userstate.annotate(tmp_path, "BBB", {"read": True})
    with pytest.raises(OSError):
        userstate.save_view(tmp_path, "other", {})
    with pytest.raises(OSError):
        userstate.delete_view(tmp_path, "mine")
    monkeypatch.undo()

    assert (tmp_path / userstate.ANNOTATIONS).read_text(encoding="utf-8") == before_ann
    assert (tmp_path / userstate.VIEWS).read_text(encoding="utf-8") == before_views
    assert sorted(p.name for p in tmp_path.iterdir()) == [userstate.ANNOTATIONS, userstate.VIEWS]
