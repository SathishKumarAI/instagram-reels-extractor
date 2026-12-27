"""Incremental source poller: dedup diff, dead-letter exclusion, run state.

No network, no real pipeline — enumerate + run_pipeline + doc build are stubbed so
the test exercises the *data-engineering logic*: what counts as new, what gets
deduped, what lands in the dead-letter set, and how state carries forward.
"""
from __future__ import annotations

import json
from pathlib import Path

import pytest

from reels_scrap import sources
from reels_scrap.config import Config
from reels_scrap.sources import add_source, load_sources, poll_all


@pytest.fixture
def cfg(tmp_path: Path) -> Config:
    (tmp_path / "config.yaml").write_text(
        f"paths:\n  data_dir: {tmp_path/'data'}\n  output_dir: {tmp_path/'out'}\n"
    , encoding="utf-8")
    return Config.load(tmp_path / "config.yaml")


def _url(rid: str) -> str:
    return f"https://www.instagram.com/reel/{rid}/"


def _wire(monkeypatch, cfg, enumerate_ids, lands):
    """Stub enumerate → given ids; stub pipeline → only `lands` ids hit the pool."""
    monkeypatch.setattr(sources, "enumerate_source",
                        lambda src, browser="chrome": [_url(i) for i in enumerate_ids])

    def fake_pipeline(c, cfg_path, progress=None, refresh_index=True):
        urls = Path(c.source.urls_file).read_text(encoding="utf-8").split()
        for u in urls:
            rid = u.rstrip("/").rsplit("/", 1)[-1]
            if rid in lands:
                (c.data_dir / f"{rid}.json").write_text(json.dumps({"id": rid, "url": u}), encoding="utf-8")
        return [], None

    import reels_scrap.pipeline as pipe
    monkeypatch.setattr(pipe, "run_pipeline", fake_pipeline)
    # doc/index build is orthogonal here — no-op it
    from reels_scrap import docs
    monkeypatch.setattr(docs, "build_collection_doc", lambda c, m: (c.output_dir / f"{m.slug}.html", 0))
    monkeypatch.setattr(docs, "build_master_index", lambda c: c.output_dir / "index.html")


def test_add_source_is_idempotent(tmp_path):
    reg = tmp_path / "sources.json"
    url = "https://www.instagram.com/u/saved/topic-research/10000000000000001/"
    add_source(url, path=reg)
    add_source(url, path=reg)  # same url again
    rows = load_sources(reg)
    assert len(rows) == 1
    assert rows[0].name == "topic-research"  # slug derived from url
    assert rows[0].type == "collection"


def test_same_named_collections_disambiguated(tmp_path):
    reg = tmp_path / "sources.json"
    a = add_source("https://www.instagram.com/u/saved/ai/10000000000000003/", path=reg)
    b = add_source("https://www.instagram.com/u/saved/ai/10000000000000002/", path=reg)
    assert a.name == "ai" and b.name == "ai-2"      # unique names
    assert a.slug != b.slug                          # → distinct docs/manifests
    rows = load_sources(reg)
    assert len(rows) == 2
    # re-adding the first URL is still idempotent (no third entry)
    assert add_source("https://www.instagram.com/u/saved/ai/10000000000000003/", path=reg).name == "ai"
    assert len(load_sources(reg)) == 2


