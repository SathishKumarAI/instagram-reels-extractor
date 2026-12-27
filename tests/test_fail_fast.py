"""B3.2: an error that waiting cannot fix costs one call, not 9 (3 inner x 3 outer).

run.log had 790 "ffmpeg not found" retries, each sleeping ~15 s per reel. The
local backend is stubbed; no model, GPU or network is touched.
"""

from __future__ import annotations

import pytest
from pydantic import BaseModel

from reels_scrap import modelreg, ratelimit
from reels_scrap.extract import extract_all, vision
from reels_scrap.models import Reel


class _M(BaseModel):
    n: int


def _validation_error():
    try:
        _M(n="not a number")
    except Exception as e:
        return e
    raise AssertionError("no ValidationError")


def _local_cfg(cfg):
    e = cfg.extract
    e.transcript = e.ocr = False
    e.vision_backend = "local"
    e.vision_local_fallback = False
    e.vision_local_two_pass = False
    e.vision_max_retries = 3
    e.vision_retry_backoff = 0
    return cfg


def _count_local_calls(cfg, monkeypatch, exc) -> int:
    calls = []

    def boom(reel, cfg, items):
        calls.append(1)
        raise exc

    monkeypatch.setattr(vision, "_frames_with_time", lambda r, c: [(0, 0.0, None)])
    monkeypatch.setattr(vision, "_via_local", boom)
    monkeypatch.setattr(modelreg, "processor_of", lambda model: None)  # never runs `ollama ps`
    reel = Reel(id="AAA", url="https://insta/reel/AAA/", video_path="AAA.mp4")
    errors = extract_all(reel, _local_cfg(cfg))
    assert "vision" in errors
    return len(calls)


def test_missing_ffmpeg_is_called_once_not_nine_times(cfg, monkeypatch):
    assert _count_local_calls(cfg, monkeypatch, FileNotFoundError("ffmpeg")) == 1


def test_validation_error_is_called_once(cfg, monkeypatch):
    assert _count_local_calls(cfg, monkeypatch, _validation_error()) == 1


def test_timeout_still_retries_the_inner_attempts(cfg, monkeypatch):
    assert _count_local_calls(cfg, monkeypatch, TimeoutError("read timed out")) == 3


@pytest.mark.parametrize("exc", [FileNotFoundError("ffmpeg"), KeyError("choices")])
def test_with_retry_raises_deterministic_errors_at_once(exc):
    calls = []

    def fn():
        calls.append(1)
        raise exc

    with pytest.raises(type(exc)):
        ratelimit.with_retry(fn, attempts=3, backoff=0)
    assert len(calls) == 1


def test_with_retry_still_retries_a_connection_error():
    calls = []

    def fn():
        calls.append(1)
        if len(calls) < 3:
            raise ConnectionError("reset by peer")
        return "ok"

    assert ratelimit.with_retry(fn, attempts=3, backoff=0) == "ok"
    assert len(calls) == 3
