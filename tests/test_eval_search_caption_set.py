"""M3: the caption query set stays held out from what search indexes."""

from __future__ import annotations

import importlib.util
from pathlib import Path

from reels_scrap import search as S
from reels_scrap.models import Reel

_spec = importlib.util.spec_from_file_location(
    "eval_search", Path(__file__).parents[1] / "scripts" / "eval_search.py")
E = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(E)


def test_query_skips_the_first_line_because_the_title_is_made_from_it():
    cap = "Title line here\nThis is how you pin the base image #docker @someone. More text"
    assert E.first_sentence(cap) == "This is how you pin the base image"


def test_short_or_single_line_captions_give_no_query():
    assert E.first_sentence("Only one line with many words in it") == ""
    assert E.first_sentence("Title\nToo short here. Then a long second sentence follows") == ""


def test_the_caption_never_enters_the_indexed_document():
    doc = S._reel_document(Reel(id="X", url="u", title="t",
                                caption="t\nsecretcaptionword in the body"))
    assert "secretcaptionword" not in doc