def test_dedup_and_dead_letter(cfg, tmp_path, monkeypatch):
    reg = tmp_path / "sources.json"
    add_source("https://www.instagram.com/u/saved/phd/10000000000000001/", path=reg)

    # AAA already downloaded; source currently has AAA, BBB, CCC
    (cfg.data_dir / "AAA.json").write_text(json.dumps({"id": "AAA"}), encoding="utf-8")
    # of the two new (BBB, CCC), only BBB downloads — CCC is a photo post → fails
    _wire(monkeypatch, cfg, enumerate_ids=["AAA", "BBB", "CCC"], lands={"BBB"})

    r1 = poll_all(cfg, "config.yaml", sources_file=reg, run_date="2026-07-02")[0]
    assert r1.current == 3
    assert r1.new == 2            # BBB + CCC (AAA deduped by pool)
    assert r1.skipped == 1        # AAA
    assert r1.ingested == 1       # only BBB landed
    assert r1.failed_ids == ["CCC"]  # CCC dead-lettered

    # state persisted the dead-letter set
    state = json.loads((cfg.output_dir / "sources_state.json").read_text(encoding="utf-8"))
    assert set(state["phd"]["failed_ids"]) == {"CCC"}

    # second run: nothing changed upstream → CCC is excluded, truly idempotent
    r2 = poll_all(cfg, "config.yaml", sources_file=reg, run_date="2026-07-03")[0]
    assert r2.new == 0
    assert r2.skipped == 3        # AAA+BBB (pool) + CCC (dead)
    assert r2.ingested == 0


def test_retry_failed_reattempts_dead(cfg, tmp_path, monkeypatch):
    reg = tmp_path / "sources.json"
    add_source("https://www.instagram.com/u/saved/phd/10000000000000001/", path=reg)
    _wire(monkeypatch, cfg, enumerate_ids=["CCC"], lands=set())

    poll_all(cfg, "config.yaml", sources_file=reg, run_date="2026-07-02")  # CCC → dead
    # now CCC becomes downloadable and we retry
    _wire(monkeypatch, cfg, enumerate_ids=["CCC"], lands={"CCC"})
    r = poll_all(cfg, "config.yaml", sources_file=reg, run_date="2026-07-03",
                 retry_failed=True)[0]
    assert r.new == 1 and r.ingested == 1
    state = json.loads((cfg.output_dir / "sources_state.json").read_text(encoding="utf-8"))
    assert state["phd"]["failed_ids"] == []  # cleared


def test_no_op_sync_does_not_rewrite_the_collection_doc(cfg, tmp_path, monkeypatch):
    """A nightly sync with nothing new rewrote every collection doc (~100 MB, audit #13)."""
    import os

    from reels_scrap import docs

    real_build = docs.build_collection_doc
    reg = tmp_path / "sources.json"
    add_source("https://www.instagram.com/u/saved/phd/10000000000000001/", path=reg)
    for rid in ("AAA", "BBB"):
        (cfg.data_dir / f"{rid}.json").write_text(json.dumps({"id": rid}), encoding="utf-8")
    _wire(monkeypatch, cfg, enumerate_ids=["AAA", "BBB"], lands=set())
    builds = []
    monkeypatch.setattr(docs, "build_collection_doc",
                        lambda c, m: builds.append(m.slug) or real_build(c, m))

    def sync(**kw):
        return poll_all(cfg, "config.yaml", sources_file=reg, run_date="2026-07-02", **kw)[0]

    doc = Path(sync().doc)
    assert builds == ["phd"] and doc.exists()           # first run renders it
    before = doc.stat().st_mtime_ns
    assert Path(sync().doc) == doc                       # no-op run: same path reported ...
    assert doc.stat().st_mtime_ns == before and builds == ["phd"]   # ... and not rewritten

    sync(rebuild_docs=True)                              # the flag forces it
    assert len(builds) == 2
    later = doc.stat().st_mtime + 10                     # a repair pass re-saved a record
    os.utime(cfg.data_dir / "AAA.json", (later, later))
    sync()
    assert len(builds) == 3
    _wire(monkeypatch, cfg, enumerate_ids=["AAA", "BBB", "CCC"], lands={"CCC"})
    monkeypatch.setattr(docs, "build_collection_doc",
                        lambda c, m: builds.append(m.slug) or real_build(c, m))
    os.utime(cfg.data_dir / "AAA.json", (before / 1e9, before / 1e9))
    assert sync().ingested == 1 and len(builds) == 4     # new member: rebuilt
