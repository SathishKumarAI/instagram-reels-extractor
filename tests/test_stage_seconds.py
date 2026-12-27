"""B3.3: run_report.json says where the time went, per reel and per stage.

Every stage is stubbed; no model, ffmpeg or network is touched.
"""

from __future__ import annotations

import json

from reels_scrap import ingest as ingestmod
from reels_scrap import pipeline
from reels_scrap.extract import ocr, transcript, vision
from reels_scrap.models import Reel


def test_run_report_has_seconds_for_each_stage(cfg, monkeypatch):
    cfg.extract.transcript = cfg.extract.ocr = cfg.extract.vision = True
    cfg.output.pdf = cfg.output.docs_site = False
    cfg.batch.workers = 1
    reel = Reel(id="AAA", url="https://insta/reel/AAA/", video_path="AAA.mp4")
    monkeypatch.setattr(ingestmod, "ingest", lambda c, failures: [reel])
    monkeypatch.setattr(transcript, "add_transcript", lambda r, c: r)
    monkeypatch.setattr(ocr, "add_ocr", lambda r, c: r)
    monkeypatch.setattr(vision, "add_summary", lambda r, c: r)

    pipeline.run_pipeline(cfg, refresh_index=False)

    row = json.loads((cfg.output_dir / "run_report.json").read_text(encoding="utf-8"))["reels"]["AAA"]
    # "stages" keeps its ok/skip/error values: the Sync tab counts them
    assert row["stages"] == {"ingest": "ok", "transcript": "ok", "ocr": "ok",
                             "vision": "ok", "markdown": "ok"}
    assert set(row["seconds"]) == {"transcript", "ocr", "vision", "markdown"}
    assert all(isinstance(s, float) and s >= 0 for s in row["seconds"].values())
