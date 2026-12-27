"""The bench harness counts unsupported facts, so a model re-bench can be scored on
precision as well as volume (M5, 2026-12-28: a counts-only file could not be)."""

from __future__ import annotations

import sys
from pathlib import Path

from reels_scrap.models import Reel

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import ablate_caption


def test_invented_fact_counts_as_unsupported_and_a_grounded_one_does_not():
    reel = Reel(id="AAA", url="u", title="t",
                caption="coolify is a self-hostable heroku alternative",
                transcript_text="deploy apps on your own server with coolify")
    texts = ["Coolify is a self-hostable Heroku alternative",
             "The kitchen ban started in 2019 across Ohio restaurants"]
    assert ablate_caption.unsupported(texts, reel) == 1
