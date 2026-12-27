"""E2: an exact name finds its reel even when the dense vectors cannot tell reels apart.

The fake embedder gives every text nearly the same vector, the worst case for dense.
"""

from __future__ import annotations

import pytest

from reels_scrap import search as S
from reels_scrap.config import Config
from reels_scrap.models import Fact, Reel


@pytest.fixture
def cfg(tmp_path, monkeypatch):
    import numpy as np

    (tmp_path / "config.yaml").write_text(
        f"paths:\n  data_dir: {tmp_path/'data'}\n  output_dir: {tmp_path/'out'}\n", encoding="utf-8")
    c = Config.load(tmp_path / "config.yaml")
    monkeypatch.setattr(S, "_embed", lambda texts: np.array(
        [[1.0, 0.001 * (len(t) % 7)] for t in texts], dtype="float32"))
    S._LEXICAL.clear()
    for rid, summary, transcript in [
        ("AAA", "Cooking pasta at home", ""),
        ("BBB", "A video editing workflow", "first install ffmpeg then run the script"),
        ("CCC", "Model news this week", "gpt-4o beats the old model on c++ tasks"),
    ]:
        Reel(id=rid, url=f"https://ig/{rid}", title=rid, summary=summary,
             transcript_text=transcript, facts=[Fact(text=f"{rid} fact")]).save(c.data_dir)
    S.build_index(c)
    return c


def test_exact_name_in_the_transcript_ranks_its_reel_first(cfg):
    assert S.search(cfg, "ffmpeg", k=3)[0]["reel_id"] == "BBB"


def test_tokens_keep_names_with_punctuation_whole():
    assert S.tokens("Try GPT-4o, C++ and node.js.") == ["try", "gpt-4o", "c++", "and", "node.js"]


def test_lexical_mode_returns_nothing_for_an_unknown_word(cfg):
    assert S.search(cfg, "zzqx", mode="lexical") == []


def test_hybrid_still_returns_dense_results_when_no_word_matches(cfg):
    assert len(S.search(cfg, "zzqx", k=2)) == 2


def test_score_stays_the_cosine_whatever_ranked_the_row(cfg):
    dense = {r["reel_id"] + r["kind"]: r["score"] for r in S.search(cfg, "gpt-4o", k=6, mode="dense")}
    for r in S.search(cfg, "gpt-4o", k=6):
        assert r["score"] == pytest.approx(dense[r["reel_id"] + r["kind"]])


def test_lexical_index_is_rebuilt_when_the_index_file_changes(cfg):
    S.search(cfg, "ffmpeg")
    first = S._LEXICAL["bm25"]
    Reel(id="DDD", url="https://ig/DDD", title="DDD", summary="uses whisperx",
         facts=[]).save(cfg.data_dir)
    S.build_index(cfg)
    assert S.search(cfg, "whisperx", k=1, mode="lexical")[0]["reel_id"] == "DDD"
    assert S._LEXICAL["bm25"] is not first


def test_lexical_finds_a_new_word_after_a_record_edit_without_reindexing(cfg):
    """B-F6: a tag rename or promote rewrites the record, not the index."""
    S.search(cfg, "ffmpeg")
    r = Reel.load(cfg.data_dir / "AAA.json")
    r.transcript_text = "now with kubeflow"
    r.save(cfg.data_dir)
    assert S.search(cfg, "kubeflow", k=1, mode="lexical")[0]["reel_id"] == "AAA"


def test_index_files_are_read_once_while_unchanged(cfg, monkeypatch):
    import os

    import numpy as np

    for p in (S.index_path(cfg), S.meta_path(cfg)):    # older than the racy window
        st = p.stat()
        os.utime(p, ns=(st.st_atime_ns, st.st_mtime_ns - 60_000_000_000))
    S._INDEX.clear()
    S.search(cfg, "ffmpeg", mode="dense")
    monkeypatch.setattr(np, "load", lambda *a, **k: pytest.fail("index re-read"))
    assert S.search(cfg, "ffmpeg", mode="dense")


def test_unknown_mode_is_refused(cfg):
    with pytest.raises(ValueError):
        S.search(cfg, "x", mode="fuzzy")
