"""Sync tab data: the pipeline stage is read back out of run.log."""

from __future__ import annotations

from reels_scrap.api.app import _stage_and_progress

LOG = [
    "16:07:36 INFO collection 17864519196633026 page 1: +4 (total 4)",
    "16:16:16 INFO [ingest] ingested 0 reels (24 failed)",
    "16:21:12 INFO [process] done DbZL2oEvCEP (6/15)",
]


def test_latest_stage_wins_and_carries_progress():
    assert _stage_and_progress(LOG) == ("process", {"done": 6, "total": 15})


def test_enumerate_before_any_stage_marker():
    assert _stage_and_progress(LOG[:1]) == ("enumerate", {})


def test_no_progress_numbers_is_not_an_error():
    assert _stage_and_progress(["16:30:00 INFO [index] built"]) == ("index", {})


def test_empty_log():
    assert _stage_and_progress([]) == ("", {})


def _cfg_with_log(tmp_path, body: str):
    from types import SimpleNamespace

    (tmp_path / "run.log").write_text(body, encoding="utf-8", newline="")
    return SimpleNamespace(output_dir=tmp_path)


def test_log_tail_of_a_5mb_log_matches_a_full_read(tmp_path):
    """The tail reads the last 64 KB only, so it must still return what a full read did."""
    import time

    from reels_scrap.api.routes.sync import _log_tail

    line = "16:21:12 INFO [process] done DbZL2oEvCEP café (6/15) " + "x" * 40
    body = "".join(f"{line} {i}\n" for i in range(55_000))   # ~5.4 MB, the rotation ceiling
    cfg = _cfg_with_log(tmp_path, body)
    p = tmp_path / "run.log"
    assert p.stat().st_size > 5_000_000

    t = time.perf_counter()
    for _ in range(20):
        full = p.read_text(encoding="utf-8", errors="replace").splitlines()[-150:]
    t_full = (time.perf_counter() - t) / 20
    t = time.perf_counter()
    for _ in range(20):
        tail, age = _log_tail(cfg, 150)
    t_tail = (time.perf_counter() - t) / 20
    print(f"full read {t_full * 1000:.2f} ms, tail {t_tail * 1000:.2f} ms")

    assert tail == full and age is not None
    # 1000 lines of 2 KB each do not fit in 64 KB: the window must widen, not cut short
    long = "".join(f"{i} " + "y" * 2000 + "\r\n" for i in range(3000))
    cfg = _cfg_with_log(tmp_path, long)
    assert _log_tail(cfg, 1000)[0] == long.splitlines()[-1000:]
    # a log smaller than the window keeps its first line
    cfg = _cfg_with_log(tmp_path, "a\nb\n")
    assert _log_tail(cfg, 150)[0] == ["a", "b"]
