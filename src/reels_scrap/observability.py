"""Structured logging + per-run manifest (backend observability for a batch job)."""

from __future__ import annotations

import json
import logging
import time
from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass, field
from datetime import UTC, datetime
from logging.handlers import RotatingFileHandler
from pathlib import Path

log = logging.getLogger("reels_scrap")


def setup_logging(output_dir: Path, level: int = logging.INFO) -> Path:
    """Console + file logging. Returns the log file path."""
    output_dir.mkdir(parents=True, exist_ok=True)
    logfile = output_dir / "run.log"
    log.setLevel(level)
    log.handlers.clear()

    fmt = logging.Formatter("%(asctime)s %(levelname)-7s %(message)s", "%H:%M:%S")
    ch = logging.StreamHandler()
    ch.setFormatter(fmt)
    # rotate: run.log is append-only across every sync and would grow forever.
    # The Sync tab tails this file, so keep the live one uncompressed.
    fh = RotatingFileHandler(logfile, maxBytes=5_000_000, backupCount=3, encoding="utf-8")
    fh.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(name)s %(message)s"))
    log.addHandler(ch)
    log.addHandler(fh)
    log.propagate = False
    return logfile


@contextmanager
def timed(seconds: dict[str, float], stage: str) -> Iterator[None]:
    """Store the wall seconds of the block in seconds[stage], also when it raises."""
    t0 = time.perf_counter()
    try:
        yield
    finally:
        seconds[stage] = round(time.perf_counter() - t0, 3)


@dataclass
class ReelOutcome:
    id: str
    url: str = ""
    stages: dict[str, str] = field(default_factory=dict)  # stage -> ok|skip|error
    errors: dict[str, str] = field(default_factory=dict)  # stage -> message
    seconds: dict[str, float] = field(default_factory=dict)  # stage -> wall seconds

    def mark(self, stage: str, status: str, error: str | None = None):
        self.stages[stage] = status
        if error:
            self.errors[stage] = error


@dataclass
class RunReport:
    """Accumulates per-reel, per-stage outcomes; written to run_report.json."""

    started_at: str
    config_path: str
    source_type: str
    reels: dict[str, ReelOutcome] = field(default_factory=dict)

    def reel(self, reel_id: str, url: str = "") -> ReelOutcome:
        if reel_id not in self.reels:
            self.reels[reel_id] = ReelOutcome(id=reel_id, url=url)
        return self.reels[reel_id]

    def summary(self) -> dict:
        total = len(self.reels)
        errored = sum(1 for r in self.reels.values() if r.errors)
        return {"total_reels": total, "with_errors": errored, "clean": total - errored}

    def write(self, output_dir: Path) -> Path:
        payload = {
            "started_at": self.started_at,
            "finished_at": datetime.now(tz=UTC).isoformat(),
            "config": self.config_path,
            "source_type": self.source_type,
            "summary": self.summary(),
            "reels": {
                rid: {"url": o.url, "stages": o.stages, "errors": o.errors,
                      "seconds": o.seconds}
                for rid, o in self.reels.items()
            },
        }
        out = output_dir / "run_report.json"
        out.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        return out


def new_report(config_path: str, source_type: str) -> RunReport:
    return RunReport(
        started_at=datetime.now(tz=UTC).isoformat(),
        config_path=config_path,
        source_type=source_type,
    )
