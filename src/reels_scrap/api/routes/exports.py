"""Numbers and downloads: /api/stats and the csv / md / xlsx exports.

The only place that prices tokens. `cost_usd` on a record is real when the CLI
reported it; everything else here is an estimate and says so.
"""

from __future__ import annotations

from fastapi import APIRouter, HTTPException

from ...config import Config
from ...models import Reel
from ..deps import load_reels
from ..schemas import CategoryStat, ModelStat, Stats

# USD per 1M tokens (input, output) by model family, current line as of 2026-08-20:
# Opus 5 $5/$25, Sonnet 5 $3/$15, Haiku 4.5 $1/$5. The old opus row said $15/$75 —
# three generations stale, and it now matters: records carry `claude-opus-5` since
# provenance started reading the CLI envelope instead of the config. A local model
# is $0 and is priced as such rather than falling through to the sonnet default.
# Only an estimate: a record with a real `cost_usd` from the CLI uses that instead.
# Exact ids come first (first substring match wins): Haiku 5.5, the one model for
# new work since 2026-12-28, is $0.10/$0.50 (prompts up to 100K tokens). The family
# rows stay so the 719 stored sonnet-4-6 records keep the cost they were shown with.
PRICES = {"haiku-5-5": (0.10, 0.50),
          "opus": (5.0, 25.0), "sonnet": (3.0, 15.0), "haiku": (1.0, 5.0)}
LOCAL_HINTS = ("qwen", "minicpm", "gemma", "reels-vision", "deepseek", "llava", "llama")
NO_PROVENANCE = "(no provenance)"   # records written before tokens.model existed
# the default when those records were written; pricing them at the CURRENT config
# would reprice old work every time the default model changes
LEGACY_MODEL = "claude-sonnet-4-6"


def price(model: str) -> tuple[float, float]:
    """(input, output) $/1M for a model name. Local models cost nothing to run."""
    m = (model or "").lower()
    if any(h in m for h in LOCAL_HINTS):
        return (0.0, 0.0)
    for k, v in PRICES.items():
        if k in m:
            return v
    return PRICES["sonnet"]


