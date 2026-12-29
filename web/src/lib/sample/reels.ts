/** Invented sample library for sample mode (VITE_SAMPLE=1, dev only). Owns the
 *  reels, their drawn thumbnails and the side data (tags, sources, dead letters).
 *  Does not own the fetch routing: that is `shim.ts`. Every name, number and text
 *  here is made up; nothing is read from data/ or output/. */
import type { DeadReel, ReelDetail, Source } from "@/lib/api";

export const SAMPLE_MARKER = "reels-sample-mode"; // the prod-bundle test greps for this

// small seeded random, so every run draws the same library
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GENRES = ["tutorial", "cooking", "fitness", "tech", "travel", "finance", "science", "music"];
const COLLECTIONS = ["Kitchen shelf", "Learning", "Trips", "Side projects"];
const AUTHORS = ["maple.and.thyme", "dev_with_ana", "trailfinder", "quiet.ledger", "lab_notes_k", "brass_and_beats", "fermentfriends", "coach.noor"];
const TAGS = ["beginner", "recipe", "python", "budget", "hiking", "sourdough", "stretching", "gpu", "invest", "guitar", "physics", "japan"];
const HAND = ["try-this", "weekend", "favourite", "for-mum"];
const MODELS: [string, string][] = [["claude-cli", "claude-haiku-5-5"], ["local", "reels-vision"], ["local->claude-cli", "claude-haiku-5-5"], ["", ""]];

// hand-written rows first: the edge cases a picture must show
const SPECIAL: Partial<ReelDetail>[] = [
  { title: "How to keep a sourdough starter alive through a two-week holiday without a fridge, a friend, or any special equipment at all", genre: "cooking" },
  { title: "Cómo hacer pan sin horno: tres métodos en sartén", genre: "cooking", transcript_language: "Spanish", transcript_translated: true },
  { title: "東京の朝ごはん、500円で食べられる店", genre: "travel", transcript_language: "Japanese", transcript_translated: true },
  { title: "बजट में घर का बना मसाला चाय", genre: "cooking", transcript_language: "Hindi", transcript_translated: true },
  { title: "", genre: "tech" }, // no title: the UI must fall back
  { title: "Reel with no picture", genre: "science", thumbnail_path: null },
  { title: "A thin record: the model found almost nothing", genre: "music", summary: "", facts: [], quality: "thin", quality_why: "0 facts, no summary" },
  { title: "Einfache Übungen für den Rücken im Büro", genre: "fitness", transcript_language: "German", transcript_translated: true },
  // the reel window's messages: not read by a model yet; no speech, no text, no caption
  { title: "Saved yesterday, not read by a model yet", genre: "tech", backend: "", model: "", summary: "", facts: [], quality: "thin", quality_why: "not processed" },
  { title: "A silent reel: no speech, no text, no caption", genre: "music", transcript_text: "", ocr_text: [], caption: "" },
];

