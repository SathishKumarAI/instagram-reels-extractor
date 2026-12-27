"""Pydantic schemas = the backend↔frontend contract."""

from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel

from ..chat.rag import Answer  # re-exported as the /chat response
from ..knowledge.aggregate import Knowledge  # re-exported as /knowledge response


class ReelSummary(BaseModel):
    id: str
    title: str
    author: str = ""
    genre: str = ""
    tags: list[str] = []
    collections: list[str] = []   # saved-collection slugs this reel belongs to
    url: str
    thumbnail_path: str | None = None
    likes: int | None = None
    views: int | None = None
    comments: int | None = None
    duration: float | None = None
    timestamp: datetime | None = None
    has_pdf: bool = False
    tokens_in: int = 0
    tokens_out: int = 0
    backend: str = ""      # vision provenance: claude-cli | api | local | local->claude-cli
    model: str = ""        # the model behind that backend: claude-sonnet-4-6 | reels-vision
    starred: bool = False
    read: bool = False
    archived: bool = False
    hand_tags: list[str] = []   # the owner's tags from annotations.json, never model output
    quality: str = ""           # thin | ok | rich, from deps.quality
    quality_why: str = ""       # the counts behind it, for the badge tooltip


class CategoryStat(BaseModel):
    genre: str
    reels: int
    tokens_in: int
    tokens_out: int
    cost_usd: float = 0.0


class ModelStat(BaseModel):
    """One row per `tokens.model`. Cost is real when the CLI reported it, else estimated."""
    model: str            # "(no provenance)" for records without tokens.model
    backend: str = ""
    reels: int
    tokens_in: int
    tokens_out: int
    cost_usd: float = 0.0


class Stats(BaseModel):
    total_reels: int
    tokens_in: int
    tokens_out: int
    cost_usd: float = 0.0          # estimated (see note); 0 on subscription/claude-cli reality
    cost_note: str = ""
    categories: list[CategoryStat]
    by_model: list[ModelStat] = []
    top_tags: list[list]  # [tag, count] pairs


class SearchHit(BaseModel):
    reel_id: str
    title: str
    url: str
    kind: str
    text: str
    score: float
    timestamp: float | None = None
    collections: list[str] = []   # which shelf the hit came off — same as ReelSummary


class ChatRequest(BaseModel):
    question: str
    k: int = 8
    history: list[dict] = []


__all__ = ["Answer", "CategoryStat", "ChatRequest", "Knowledge", "ModelStat", "ReelSummary",
           "SearchHit", "Stats"]
