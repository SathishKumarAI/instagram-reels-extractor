"""J8: a failed reel keeps its reason, shows in a list, and can be retried or dismissed.

Before 2027-01 the dead-letter kept bare ids, although the docs said "with a reason".
"""

from __future__ import annotations

import json

from fastapi.testclient import TestClient

import reels_scrap.api.app as appmod
from reels_scrap import sources as srcmod
from reels_scrap.deadletter import UNKNOWN_REASON, dead_letter, resolve_dead
from reels_scrap.sources import Source, SourceResult, load_state, save_sources, save_state


def _poll_with(monkeypatch, cfg, tmp_path, result_for):
    """Run poll_all over one source with poll_source stubbed; returns the dead set it was given."""
    given = {}

    def fake_poll(cfg, src, config_path, browser, build_docs, rebuild_docs, run_date, dead):
        given["dead"] = set(dead)
        return result_for(src)

    monkeypatch.setattr(srcmod, "poll_source", fake_poll)
    path = tmp_path / "sources.json"
    save_sources([Source(name="ai", url="https://www.instagram.com/u/saved/ai/1/")], path)
    srcmod.poll_all(cfg, "<test>", sources_file=path, build_docs=False, run_date="2027-01-02")
    return given["dead"]


def _failing(reason="ERROR: HTTP Error 404: Not Found"):
    def result_for(src):
        r = SourceResult(name=src.name, slug=src.slug, current=1, new=1, new_ids=["DEAD1"])
        r.failed = {"DEAD1": {"reason": reason, "url": "https://www.instagram.com/reel/DEAD1/"}}
        r.failed_ids = ["DEAD1"]
        return r
    return result_for


def test_sync_failure_keeps_its_reason_and_url(cfg, tmp_path, monkeypatch):
    _poll_with(monkeypatch, cfg, tmp_path, _failing())
    s = load_state(cfg.output_dir)["ai"]
    assert s["failed_ids"] == ["DEAD1"]
    assert s["failed"]["DEAD1"] == {"reason": "ERROR: HTTP Error 404: Not Found",
                                    "url": "https://www.instagram.com/reel/DEAD1/",
                                    "at": "2027-01-02"}


def test_long_reason_is_cut_to_300_chars(cfg, tmp_path, monkeypatch):
    _poll_with(monkeypatch, cfg, tmp_path, _failing("x" * 5000))
    assert len(load_state(cfg.output_dir)["ai"]["failed"]["DEAD1"]["reason"]) == 300


def test_old_id_only_state_reads_as_unknown_reason(cfg):
    save_state(cfg.output_dir, {"ai": {"failed_ids": ["OLD1"]}})
    [row] = dead_letter(cfg.output_dir)
    assert row["id"] == "OLD1" and row["source"] == "ai"
    assert row["reason"] == UNKNOWN_REASON


def test_dismissed_id_is_skipped_by_the_next_sync_even_with_retry_failed(cfg, tmp_path, monkeypatch):
    _poll_with(monkeypatch, cfg, tmp_path, _failing())
    resolve_dead(cfg.output_dir, "ai", "DEAD1", dismiss=True)
    assert dead_letter(cfg.output_dir) == []

    def nothing(src):
        return SourceResult(name=src.name, slug=src.slug)

    dead =_poll_with(monkeypatch, cfg, tmp_path, nothing)
    assert "DEAD1" in dead
    assert load_state(cfg.output_dir)["ai"]["dismissed"] == ["DEAD1"]


def test_failed_retry_updates_the_reason_and_keeps_the_entry(cfg):
    save_state(cfg.output_dir, {"ai": {"failed_ids": ["OLD1"]}})
    resolve_dead(cfg.output_dir, "ai", "OLD1", reason="HTTP Error 429")
    [row] = dead_letter(cfg.output_dir)
    assert row["reason"] == "HTTP Error 429"


def _client(tmp_path):
    return TestClient(appmod.create_app(str(tmp_path / "config.yaml")))


def test_api_lists_and_dismisses(cfg, tmp_path):
    save_state(cfg.output_dir, {"ai": {"failed_ids": ["OLD1"], "failed": {
        "OLD1": {"reason": "private", "url": "https://www.instagram.com/reel/OLD1/", "at": "2027-01-01"}}}})
    c = _client(tmp_path)
    assert [r["id"] for r in c.get("/api/dead-letter").json()] == ["OLD1"]
    assert c.post("/api/dead-letter/ai/NOPE/dismiss").status_code == 404
    assert c.post("/api/dead-letter/ai/OLD1/dismiss").json() == {"dismissed": "OLD1"}
    assert c.get("/api/dead-letter").json() == []


def test_api_retry_clears_on_success_and_records_reason_on_failure(cfg, tmp_path, monkeypatch):
    from reels_scrap.api.routes import sync as syncroutes
    from reels_scrap.models import Reel
    from reels_scrap.observability import RunReport

    save_state(cfg.output_dir, {"ai": {"failed_ids": ["OK1", "BAD1"]}})

    def fake_ingest(config_path, url):
        rep = RunReport(started_at="", config_path="", source_type="urls")
        if "OK1" in url:
            Reel(id="OK1", url=url, title="t").save(cfg.data_dir)
            rep.reel("OK1", url).mark("ingest", "ok")
        else:
            rep.reel("BAD1", url).mark("ingest", "error", "login required")
        return rep

    monkeypatch.setattr(syncroutes, "_ingest_one", fake_ingest)
    c = _client(tmp_path)
    assert c.post("/api/dead-letter/ai/OK1/retry").json() == {"ok": True, "id": "OK1"}
    bad = c.post("/api/dead-letter/ai/BAD1/retry").json()
    assert bad == {"ok": False, "id": "BAD1", "reason": "login required"}
    rows = c.get("/api/dead-letter").json()
    assert [(r["id"], r["reason"]) for r in rows] == [("BAD1", "login required")]
    json.dumps(rows)  # the list must stay JSON-serialisable for the UI
