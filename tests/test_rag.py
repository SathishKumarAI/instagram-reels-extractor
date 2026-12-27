"""RAG tests with search + LLM mocked (no fastembed, no Claude)."""

from __future__ import annotations

import pytest

from reels_scrap.chat import rag
from reels_scrap.llm import LLMError

HITS = [
    {"reel_id": "AAA", "title": "Homelab repos", "url": "https://insta/reel/AAA/",
     "kind": "fact", "text": "coolify is a self-hostable Heroku alternative", "score": 0.82, "timestamp": 10.0},
    {"reel_id": "AAA", "title": "Homelab repos", "url": "https://insta/reel/AAA/",
     "kind": "reel", "text": "Self-hosting GitHub repos.", "score": 0.71, "timestamp": None},
]


def test_answer_with_citations(cfg, monkeypatch):
    monkeypatch.setattr(rag, "semantic_search", lambda c, q, k=8: HITS)
    monkeypatch.setattr(rag, "claude_text", lambda *a, **k: "Coolify self-hosts apps [AAA].")
    ans = rag.answer_question(cfg, "what is coolify?")
    assert ans.answer and "Coolify" in ans.answer
    assert [c.reel_id for c in ans.citations] == ["AAA"]  # deduped to one per reel
    assert ans.note is None


def test_fallback_when_llm_unavailable(cfg, monkeypatch):
    monkeypatch.setattr(rag, "semantic_search", lambda c, q, k=8: HITS)
    def boom(*a, **k):
        raise LLMError("claude CLI failed")
    monkeypatch.setattr(rag, "claude_text", boom)
    ans = rag.answer_question(cfg, "what is coolify?")
    assert ans.answer is None
    assert ans.citations  # sources still returned
    assert "unavailable" in (ans.note or "")


def test_empty_archive(cfg, monkeypatch):
    monkeypatch.setattr(rag, "semantic_search", lambda c, q, k=8: [])
    ans = rag.answer_question(cfg, "anything?")
    assert ans.answer is None and ans.citations == []


def test_chat_under_local_vision_sends_a_backend_claude_text_accepts(cfg, monkeypatch):
    # config-local.yaml sets vision_backend "local"; claude_text has no "local" path (COD-738)
    cfg.extract.vision_backend = "local"
    seen = {}
    monkeypatch.setattr(rag, "semantic_search", lambda c, q, k=8: HITS)
    monkeypatch.setattr(rag, "claude_text", lambda p, **k: seen.update(k) or "ok [AAA]")
    rag.answer_question(cfg, "what is coolify?")
    assert seen["backend"] in {"claude-cli", "api"}


def test_strict_local_sends_nothing_unless_text_backend_is_set(cfg, monkeypatch):
    # config-local.yaml: local vision, no fallback. Chat must not egress by default.
    cfg.extract.vision_backend, cfg.extract.vision_local_fallback = "local", False
    called = []
    monkeypatch.setattr(rag, "semantic_search", lambda c, q, k=8: HITS)
    monkeypatch.setattr(rag, "claude_text", lambda p, **k: called.append(k) or "ok [AAA]")
    ans = rag.answer_question(cfg, "what is coolify?")
    assert called == [] and ans.answer is None and "text_backend" in ans.note
    cfg.extract.text_backend = "claude-cli"  # the explicit opt-in
    assert rag.answer_question(cfg, "what is coolify?").answer == "ok [AAA]"


@pytest.mark.parametrize("vision,text,key,want", [
    ("claude-cli", "", "", "claude-cli"),   # config.yaml: unchanged
    ("api", "", "", "api"),
    ("local", "", "", "claude-cli"),        # config-local.yaml
    ("local", "api", "", "api"),
    ("auto", "", "k", "api"),               # "auto" used to reach claude_text unresolved
    ("auto", "", "", "claude-cli"),
])
def test_text_backend_resolves_to_a_claude_backend(cfg, monkeypatch, vision, text, key, want):
    monkeypatch.setenv("ANTHROPIC_API_KEY", key)
    cfg.extract.vision_backend, cfg.extract.text_backend = vision, text
    cfg.extract.vision_model = "qwen3-vl:8b" if vision == "local" else "claude-opus-4-1"
    backend, model = cfg.extract.text_llm()
    assert backend == want
    assert model.startswith("claude-")  # never a local model name sent to the API


def test_row_context_sends_one_sentence_per_reel(cfg, monkeypatch):
    seen = {}
    monkeypatch.setattr(rag, "semantic_search", lambda c, q, k=8: seen.update(k=k) or HITS)
    monkeypatch.setattr(rag, "claude_text", lambda p, **k: seen.update(p=p) or "x [AAA]")
    rag.answer_question(cfg, "what is coolify?")
    assert seen["k"] == 8
    assert "coolify is a self-hostable" in seen["p"] and "Summary:" not in seen["p"]


def test_reel_context_sends_summary_and_timed_facts(cfg, monkeypatch):
    seen = {}
    hits = HITS + [
        {"reel_id": "BBB", "title": "A gadget", "url": "u", "kind": "fact",
         "text": f"fact {i}", "score": 0.5, "timestamp": 60.0 + i} for i in range(4)]
    monkeypatch.setattr(rag, "semantic_search", lambda c, q, k=8: seen.update(k=k) or hits)
    monkeypatch.setattr(rag, "claude_text",
                        lambda p, **k: seen.update(p=p) or "Coolify [AAA @ 00:10].")
    ans = rag.answer_question(cfg, "what is coolify?", context="reel")
    p = seen["p"]
    assert seen["k"] == rag.REEL_ROWS
    assert "Summary: Self-hosting GitHub repos." in p        # from the record
    assert "[AAA @ 00:10] coolify" in p                       # fact with mm:ss
    assert "[BBB @ 01:02] fact 2" in p and "fact 3" not in p  # top 3 facts only
    assert [c.reel_id for c in ans.citations] == ["AAA"]      # timed cite still maps


def test_reel_context_keeps_top_reels_only(cfg, monkeypatch):
    hits = [{"reel_id": f"R{i}", "title": "t", "url": "u", "kind": "reel", "text": "s",
             "score": 0.5, "timestamp": None} for i in range(10)]
    seen = {}
    monkeypatch.setattr(rag, "semantic_search", lambda c, q, k=8: hits)
    monkeypatch.setattr(rag, "claude_text",
                        lambda p, **k: seen.update(p=p) or "Not in the archive.")
    ans = rag.answer_question(cfg, "q", context="reel")
    assert len(ans.citations) == rag.REEL_TOP and "[R6]" not in seen["p"]
    with pytest.raises(ValueError):
        rag.answer_question(cfg, "q", context="nope")
