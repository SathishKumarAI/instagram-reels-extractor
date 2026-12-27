"""Prompt builder for the research chat (kept separate so it's easy to tune)."""

from __future__ import annotations

SYSTEM = (
    "You are a research assistant answering questions using ONLY an archive of "
    "short videos (Instagram reels). Each source below is tagged with its id like "
    "[abc123]. Answer the question from these sources only. Cite every claim with "
    "the source id in square brackets, e.g. [abc123]. If the archive does not "
    "contain the answer, say exactly: 'Not in the archive.' Be concise and factual."
)


SYSTEM_REEL = SYSTEM + (
    " Each source gives a reel's title, summary and the facts that matched the "
    "question, each fact with its time in the reel. When a claim comes from a timed "
    "fact, cite it as [abc123 @ mm:ss]."
)


def mmss(seconds: float | None) -> str:
    s = int(seconds or 0)
    return f"{s // 60:02d}:{s % 60:02d}"


def _reel_block(s: dict) -> str:
    lines = [f"[{s['reel_id']}] {s.get('title', '')}", f"Summary: {s.get('summary') or '(none)'}"]
    for f in s.get("facts") or []:
        at = f" @ {mmss(f['timestamp'])}" if f.get("timestamp") is not None else ""
        lines.append(f"- [{s['reel_id']}{at}] {f['text']}")
    return "\n".join(lines)


def build_prompt(question: str, sources: list[dict], history: list[dict] | None = None,
                 context: str = "row") -> str:
    """sources: [{reel_id, title, text}] for context "row"; [{reel_id, title, summary,
    facts: [{text, timestamp}]}] for "reel". history: [{role, content}]."""
    if context == "reel":
        blocks, system = [_reel_block(s) for s in sources], SYSTEM_REEL
    else:
        blocks = [f"[{s['reel_id']}] {s.get('title','')}\n{s['text']}" for s in sources]
        system = SYSTEM
    context = "\n\n".join(blocks) if blocks else "(no sources)"
    convo = ""
    if history:
        convo = "\n".join(f"{h['role'].upper()}: {h['content']}" for h in history[-6:]) + "\n"
    return (
        f"{system}\n\n=== SOURCES ===\n{context}\n\n=== CONVERSATION ===\n{convo}"
        f"QUESTION: {question}\n\nANSWER (with [id] citations):"
    )
