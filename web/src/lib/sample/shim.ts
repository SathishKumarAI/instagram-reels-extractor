/** Sample mode's fetch guard. `installSample()` replaces `window.fetch` so every
 *  `/api/` request is answered here from the invented library in `reels.ts`, and
 *  never reaches the network; other requests (Vite, fonts) pass through. Writes
 *  change memory only and are gone on reload. Loaded by `main.tsx` only when
 *  `import.meta.env.DEV` and `VITE_SAMPLE=1`, so `vite build` drops this file.
 *  Add an endpoint: a row in ROUTES, matched top to bottom. */
import { api, type Candidate, type SavedView, type ReelDetail } from "@/lib/api";
import { byId, deadLetter, reels, sources, thumb, SAMPLE_MARKER } from "./reels";

type Handler = (m: RegExpMatchArray, body: any, q: URLSearchParams) => unknown;
class HttpError extends Error { constructor(public status: number, msg: string) { super(msg); } }

const OFF = "Sample mode: this runs nothing and makes no outside request.";
const PRICE_IN = 1e-6, PRICE_OUT = 5e-6; // invented prices, sample only
const cost = (r: ReelDetail) => +(r.tokens_in * PRICE_IN + r.tokens_out * PRICE_OUT).toFixed(4);
const views: SavedView[] = [{ name: "Starred cooking", filters: { genre: "cooking", status: "starred" } }];
const candidates: Candidate[] = Array.from({ length: 5 }, (_, i) => ({
  id: `C${i + 1}`, url: `https://example.com/candidate/${i + 1}`, caption: `Invented candidate ${i + 1}: a reel like the ones you save.`,
  author: ["new.cook", "tiny_lab", "map_lines", "calm.coin", "riff_daily"][i], thumbnail_url: "", source: "saved-all",
  collection: ["Kitchen shelf", "Learning", "Trips", "Learning", "Side projects"][i], score: 0.9 - i * 0.1,
  why: "Shares tags with 3 reels you saved", state: "new", found_on: "2026-12-20",
}));
const idle = { running: false, done: 0, total: 0, current: "", backends: [] as string[], errors: [] as string[] };

function hits(q: string, k: number) {
  const s = q.toLowerCase();
  return reels.filter((r) => `${r.title} ${r.summary} ${r.tags.join(" ")}`.toLowerCase().includes(s)).slice(0, k).map((r, i) => ({
    reel_id: r.id, title: r.title, url: r.url, kind: i % 2 ? "fact" : "summary", text: r.summary,
    score: +(0.9 - i * 0.05).toFixed(2), timestamp: r.facts[0]?.timestamp ?? null, collections: r.collections,
  }));
}

function stats() {
  const group = (key: (r: ReelDetail) => string) => {
    const m = new Map<string, ReelDetail[]>();
    for (const r of reels) m.set(key(r), [...(m.get(key(r)) ?? []), r]);
    return [...m.entries()];
  };
  const sum = (xs: ReelDetail[]) => ({ reels: xs.length, tokens_in: xs.reduce((a, r) => a + r.tokens_in, 0), tokens_out: xs.reduce((a, r) => a + r.tokens_out, 0), cost_usd: +xs.reduce((a, r) => a + cost(r), 0).toFixed(2) });
  const tagCount = new Map<string, number>();
  for (const r of reels) for (const t of r.tags) tagCount.set(t, (tagCount.get(t) ?? 0) + 1);
  const all = sum(reels);
  return {
    total_reels: all.reels, tokens_in: all.tokens_in, tokens_out: all.tokens_out, cost_usd: all.cost_usd,
    cost_note: "Sample mode: invented prices.",
    categories: group((r) => r.genre).map(([genre, xs]) => ({ genre, ...sum(xs) })),
    by_model: group((r) => r.model || "(no provenance)").map(([model, xs]) => ({ model, backend: xs[0].backend, ...sum(xs) })),
    top_tags: [...tagCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10),
  };
}

function reel(id: string) {
  const r = byId.get(id);
  if (!r) throw new HttpError(404, `no reel ${id}`);
  return r;
}

const variant = (backend: string, model: string, r: ReelDetail) => ({
  name: backend, backend, model, summary: r.summary, tags: r.tags, structured: r.structured,
  facts: r.facts.map((f) => f.text), elapsed_s: 4.2, cost_usd: backend === "local" ? 0 : cost(r), created_at: "2026-12-20T09:00:00",
});

