"""B2.1: the cached corpus loader never answers with a stale or deleted record."""

from __future__ import annotations

import os

import pytest

from reels_scrap import corpus
from reels_scrap.config import Config
from reels_scrap.models import Reel


@pytest.fixture
def cfg(tmp_path):
    (tmp_path / "config.yaml").write_text(
        f"paths:\n  data_dir: {tmp_path/'data'}\n  output_dir: {tmp_path/'out'}\n", encoding="utf-8")
    c = Config.load(tmp_path / "config.yaml")
    for rid in ("AAA", "BBB"):
        Reel(id=rid, url=f"https://ig/{rid}", title=rid, summary="old").save(c.data_dir)
    return c


def _age(p, seconds=60):
    """Push a file's mtime into the past, so its stat key is trusted and cached."""
    st = p.stat()
    os.utime(p, ns=(st.st_atime_ns, st.st_mtime_ns - seconds * 1_000_000_000))


def _age_all(cfg):
    for p in cfg.data_dir.glob("*.json"):
        _age(p)


def test_unchanged_files_are_parsed_once(cfg, monkeypatch):
    _age_all(cfg)
    first = corpus.load_reels(cfg)
    monkeypatch.setattr(Reel, "load", classmethod(lambda cls, p: pytest.fail(f"re-parsed {p}")))
    assert [r.id for r in corpus.load_reels(cfg)] == ["AAA", "BBB"]
    assert corpus.load_reels(cfg)[0] is first[0]


def test_an_edited_record_is_reloaded_on_the_next_call(cfg):
    _age_all(cfg)
    corpus.load_reels(cfg)
    Reel(id="AAA", url="https://ig/AAA", title="AAA", summary="new").save(cfg.data_dir)
    assert corpus.load_reels(cfg)[0].summary == "new"


def test_a_same_size_rewrite_in_the_same_tick_is_not_missed(cfg):
    # "old" -> "neu": same size; mtime may not move within one clock tick. The
    # racy guard re-reads any file younger than RACY_NS, so this cannot go stale.
    corpus.load_reels(cfg)
    Reel(id="AAA", url="https://ig/AAA", title="AAA", summary="neu").save(cfg.data_dir)
    assert corpus.load_reels(cfg)[0].summary == "neu"


def test_a_deleted_record_is_gone(cfg):
    _age_all(cfg)
    corpus.load_reels(cfg)
    (cfg.data_dir / "AAA.json").unlink()
    assert [r.id for r in corpus.load_reels(cfg)] == ["BBB"]


def test_signature_changes_when_a_record_changes(cfg):
    _age_all(cfg)
    sig, _ = corpus.corpus(cfg)
    assert corpus.corpus(cfg)[0] == sig
    p = Reel(id="AAA", url="https://ig/AAA", title="AAA", summary="changed").save(cfg.data_dir)
    _age(p, 30)
    assert corpus.corpus(cfg)[0] != sig
