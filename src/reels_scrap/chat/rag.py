"""RAG: retrieve top-k reels/facts, synthesise a cited answer via Claude.

Flow: embed question -> search index -> build [id]-tagged context -> claude_text
-> map [id] cites back to reel metadata. On LLM failure, degrade gracefully:
return the retrieved sources with answer=None and a note (same resilience policy
as the vision stage).
"""

from __future__ import annotations

import re

from pydantic import BaseModel

from ..config import Config
from ..llm import LLMError, claude_text
from ..observability import log
from ..search import search as semantic_search
from .prompts import build_prompt


class Citation(BaseModel):
    reel_id: str
    title: str
    url: str
    score: float
    snippet: str
    timestamp: float | None = None
    collections: list[str] = []   # which shelf the citation came off (M7)


class Answer(BaseModel):
    answer: str | None                # None when synthesis unavailable
    citations: list[Citation]
    note: str | None = None           # set when degraded (e.g. LLM unavailable)


# [id] or [id @ mm:ss]; the reel context asks for the timed form
_CITE_RE = re.compile(r"\[([A-Za-z0-9_-]+)(?:\s*@\s*[0-9:]+)?\]")
CONTEXTS = ("row", "reel")
REEL_ROWS, REEL_TOP, REEL_FACTS = 20, 6, 3


def _reel_sources(cfg: Config, matches: list[dict], reel_ids: list[str]) -> list[dict]:
    """Per reel: title, summary (from the record), and its top matched facts in rank order."""
    from ..corpus import load_reels

    wanted = set(reel_ids)
    summary = {r.id: r.summary for r in load_reels(cfg) if r.id in wanted}
    out = []
    for rid in reel_ids:
        rows = [m for m in matches if m["reel_id"] == rid]
        facts = [{"text": m["text"], "timestamp": m.get("timestamp")}
                 for m in rows if m.get("kind") == "fact"][:REEL_FACTS]
        best = rows[0]
        out.append({"reel_id": rid, "title": best["title"],
                    "summary": summary.get(rid) or (best["text"] if best.get("kind") == "reel" else ""),
                    "facts": facts})
    return out


TEXT_OFF = ("chat is off: this config is strict local (vision_local_fallback: false), so "
            "nothing is sent to Claude. Set extract.text_backend: claude-cli to allow chat "
            "to send the question and retrieved notes (never frames).")


def answer_question(
    cfg: Config,
    question: str,
    k: int = 8,
    history: list[dict] | None = None,
    context: str = "row",
) -> Answer:
    """Answer a research question from the reel archive, with citations.

    context "row": one sentence per reel (its best row). "reel": REEL_ROWS rows,
    grouped by reel, top REEL_TOP reels, each with title, summary and its top
    REEL_FACTS matched facts with timestamps. Measured in RAG-CONTEXT-2027-01.
    """
    if context not in CONTEXTS:
        raise ValueError(f"context must be one of {CONTEXTS}")
    matches = semantic_search(cfg, question, k=REEL_ROWS if context == "reel" else k)
    # de-dupe sources by reel for the prompt, keep best snippet each
    by_reel: dict[str, dict] = {}
    for m in matches:
        rid = m["reel_id"]
        if rid not in by_reel:
            by_reel[rid] = m
    if context == "reel":
        sources = _reel_sources(cfg, matches, list(by_reel)[:REEL_TOP])
        matches = [m for m in matches if m["reel_id"] in {s["reel_id"] for s in sources}]
    else:
        sources = [
            {"reel_id": m["reel_id"], "title": m["title"], "text": m["text"]}
            for m in by_reel.values()
        ]

    # one citation per reel (best-scoring match), preserving rank order
    from ..collections import reels_by_collection

    by_collection = reels_by_collection(cfg.output_dir)
    citations: list[Citation] = []
    seen_cite: set[str] = set()
    for m in matches:
        if m["reel_id"] in seen_cite:
            continue
        seen_cite.add(m["reel_id"])
        citations.append(
            Citation(
                reel_id=m["reel_id"], title=m["title"], url=m["url"],
                score=m["score"], snippet=m["text"][:300], timestamp=m.get("timestamp"),
                collections=by_collection.get(m["reel_id"], []),
            )
        )

    if not sources:
        return Answer(answer=None, citations=[], note="archive is empty — run extraction first")

    prompt = build_prompt(question, sources, history, context=context)
    backend, model = cfg.extract.text_llm()
    if not backend:
        return Answer(answer=None, citations=citations, note=TEXT_OFF)
    try:
        text = claude_text(prompt, backend=backend, model=model)
    except LLMError as e:
        log.warning("chat: synthesis unavailable: %s", e)
        return Answer(answer=None, citations=citations, note=f"synthesis unavailable: {e}")

    # keep only citations the model actually referenced, when it cited any
    cited_ids = set(_CITE_RE.findall(text))
    if cited_ids:
        used = [c for c in citations if c.reel_id in cited_ids]
        if used:
            citations = used
    return Answer(answer=text, citations=citations)
