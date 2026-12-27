"""Concurrency + retry guards for throughput-bottleneck stages.

The vision LLM (`claude -p`) is the limiter when scaling toward ~100 reels/hr:
parallel invocations throttle and fail with empty stderr. So we gate vision to a
small global concurrency (a process-wide semaphore) and retry with exponential
backoff, while transcript/OCR keep running in parallel across worker threads.

For the cloud-future, swap this in-process semaphore for a distributed limiter
(e.g. Redis token bucket) — the call sites don't change.
"""

from __future__ import annotations

import threading
import time
from collections.abc import Callable
from typing import TypeVar

from pydantic import ValidationError

from .observability import log

T = TypeVar("T")

# Errors that a second attempt cannot fix: a missing binary or file, a record that
# fails its schema, a payload without the key the code reads. Retrying them cost
# ~15 s of backoff per reel (790 "ffmpeg not found" retries in one run.log).
# Network errors and timeouts are not here: they do recover.
DETERMINISTIC: tuple[type[BaseException], ...] = (FileNotFoundError, ValidationError, KeyError)

_VISION_SEM: threading.Semaphore | None = None
_VISION_LIMIT = 0
_LOCK = threading.Lock()


def vision_semaphore(limit: int) -> threading.Semaphore:
    """Process-wide semaphore sized to `limit` (created once)."""
    global _VISION_SEM, _VISION_LIMIT
    with _LOCK:
        if _VISION_SEM is None:
            _VISION_SEM = threading.Semaphore(limit)
            _VISION_LIMIT = limit
        elif limit != _VISION_LIMIT:
            log.warning("vision concurrency already set to %d; ignoring %d", _VISION_LIMIT, limit)
    return _VISION_SEM


def with_retry(
    fn: Callable[[], T],
    attempts: int,
    backoff: float,
    label: str = "",
    fatal: tuple[type[BaseException], ...] = (),
) -> T:
    """Call fn(); retry on Exception up to `attempts` with exponential backoff.

    `fatal` names the exceptions that waiting cannot fix (a contended GPU, say) —
    they are re-raised on the first occurrence instead of costing another attempt.
    `DETERMINISTIC` errors are always fatal.
    """
    last: Exception | None = None
    for i in range(1, attempts + 1):
        try:
            return fn()
        except (*fatal, *DETERMINISTIC):
            raise
        except Exception as e:
            last = e
            if i < attempts:
                wait = backoff * (2 ** (i - 1))
                log.warning("%s failed (attempt %d/%d): %s — retry in %.0fs",
                            label or "call", i, attempts, str(e)[:120], wait)
                time.sleep(wait)
    assert last is not None
    raise last