def build(cfg: Config, config_path: str) -> APIRouter:
    router = APIRouter()

    def _export_reels(ids: str | None) -> list[Reel]:
        """All reels, or just the given comma-separated ids (order preserved)."""
        reels = load_reels(cfg)
        if not ids:
            return reels
        want = [i for i in (x.strip() for x in ids.split(",")) if i]
        by_id = {r.id: r for r in reels}
        return [by_id[i] for i in want if i in by_id]

    @router.get("/api/stats", response_model=Stats)
    def stats() -> Stats:
        from collections import Counter, defaultdict

        reels = load_reels(cfg)
        cats: dict[str, dict] = defaultdict(lambda: {"reels": 0, "in": 0, "out": 0, "cost": 0.0})
        models: dict[str, dict] = defaultdict(
            lambda: {"backend": "", "reels": 0, "in": 0, "out": 0, "cost": 0.0})
        tags: Counter = Counter()
        tin = tout = 0
        tcost = 0.0
        for r in reels:
            g = r.genre or "uncategorized"
            i, o = int(r.tokens.get("input", 0)), int(r.tokens.get("output", 0))
            # real cost from the CLI envelope when present, else estimate from tokens
            # at THIS record's model — the corpus is mixed (Claude arms and local
            # ones), so pricing it all at the configured model charged $0 runs
            # sonnet rates and billed a local backfill as if it had been Claude
            c = r.tokens.get("cost_usd")
            pin, pout = price(str(r.tokens.get("model") or LEGACY_MODEL))
            c = float(c) if c else round(i / 1e6 * pin + o / 1e6 * pout, 4)
            cats[g]["reels"] += 1
            cats[g]["in"] += i
            cats[g]["out"] += o
            cats[g]["cost"] += c
            m = models[str(r.tokens.get("model") or NO_PROVENANCE)]
            m["backend"] = m["backend"] or str(r.tokens.get("backend") or "")
            m["reels"] += 1
            m["in"] += i
            m["out"] += o
            m["cost"] += c
            tin += i
            tout += o
            tcost += c
            tags.update(r.tags)

        categories = [
            CategoryStat(genre=g, reels=v["reels"], tokens_in=v["in"], tokens_out=v["out"],
                         cost_usd=round(v["cost"], 2))
            for g, v in sorted(cats.items(), key=lambda kv: -kv[1]["reels"])
        ]
        by_model = [
            ModelStat(model=k, backend=v["backend"], reels=v["reels"], tokens_in=v["in"],
                      tokens_out=v["out"], cost_usd=round(v["cost"], 2))
            for k, v in sorted(models.items(), key=lambda kv: -kv[1]["reels"])
        ]
        return Stats(
            total_reels=len(reels), tokens_in=tin, tokens_out=tout, by_model=by_model,
            cost_usd=round(tcost, 2),
            cost_note=("real cost from claude-cli when available (mostly cached CLI "
                       "system-prompt/tools, not reel content); $0 on subscription. "
                       "Set ANTHROPIC_API_KEY for the ~15x-cheaper API backend."),
            categories=categories, top_tags=[[t, n] for t, n in tags.most_common(30)],
        )

    @router.get("/api/export.csv")
    def export_csv(ids: str | None = None):
        import csv
        import io

        from fastapi.responses import Response

        cols = ["id", "title", "author", "genre", "tags", "likes", "comments",
                "views", "duration", "tokens_in", "tokens_out", "summary",
                "transcript", "url"]
        buf = io.StringIO()
        w = csv.writer(buf)
        w.writerow(cols)
        for r in _export_reels(ids):
            w.writerow([
                r.id, r.title, r.author, r.genre, ", ".join(r.tags),
                r.likes or "", r.comments or "", r.views or "",
                r.duration or "", r.tokens.get("input", 0), r.tokens.get("output", 0),
                (r.summary or "").replace("\n", " "),
                (r.transcript_text or "").replace("\n", " "), r.url,
            ])
        return Response(
            content=buf.getvalue(), media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=reels.csv"},
        )

    @router.get("/api/export.md")
    def export_md(ids: str | None = None):
        from fastapi.responses import Response

        lines = ["# Reels export\n"]
        by_genre: dict[str, list] = {}
        for r in _export_reels(ids):
            by_genre.setdefault(r.genre or "uncategorized", []).append(r)
        for g in sorted(by_genre):
            lines.append(f"\n## {g}\n")
            for r in by_genre[g]:
                tags = " ".join(f"#{t}" for t in r.tags)
                lines.append(f"- **[{r.title or r.id}]({r.url})** — {r.author}  {tags}")
                if r.summary:
                    lines.append(f"  - {r.summary}")
        return Response("\n".join(lines), media_type="text/markdown",
                        headers={"Content-Disposition": "attachment; filename=reels.md"})

    @router.get("/api/export.xlsx")
    def export_xlsx(ids: str | None = None):
        try:
            from openpyxl import Workbook
        except ImportError as e:
            raise HTTPException(
                501, "xlsx export needs openpyxl — `pip install openpyxl` (or use export.csv)"
            ) from e
        import io

        from fastapi.responses import Response

        wb = Workbook()
        ws = wb.active
        ws.title = "reels"
        ws.append(["id", "title", "author", "genre", "tags", "likes", "comments",
                   "tokens_in", "tokens_out", "summary", "url"])
        for r in _export_reels(ids):
            ws.append([r.id, r.title, r.author, r.genre, ", ".join(r.tags),
                       r.likes or 0, r.comments or 0, r.tokens.get("input", 0),
                       r.tokens.get("output", 0), (r.summary or "")[:1000], r.url])
        buf = io.BytesIO()
        wb.save(buf)
        return Response(
            buf.getvalue(),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": "attachment; filename=reels.xlsx"},
        )

    return router
