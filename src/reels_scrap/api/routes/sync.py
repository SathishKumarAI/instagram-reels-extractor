"""Sources, sync runs and what the Sync tab draws.

`run.log` is the shared signal: a sync started from the CLI writes it too, so the
UI follows either. `_SYNC` is module-level because there is exactly one sync at a
time — a second POST /api/sync is a 409, not a queue.
"""

from __future__ import annotations

import json as _json
import re
import threading
import time
from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request
from pydantic import BaseModel

from ...config import Config

# pipeline stages in run order, as they appear in run.log progress lines
STAGES = ["enumerate", "ingest", "process", "site", "index"]
_STAGE_RE = re.compile(r"\[(ingest|process|site|index)\]")
_COUNT_RE = re.compile(r"\((\d+)/(\d+)\)")
_TAIL_BYTES = 64 * 1024  # the last 150 lines of the real run.log are 14.4 KB

# module-level status for the single background sync (polled by the UI)
_SYNC: dict = {"running": False, "backend": "", "ingested": 0, "sources": 0, "error": ""}
_SYNC_LOCK = threading.Lock()


class SourceIn(BaseModel):
    url: str
    name: str = ""
    type: str = "collection"


class SyncIn(BaseModel):
    backend: str = "claude-cli"       # any profile name — see GET /api/profiles
    browser: str = ""                 # empty = the config's auth, same as the CLI
    only: list[str] | None = None
    # skip the GPU transcript + OCR stages. Off by default: a UI-started sync used
    # to silently produce thinner records than the same sync from the CLI, and
    # missing audio was the single biggest cause of vague summaries.
    fast: bool = False


def _log_tail(cfg: Config, lines: int) -> tuple[list[str], float | None]:
    """Last N lines of run.log + seconds since it was last written.

    Every sync writes it — CLI runs included — so the UI can follow a sync it
    did not start itself.
    """
    p = cfg.output_dir / "run.log"
    if not p.exists():
        return [], None
    # polled every 2 s and the log grows to 5 MB before it rotates: read only the
    # last 64 KB (audit 2026-09-08 #12), and widen only when that holds too few lines.
    # Mid-file, the first line is cut, so drop it.
    with p.open("rb") as f:
        size, window = f.seek(0, 2), _TAIL_BYTES
        while True:
            start = max(0, size - window)
            f.seek(start)
            text = f.read().decode("utf-8", errors="replace").splitlines()[1 if start else 0:]
            if not start or len(text) >= lines:
                break
            window *= 4
    return text[-lines:], time.time() - p.stat().st_mtime


def _stage_and_progress(tail: list[str]) -> tuple[str, dict]:
    """Newest stage marker in the log wins; `(i/n)` on that line is its progress."""
    for line in reversed(tail):
        m = _STAGE_RE.search(line)
        if m:
            c = _COUNT_RE.search(line)
            return m.group(1), ({"done": int(c.group(1)), "total": int(c.group(2))} if c else {})
        if "collection " in line and " page " in line:
            return "enumerate", {}
    return "", {}


def _ingest_one(config_path: str, url: str):
    """Download + caption one URL with the config's auth, no vision. Returns the RunReport.

    Shared by quick-add and dead-letter retry, so a retry fails the way a sync would.
    """
    import os
    import tempfile

    from ...pipeline import run_pipeline
    c = Config.load(config_path)
    c.extract.transcript = c.extract.ocr = c.extract.vision = False  # fast caption-only
    c.output.pdf = c.output.docs_site = False
    fd, name = tempfile.mkstemp(suffix=".txt", dir=c.data_dir)
    os.close(fd)  # an open handle makes the unlink below fail on Windows
    f = Path(name)
    f.write_text(url + "\n", encoding="utf-8")
    c.source.type = "urls"
    c.source.urls_file = str(f)
    c.source.resume = True
    try:
        return run_pipeline(c, config_path)[1]
    finally:
        f.unlink(missing_ok=True)


def _sync_sources(cfg: Config) -> list[dict]:
    """Per-source outcome of the last sync, from output/sources_state.json."""
    from ...sources import load_state

    return [
        {
            "name": name,
            "last_run": s.get("last_run"),
            "runs": s.get("runs", 0),
            "current": s.get("last_current", 0),
            "new": s.get("last_new", 0),
            "ingested": s.get("last_ingested", 0),
            "failed": len(s.get("failed_ids", [])),
            "error": s.get("error") or "",
        }
        for name, s in sorted(load_state(cfg.output_dir).items())
    ]