const ROUTES: [string, RegExp, Handler][] = [
  ["GET", /^\/api\/reels$/, () => reels],
  ["GET", /^\/api\/reels\/([^/]+)$/, (m) => reel(m[1])],
  ["GET", /^\/api\/reels\/([^/]+)\/similar$/, (m) => { const r = reel(m[1]); return hits(r.genre, 5).filter((h) => h.reel_id !== r.id).slice(0, 4); }],
  ["POST", /^\/api\/reels\/([^/]+)\/annotate$/, (m, b) => {
    const r = reel(m[1]);
    for (const k of ["starred", "read", "archived"] as const) if (k in b) { r[k] = b[k]; r.annotation[k] = b[k]; }
    if ("note" in b) r.annotation.note = b.note;
    if ("tags" in b) { r.hand_tags = b.tags; r.annotation.tags = b.tags; }
    return { ok: true };
  }],
  ["GET", /^\/api\/reels\/([^/]+)\/variants\/diff$/, (m) => {
    const r = reel(m[1]);
    return { reel_id: r.id, available: ["claude-cli", "local"], a: "claude-cli", b: "local",
      variants: { "claude-cli": variant("claude-cli", "claude-haiku-5-5", r), local: variant("local", "reels-vision", r) },
      diff: { a: "claude-cli", b: "local", shared: r.facts.slice(0, 1).map((f) => ({ a: f.text, b: f.text, score: 0.92 })), only_a: r.facts.slice(1).map((f) => f.text), only_b: [] } };
  }],
  ["POST", /^\/api\/reels\/([^/]+)\/compare$/, (m, b) => ({ reel_id: m[1], variants: {}, diff: {}, errors: Object.fromEntries((b.backends ?? []).map((x: string) => [x, OFF])) })],
  ["POST", /^\/api\/reels\/([^/]+)\/promote$/, (m, b) => ({ reel_id: m[1], promoted: b.variant, previous: "claude-cli" })],
  ["GET", /^\/api\/stats$/, stats],
  ["GET", /^\/api\/search$/, (_m, _b, q) => hits(q.get("q") ?? "", Number(q.get("k")) || 8)],
  ["POST", /^\/api\/chat$/, (_m, b) => {
    const cites = hits(String(b.question ?? "").split(/\s+/)[0] ?? "", 3);
    return { answer: `Sample answer to "${b.question}". It is invented and cites sample reels only.`, note: null,
      citations: cites.map((h) => ({ reel_id: h.reel_id, title: h.title, url: h.url, score: h.score, snippet: h.text, timestamp: h.timestamp, collections: h.collections })) };
  }],
  ["GET", /^\/api\/knowledge$/, () => ({ total_reels: reels.length, topics: ["cooking", "tech", "travel"].map((g) => {
    const xs = reels.filter((r) => r.genre === g);
    return { name: g, reel_count: xs.length, hashtags: [...new Set(xs.flatMap((r) => r.tags))].slice(0, 5), overview: `Invented overview of the ${g} reels.`,
      reels: xs.slice(0, 8).map((r) => ({ id: r.id, title: r.title, url: r.url, author: r.author, summary: r.summary, thumbnail_path: r.thumbnail_path })),
      facts: xs.slice(0, 3).flatMap((r) => r.facts.slice(0, 1).map((f) => ({ reel_id: r.id, text: f.text, timestamp: f.timestamp }))) };
  }) })],
  ["POST", /^\/api\/knowledge\/rebuild$/, () => ({ ok: true })],
  ["GET", /^\/api\/tags$/, () => {
    const m = new Map<string, { count: number; cols: Map<string, number> }>();
    for (const r of reels) for (const t of r.tags) {
      const e = m.get(t) ?? { count: 0, cols: new Map() };
      e.count++;
      for (const c of r.collections) e.cols.set(c, (e.cols.get(c) ?? 0) + 1);
      m.set(t, e);
    }
    return [...m.entries()].map(([tag, e]) => ({ tag, count: e.count, collections: [...e.cols.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count })) }));
  }],
  ["POST", /^\/api\/tags\/rename$/, (_m, b) => {
    let n = 0;
    for (const r of reels) if (r.tags.includes(b.from)) { n++; r.tags = [...new Set(r.tags.map((t) => (t === b.from ? b.to : t)).filter(Boolean))]; }
    return { reels_updated: n };
  }],
  ["GET", /^\/api\/views$/, () => views],
  ["POST", /^\/api\/views$/, (_m, b) => { const i = views.findIndex((v) => v.name === b.name); if (i >= 0) views.splice(i, 1); views.push(b); return views; }],
  ["POST", /^\/api\/views\/([^/]+)\/delete$/, (m) => { const i = views.findIndex((v) => v.name === decodeURIComponent(m[1])); if (i >= 0) views.splice(i, 1); return views; }],
  ["GET", /^\/api\/discover$/, (_m, _b, q) => candidates.filter((c) => c.state === (q.get("state") ?? "new"))],
  ["GET", /^\/api\/discover\/status$/, () => ({ running: false, error: "", summary: { found: 5, kept: 5, requests_used: 0, request_budget: 40, stopped_early: "", pending: 5 } })],
  ["POST", /^\/api\/discover\/run$/, () => ({ running: false, error: OFF })],
  ["POST", /^\/api\/discover\/([^/]+)\/([^/]+)$/, (m) => {
    const c = candidates.find((x) => x.id === m[1]);
    const to = ({ accept: "accepted", reject: "rejected", snooze: "snoozed" } as Record<string, Candidate["state"]>)[m[2]];
    if (c && to) c.state = to;
    return { ok: true };
  }],
  ["GET", /^\/api\/sources$/, () => sources],
  ["POST", /^\/api\/sources$/, (_m, b) => { const s = { name: b.name || `source-${sources.length + 1}`, url: b.url, type: b.type, enabled: true, limit: 0, last_run: null, reels: null }; sources.push(s); return s; }],
  ["POST", /^\/api\/sources\/([^/]+)\/toggle$/, (m) => { const s = sources.find((x) => x.name === decodeURIComponent(m[1])); if (!s) throw new HttpError(404, "no source"); s.enabled = !s.enabled; return s; }],
  ["GET", /^\/api\/sync\/status$/, () => ({
    running: false, backend: "local", ingested: reels.length, sources: sources.length, error: "", live: false, log_age_sec: null,
    stages: ["fetch", "download", "vision", "index"], stage: "", progress: {},
    log: ["sample mode: no sync has run", "sample mode: this log is invented"],
    source_state: sources.map((s) => ({ name: s.name, last_run: s.last_run ?? null, runs: 3, current: s.reels ?? 0, new: 0, ingested: s.reels ?? 0, failed: 1, error: "" })),
    report: { started_at: "2026-12-20T09:00:00", finished_at: "2026-12-20T09:12:00", summary: { total_reels: reels.length, with_errors: 2, clean: reels.length - 2 }, stages: { vision: { ok: reels.length - 2, error: 2 }, index: { ok: reels.length } } },
  })],
  ["POST", /^\/api\/sync$/, () => ({ running: false, backend: "local", ingested: 0, sources: sources.length, error: OFF })],
  ["GET", /^\/api\/dead-letter$/, () => deadLetter],
  ["POST", /^\/api\/dead-letter\/([^/]+)\/([^/]+)\/retry$/, (m) => ({ ok: false, id: decodeURIComponent(m[2]), reason: OFF })],
  ["POST", /^\/api\/dead-letter\/([^/]+)\/([^/]+)\/dismiss$/, (m) => { const i = deadLetter.findIndex((d) => d.id === decodeURIComponent(m[2])); if (i >= 0) deadLetter.splice(i, 1); return { dismissed: m[2] }; }],
  ["GET", /^\/api\/version$/, () => ({ version: "0.0.0-sample", changelog: { version: "0.0.0-sample", date: "2026-12-28", intro: ["Sample mode: an invented changelog."], sections: [{ title: "Added", header: [], rows: [], text: ["Sample mode with 60 invented reels."] }] } })],
  ["GET", /^\/api\/profiles$/, () => [
    { name: "claude-cli", kind: "claude", model: "claude-haiku-5-5", installed: true, notes: "sample" },
    { name: "local", kind: "ollama", model: "reels-vision", installed: true, notes: "sample" },
  ]],
  ["GET", /^\/api\/compare\/scoreboard$/, () => ({ reels_compared: 12, avg_disagreement: 0.31, backends: [
    { backend: "claude-cli", model: "claude-haiku-5-5", reels: 12, avg_facts: 6.1, avg_tags: 5.2, avg_summary_chars: 410, avg_seconds: 9.8, avg_structured_fields: 3.1, cost_usd: 0.42, cost_per_reel: 0.035, empty: 0, salvaged: 0, empty_rate: 0 },
    { backend: "local", model: "reels-vision", reels: 12, avg_facts: 3.4, avg_tags: 4.0, avg_summary_chars: 220, avg_seconds: 5.1, avg_structured_fields: 1.8, cost_usd: 0, cost_per_reel: 0, empty: 1, salvaged: 2, empty_rate: 0.08 },
  ] })],
  ["GET", /^\/api\/compare\/status$/, () => idle],
  ["POST", /^\/api\/compare\/(batch|cancel)$/, () => ({ ...idle, errors: [OFF] })],
  ["POST", /^\/api\/ingest$/, (_m, b) => ({ accepted: b.url, note: OFF })],
  ["POST", /^\/api\/import-export$/, () => ({ found: 0, note: OFF })],
  ["GET", /^\/api\/(health|report)$/, () => ({ ok: true, sample: true })],
];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/** Answer one `/api/` request from memory. Exported for the test. */
export async function answer(method: string, url: URL, rawBody: unknown): Promise<Response> {
  let body: any = {};
  if (typeof rawBody === "string") { try { body = JSON.parse(rawBody); } catch { body = {}; } }
  for (const [verb, re, fn] of ROUTES) {
    const m = url.pathname.match(re);
    if (m && verb === method) {
      try { return json(fn(m, body, url.searchParams)); }
      catch (e) { return json({ detail: String((e as Error).message) }, e instanceof HttpError ? e.status : 500); }
    }
  }
  return json({ detail: `Sample mode has no route for ${method} ${url.pathname}` }, 404);
}

export function installSample(): void {
  const real = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const href = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(href, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith("/api/")) return real(input, init);
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
    return answer(method, url, init?.body);
  };
  // pictures and video are <img>/<video> src, not fetch: point them at drawn SVGs, never /api/media
  api.media = (id, kind) => (kind === "thumbnail" ? thumb(id) : "data:,");
  document.documentElement.dataset.sample = SAMPLE_MARKER;
  console.info(`[${SAMPLE_MARKER}] ${reels.length} invented reels; /api/ is answered in the browser.`);
}
