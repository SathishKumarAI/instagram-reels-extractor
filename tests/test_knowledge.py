import os

from fastapi.testclient import TestClient

import reels_scrap.api.app as appmod
from reels_scrap.knowledge import aggregate, build_knowledge, load_knowledge
from reels_scrap.models import Reel


def _age_all(cfg):
    """Push record mtimes into the past so the corpus signature is trusted (not racy)."""
    for p in cfg.data_dir.glob("*.json"):
        st = p.stat()
        os.utime(p, ns=(st.st_atime_ns, st.st_mtime_ns - 60_000_000_000))


def test_aggregates_by_genre(cfg):
    kb = build_knowledge(cfg)
    assert kb.total_reels == 2
    names = {t.name for t in kb.topics}
    assert {"educational", "product"} <= names
    edu = next(t for t in kb.topics if t.name == "educational")
    assert edu.reel_count == 1
    assert any("coolify" in f.text for f in edu.facts)
    assert "homelab" in edu.hashtags


def test_knowledge_is_cached(cfg):
    build_knowledge(cfg)
    assert (cfg.knowledge_dir / "knowledge.json").exists()
    kb = load_knowledge(cfg)  # reads cache, no rebuild
    assert kb.total_reels == 2


def test_stale_knowledge_rebuilds_when_a_reel_is_added(cfg):
    (cfg.data_dir / "BBB.json").unlink()
    _age_all(cfg)
    assert build_knowledge(cfg).total_reels == 1
    Reel(id="CCC", url="https://insta/reel/CCC/", genre="product").save(cfg.data_dir)
    _age_all(cfg)
    assert load_knowledge(cfg).total_reels == 2


def test_unchanged_corpus_does_not_rebuild(cfg, monkeypatch):
    _age_all(cfg)
    build_knowledge(cfg)
    calls = []
    real = aggregate.build_knowledge
    monkeypatch.setattr(aggregate, "build_knowledge", lambda c: calls.append(1) or real(c))
    assert load_knowledge(cfg).total_reels == 2
    assert load_knowledge(cfg).total_reels == 2
    assert calls == []


def test_get_knowledge_never_writes_post_rebuild_does(cfg, tmp_path):
    _age_all(cfg)
    build_knowledge(cfg)
    p = cfg.knowledge_dir / "knowledge.json"
    before = p.stat().st_mtime_ns
    client = TestClient(appmod.create_app(str(tmp_path / "config.yaml")))
    assert client.get("/api/knowledge?rebuild=true").json()["total_reels"] == 2
    assert p.stat().st_mtime_ns == before
    assert client.post("/api/knowledge/rebuild").json()["total_reels"] == 2
    assert p.stat().st_mtime_ns != before