function svgThumb(id: string, n: number, title: string): string {
  const r = rng(n + 7);
  const hue = Math.floor(r() * 360);
  const bg = `hsl(${hue} 45% 38%)`;
  const fg = `hsl(${(hue + 40) % 360} 60% 70%)`;
  const shapes = Array.from({ length: 3 }, (_, i) =>
    `<circle cx="${Math.floor(r() * 180)}" cy="${Math.floor(r() * 320)}" r="${20 + Math.floor(r() * 50)}" fill="${fg}" opacity="${0.35 + i * 0.15}"/>`).join("");
  const label = (title || id).slice(0, 2).toUpperCase().replace(/[<&>"]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 320"><rect width="180" height="320" fill="${bg}"/>${shapes}<text x="16" y="300" font-family="sans-serif" font-size="28" font-weight="700" fill="#fff">${label}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function makeReel(n: number): ReelDetail {
  const r = rng(n + 1);
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)];
  const special = SPECIAL[n] ?? {};
  const id = `S${String(n + 1).padStart(5, "0")}`;
  const genre = special.genre ?? pick(GENRES);
  const author = pick(AUTHORS);
  const [backend, model] = "backend" in special ? [special.backend!, special.model!] : pick(MODELS);
  const title = special.title ?? `${genre[0].toUpperCase()}${genre.slice(1)} idea ${n + 1}: ${pick(["a quick start", "the one trick", "five mistakes", "what I wish I knew", "a weekend plan"])}`;
  const tags = [pick(TAGS), pick(TAGS)].filter((t, i, a) => a.indexOf(t) === i);
  const facts = special.facts ?? Array.from({ length: 2 + Math.floor(r() * 5) }, (_, i) => ({
    text: `Sample fact ${i + 1} about ${genre}: ${pick(["use less water", "start slow", "check the label", "write it down", "repeat daily"])}.`,
    timestamp: r() < 0.7 ? Math.floor(r() * 60) : null, frame: null,
  }));
  const day = new Date(Date.UTC(2026, 0, 1) + Math.floor(r() * 360) * 86400000);
  const tin = backend ? 1500 + Math.floor(r() * 4000) : 0;
  const tout = backend ? 300 + Math.floor(r() * 800) : 0;
  const starred = r() < 0.2, archived = r() < 0.1, read = r() < 0.4;
  const hand_tags = r() < 0.3 ? [pick(HAND)] : [];
  return {
    id, title, author, genre, tags,
    collections: r() < 0.7 ? [pick(COLLECTIONS)] : [],
    url: `https://example.com/reel/${id}`,
    thumbnail_path: "thumbnail_path" in special ? null : `sample/${id}.svg`,
    likes: Math.floor(r() * 50000), views: Math.floor(r() * 400000), comments: Math.floor(r() * 900),
    duration: 15 + Math.floor(r() * 75), timestamp: day.toISOString().slice(0, 19),
    has_pdf: r() < 0.15, tokens_in: tin, tokens_out: tout, backend, model,
    starred, read, archived, hand_tags,
    quality: special.quality ?? (facts.length >= 5 ? "rich" : "ok"),
    quality_why: special.quality_why ?? `${facts.length} facts`,
    caption: special.caption ?? `Invented caption for reel ${n + 1}. #${tags.join(" #")}`,
    hashtags: tags,
    summary: special.summary ?? `An invented ${genre} reel by ${author}. It shows a short method and why it works.`,
    structured: { steps: String(2 + (n % 4)) },
    facts,
    transcript_text: special.transcript_text ?? `This is an invented transcript for sample reel ${n + 1}. Nothing here is real.`,
    transcript_language: special.transcript_language ?? "English",
    transcript_translated: special.transcript_translated ?? false,
    ocr_text: special.ocr_text ?? ["SAMPLE", `STEP ${1 + (n % 3)}`],
    video_path: null, pdf_path: null,
    tokens: { input: tin, output: tout, backend, model },
    annotation: { starred, read, archived, tags: hand_tags, note: "" },
  };
}

// shortcut: one size per page load; set VITE_SAMPLE_SIZE=50000 for the big-library checks
export const SAMPLE_SIZE = Number(import.meta.env.VITE_SAMPLE_SIZE) || 60;
export const reels: ReelDetail[] = Array.from({ length: SAMPLE_SIZE }, (_, n) => makeReel(n));
export const byId = new Map(reels.map((x) => [x.id, x]));

const thumbs = new Map<string, string>();
/** A drawn picture, or a broken one for a reel without a picture (the UI's onError path). */
export function thumb(id: string): string {
  const x = byId.get(id);
  if (!x || !x.thumbnail_path) return "data:image/png;base64,";
  if (!thumbs.has(id)) thumbs.set(id, svgThumb(id, Number(id.slice(1)), x.title));
  return thumbs.get(id)!;
}

export const sources: Source[] = [
  { name: "saved-all", url: "https://example.com/saved/all", type: "saved", enabled: true, limit: 0, last_run: "2026-12-20T09:00:00", reels: 48 },
  { name: "kitchen", url: "https://example.com/saved/kitchen", type: "collection", enabled: true, limit: 0, last_run: "2026-12-19T09:00:00", reels: 12 },
  { name: "papers", url: "https://example.com/feed.xml", type: "rss", enabled: false, limit: 20, last_run: null, reels: null },
];

export const deadLetter: DeadReel[] = [
  { source: "saved-all", id: "SDEAD1", reason: "vision failed: invented timeout after 240s", url: "https://example.com/reel/SDEAD1", at: "2026-12-20T09:05:00" },
  { source: "kitchen", id: "SDEAD2", reason: "download failed: invented HTTP 404", url: "https://example.com/reel/SDEAD2", at: "2026-12-19T09:02:00" },
];
