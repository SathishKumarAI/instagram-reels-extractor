"""grounding_check.py on three hand-made records: supported, paraphrased, invented."""

from __future__ import annotations

import importlib.util
from pathlib import Path

_spec = importlib.util.spec_from_file_location(
    "grounding_check", Path(__file__).parents[1] / "scripts" / "grounding_check.py")
g = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(g)

CAPTION = "New 2025 pickleball rules: when a volley officially begins near the kitchen line"
TRANSCRIPT = "The clarification is about when the volley starts. Momentum still counts."


def _rec(rid, fact, on_screen=()):
    return {"id": rid, "url": f"u/{rid}", "caption": CAPTION, "transcript_text": TRANSCRIPT,
            "variants": {"arm": {"facts": [{"text": fact}], "on_screen_text": list(on_screen)}}}


def _share(rec):
    row = g.score_records([rec])["arm"]
    return row["unsup"] / row["scored"]


def test_supported_fact_scores_supported():
    assert _share(_rec("S", "The 2025 rules clarify when a volley officially begins.")) == 0


def test_paraphrase_with_shared_key_words_scores_supported():
    # reordered, plural changed, one synonym ("starts" for "begins"): still over half
    assert _share(_rec("P", "Volleys start near the kitchen line under pickleball rules")) == 0


def test_invented_kitchen_ban_scores_unsupported():
    # the qwen3vl-4b fact from BENCH-2026-08-06: the reel calls it a clarification, not a ban
    rec = _rec("I", "Touching the kitchen area is now considered illegal under the 2025 rules.")
    assert _share(rec) == 1


def test_on_screen_text_supports_only_the_loose_score():
    rec = _rec("O", "Paddle grip tape lasts three months", on_screen=["Grip tape lasts 3 months"])
    row = g.score_records([rec])["arm"]
    assert (row["unsup"], row["unsup_strict"]) == (0, 1)