def _run_report(cfg: Config) -> dict:
    """Per-stage ok/error tallies from the last pipeline run."""
    p = cfg.output_dir / "run_report.json"
    if not p.exists():
        return {}
    try:
        data = _json.loads(p.read_text(encoding="utf-8"))
    except ValueError:
        return {}
    stages: dict[str, dict[str, int]] = {}
    for o in data.get("reels", {}).values():
        for stage, status in o.get("stages", {}).items():
            stages.setdefault(stage, {}).setdefault(status, 0)
            stages[stage][status] += 1
    return {
        "started_at": data.get("started_at"),
        "finished_at": data.get("finished_at"),
        "summary": data.get("summary", {}),
        "stages": stages,
    }


def build(cfg: Config, config_path: str) -> APIRouter:
    router = APIRouter()

    @router.get("/api/sources")
    def list_sources_ep() -> list[dict]:
        from dataclasses import asdict

        from ...sources import load_sources, load_state

        state = load_state(cfg.output_dir)
        out = []
        for s in load_sources():
            d = asdict(s)
            st = state.get(s.name, {})
            d["last_run"] = st.get("last_run")
            d["reels"] = st.get("last_current")
            out.append(d)
        return out

    @router.post("/api/sources")
    def add_source_ep(body: SourceIn) -> dict:
        from dataclasses import asdict

        from ...sources import add_source

        try:
            s = add_source(body.url, name=body.name or None, type=body.type)
        except Exception as e:
            raise HTTPException(400, f"invalid source: {e}") from e
        return asdict(s)

    @router.post("/api/sources/{name}/toggle")
    def toggle_source_ep(name: str) -> dict:
        from dataclasses import asdict

        from ...sources import load_sources, save_sources

        rows = load_sources()
        hit = next((s for s in rows if s.name == name), None)
        if not hit:
            raise HTTPException(404, f"no source {name}")
        hit.enabled = not hit.enabled
        save_sources(rows)
        return asdict(hit)

    @router.get("/api/report")
    def report() -> dict:
        """Last run's per-reel stage report (ingest/transcript/vision ok/error)."""
        p = cfg.output_dir / "run_report.json"
        if not p.exists():
            return {"reels": {}, "note": "no run yet"}
        return _json.loads(p.read_text(encoding="utf-8"))

    @router.get("/api/sync/status")
    def sync_status(lines: int = 150) -> dict:
        """Everything the Sync tab draws: pipeline stage, per-source outcome,
        last run report and a live log tail.

        `live` is true for a sync started here OR one started from the CLI — the
        log file is the shared signal, so the UI follows either.
        """
        tail, age = _log_tail(cfg, max(1, min(lines, 1000)))
        stage, progress = _stage_and_progress(tail)
        return {
            **_SYNC,
            "live": bool(_SYNC["running"] or (age is not None and age < 60)),
            "log_age_sec": age,
            "stages": STAGES,
            "stage": stage,
            "progress": progress,
            "log": tail,
            "source_state": _sync_sources(cfg),
            "report": _run_report(cfg),
        }

    @router.post("/api/sync")
    def sync_ep(body: SyncIn) -> dict:
        """Kick off an incremental sync in the background with a chosen vision backend.
        The UI picks Claude-code vs the local GPU box here."""
        # check and claim in one step: _start_sync's validation runs `ollama list` (~120 ms),
        # and two syncs mean parallel Instagram calls
        with _SYNC_LOCK:
            if _SYNC["running"]:
                raise HTTPException(409, "a sync is already running")
            _SYNC["running"] = True
        try:
            return _start_sync(body)
        except BaseException:
            _SYNC["running"] = False
            raise

    def _start_sync(body: SyncIn) -> dict:
        from ...modelreg import status as model_status
        from ...profiles import list_profiles

        backend = body.backend
        known = list_profiles(config_path)
        if backend not in known:
            raise HTTPException(400, f"unknown model {backend!r} — known: {', '.join(known)}")

        # a registry model that was never pulled would fail per reel, mid-run
        missing = {r["name"] for r in model_status() if not r["installed"]}
        if backend in missing:
            raise HTTPException(
                400, f"model {backend!r} is not installed — run `reels-scrap models pull {backend}`"
            )

        def _job():
            from ...compare import cfg_for_backend
            from ...ingest.collection import auth_blockers, browser_spec
            from ...sources import poll_all
            c = cfg_for_backend(backend, config_path)
            if body.fast:
                c.extract.transcript = c.extract.ocr = False
            c.extract.vision = True
            # same guard as the CLI: a dead session fails every source identically,
            # and the Sync tab should say that once rather than 20 times
            spec = browser_spec(c, body.browser or None)
            stale = auth_blockers(spec)
            if stale:
                _SYNC.update(running=False, error=f"auth: {stale[0]}")
                return
            try:
                results = poll_all(c, config_path, browser=spec,
                                   only=body.only or None)
                _SYNC.update(
                    running=False,
                    ingested=sum(r.ingested for r in results),
                    sources=len(results),
                    error="",
                )
            except Exception as ex:
                _SYNC.update(running=False, error=str(ex)[:300])

        if backend == "local":
            # the endpoint lives in config-local.yaml, not config.yaml — cfg_for_backend
            # is the one place that knows that, and the Compare tab already used it
            from ...compare import cfg_for_backend

            if not cfg_for_backend("local", config_path).extract.vision_local.base_url:
                raise HTTPException(
                    400,
                    "backend=local needs extract.vision_local.base_url — set it in "
                    "config-local.yaml (see docs/LOCAL-VISION.md)",
                )

        _SYNC.update(running=True, backend=backend, ingested=0, sources=0, error="")
        threading.Thread(target=_job, daemon=True).start()
        return dict(_SYNC)

    @router.post("/api/ingest")
    def ingest_url(body: dict, bg: BackgroundTasks) -> dict:
        """Quick-add a single reel URL — downloads + caption in the background (no vision)."""
        url = (body or {}).get("url", "").strip()
        if not re.match(r"^https?://(www\.)?instagram\.com/(reel|reels|p|tv)/[\w-]+", url):
            raise HTTPException(400, "not an Instagram reel URL")

        bg.add_task(_ingest_one, config_path, url)
        return {"accepted": url,
                "note": "downloading in background; refresh in a moment. "
                        "Run sync/backfill for AI extraction."}

    @router.get("/api/dead-letter")
    def dead_letter_list() -> list[dict]:
        """Every reel a sync could not ingest: source, id, reason, url, when."""
        from ...deadletter import dead_letter

        return dead_letter(cfg.output_dir)

    def _dead_row(source: str, rid: str) -> dict:
        # a running sync rewrites sources_state.json; editing it now would race that write
        if _SYNC.get("running"):
            raise HTTPException(409, "a sync is running; try again when it finishes")
        from ...deadletter import dead_letter

        row = next((r for r in dead_letter(cfg.output_dir)
                    if r["source"] == source and r["id"] == rid), None)
        if row is None:
            raise HTTPException(404, f"{rid!r} is not in {source!r}'s dead-letter")
        return row

    @router.post("/api/dead-letter/{source}/{rid}/dismiss")
    def dead_letter_dismiss(source: str, rid: str) -> dict:
        """Stop retrying this one: it leaves the list and later syncs skip it."""
        from ...deadletter import resolve_dead

        _dead_row(source, rid)
        resolve_dead(cfg.output_dir, source, rid, dismiss=True)
        return {"dismissed": rid}

    @router.post("/api/dead-letter/{source}/{rid}/retry")
    def dead_letter_retry(source: str, rid: str) -> dict:
        """Re-attempt one reel now (blocking, one Instagram request). Clears it on success."""
        from ...deadletter import resolve_dead
        from ...sources import pool_ids

        url = _dead_row(source, rid)["url"] or f"https://www.instagram.com/reel/{rid}/"
        if not re.match(r"^https?://(www\.)?instagram\.com/", url):
            raise HTTPException(400, "not a reel; retry text sources with `sync --retry-failed`")
        report = _ingest_one(config_path, url)
        if rid in pool_ids(cfg.data_dir):
            resolve_dead(cfg.output_dir, source, rid)
            return {"ok": True, "id": rid}
        o = report.reels.get(rid)
        why = (o and o.errors.get("ingest")) or "not downloaded, no error reported"
        resolve_dead(cfg.output_dir, source, rid, reason=why)
        return {"ok": False, "id": rid, "reason": why}

    @router.post("/api/import-export")
    async def import_export(request: Request, bg: BackgroundTasks) -> dict:
        """Saved reels from an Instagram data export, no login. Body = the raw ZIP or JSON.

        Raw bytes, not multipart, so the API needs no python-multipart dependency.
        """
        from ...ingest.export import MAX_EXPORT_BYTES, ingest_url_list, urls_from_export

        raw = await request.body()
        if len(raw) > MAX_EXPORT_BYTES:
            raise HTTPException(413, "export too large: request only 'Saved', in JSON format")
        try:
            urls = urls_from_export(raw)
        except Exception as e:
            raise HTTPException(400, f"not a readable export: {e}") from None
        if not urls:
            raise HTTPException(400, "no reel links found: export 'Saved' in JSON format, not HTML")
        bg.add_task(ingest_url_list, config_path, urls)
        return {"found": len(urls),
                "note": f"downloading {len(urls)} reel(s) in the background, no login. "
                        "Private-account reels will fail. Run backfill for AI extraction."}

    return router
