/** Pure text helpers for the reel window: times, dates, safe links, the Markdown of
 *  "Copy all", and find-in-transcript splitting. Ported from the UI kit. */
import type { ReelDetail as WindowReel } from "@/lib/api";

/** 72 -> "1:12". Returns null for anything that is not a real time. */
export function clock(seconds: number | null | undefined): string | null {
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds < 0) return null;
  const s = Math.floor(seconds);
  const [h, m, r] = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), String(s % 60).padStart(2, "0")];
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

export function day(value: string | null): string | null {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : null;
}

/** Only web links may be opened. Blocks "javascript:" and other unsafe addresses. */
export function safeUrl(value: string): string | null {
  try { const u = new URL(value); return u.protocol === "https:" || u.protocol === "http:" ? u.href : null; } catch { return null; }
}

export const factLines = (r: WindowReel) => r.facts.map((f) => { const t = clock(f.timestamp); return `- ${t ? `[${t}] ` : ""}${f.text}`; }).join("\n");

/** Everything in the window as Markdown, skipping empty parts. */
export function toMarkdown(r: WindowReel, note: string): string {
  const parts: [string, string][] = [["Summary", r.summary], ["Key facts", factLines(r)], ["Transcript", r.transcript_text],
    ["On-screen text", r.ocr_text.join("\n")], ["Caption", r.caption], ["My note", note]];
  const link = safeUrl(r.url);
  return [`# ${r.title}`, [r.author && `@${r.author}`, link].filter(Boolean).join(" | "),
    ...parts.filter(([, text]) => text.trim()).map(([name, text]) => `## ${name}\n\n${text.trim()}`)].filter(Boolean).join("\n\n");
}

/** Splits text around matches, so they can be highlighted without inserting HTML. */
export function splitMatches(text: string, query: string): { text: string; hit: boolean }[] {
  const q = query.trim();
  if (!q) return [{ text, hit: false }];
  const pattern = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  return text.split(pattern).map((part, i) => ({ text: part, hit: i % 2 === 1 })).filter((p) => p.text);
}

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
/** True when `text` holds the cited `passage` (or the passage holds all of `text`). A
 *  citation snippet is cut at 300 characters, so only its first 120 must match. */
export function holdsPassage(text: string, passage: string): boolean {
  const [t, p] = [norm(text), norm(passage)];
  return !!t && !!p && (t.includes(p.slice(0, 120)) || p.includes(t));
}

/** Where a cited passage is in a reel: the tab the window opens on, and the fact it marks (-1 for none). */
export function passageAt(r: Pick<WindowReel, "facts" | "summary" | "transcript_text" | "caption" | "ocr_text">, passage: string):
  { tab: "Summary" | "Transcript" | "Key facts" | "Text and caption"; fact: number } {
  const fact = r.facts.findIndex((f) => holdsPassage(f.text, passage));
  if (fact >= 0) return { tab: "Key facts", fact };
  if (holdsPassage(r.transcript_text, passage)) return { tab: "Transcript", fact: -1 };
  if (holdsPassage(r.caption, passage) || holdsPassage(r.ocr_text.join("\n"), passage)) return { tab: "Text and caption", fact: -1 };
  return { tab: "Summary", fact: -1 };
}
