"""The one Claude model for new work is claude-haiku-5-5 (owner, 2026-12-28).

Stored records are not re-run, so their cost must not move when the default does.
"""

from __future__ import annotations

import subprocess

from reels_scrap import llm
from reels_scrap.api.routes.exports import price
from reels_scrap.config import ExtractCfg

NEW = "claude-haiku-5-5"


def test_default_vision_and_text_model_is_haiku_5_5():
    e = ExtractCfg(vision_backend="claude-cli")
    assert e.vision_model == NEW
    assert e.text_llm() == ("claude-cli", NEW)


def test_cli_text_call_names_the_model_instead_of_the_session_default(monkeypatch):
    seen = {}

    def run(argv, **k):
        seen["argv"] = argv
        return subprocess.CompletedProcess(argv, 0, stdout="ok", stderr="")

    monkeypatch.setattr(llm.shutil, "which", lambda _: "claude")
    monkeypatch.setattr(llm.subprocess, "run", run)
    assert llm.claude_text("hi") == "ok"
    assert seen["argv"][seen["argv"].index("--model") + 1] == NEW


def test_old_sonnet_record_keeps_its_rate_and_new_haiku_record_gets_the_new_one():
    assert price("claude-sonnet-4-6") == (3.0, 15.0)    # 719 stored records
    assert price("claude-haiku-4-5") == (1.0, 5.0)      # family row unchanged
    assert price(NEW) == (0.10, 0.50)
