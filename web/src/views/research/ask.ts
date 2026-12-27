/** Ask's pure logic: what an `/api/chat` reply means (the message to show), and the
 *  answer text cut into words and numbered citations. No React here. The notes are
 *  the server's own strings (`src/reels_scrap/chat/rag.py`); change both together. */
import type { Answer, Citation } from "@/lib/api";

/** What one reply means for the screen. */
export type Outcome =
  | "answer"          // an answer with numbered sources
  | "not-in-library"  // nothing in the library covers it
  | "empty-library"   // no reels at all
  | "ai-off"          // the config sends nothing to a text model (rag.py TEXT_OFF)
  | "ai-down"         // the text model did not answer
  | "slow-model"      // the model did not fit the graphics card
  | "limit-reached";  // the monthly limit (no server sends this yet: G30)

export function outcomeOf(a: Answer): Outcome {
  const note = a.note ?? "";
  if (/monthly limit reached/i.test(note)) return "limit-reached";
  if (a.answer === null) {
    if (/archive is empty/i.test(note)) return "empty-library";
    if (/^chat is off/i.test(note)) return "ai-off";
    if (/gpu|offload|processor/i.test(note)) return "slow-model";
    return "ai-down";
  }
  // shortcut: "no source cited" stands for "not covered"; a server verdict would be better (G12)
  if (!a.citations.length || !cited(a.answer, a.citations).size) return "not-in-library";
  return "answer";
}

/** True when the note says most of the monthly limit is used (no server sends it yet: G30). */
export const limitNear = (a: Answer) => /\d+% of (your|the) monthly limit/i.test(a.note ?? "");

// [id] or [id @ mm:ss], as rag.py _CITE_RE reads them
const CITE = /\[([A-Za-z0-9_-]+)(?:\s*@\s*([0-9:]+))?\]/g;

/** The ids the answer cites that are real sources. A marker for anything else is not
 *  a source and is never drawn as one. */
export function cited(answer: string, sources: Citation[]): Set<string> {
  const ids = new Set(sources.map((s) => s.reel_id));
  return new Set([...answer.matchAll(CITE)].map((m) => m[1]).filter((id) => ids.has(id)));
}

export type Part = { text: string } | { n: number; id: string };

/** The answer as text and citation numbers. Number n is the n-th source in the
 *  sources list; an unknown marker is dropped, with its space. */
export function numbered(answer: string, sources: Citation[]): Part[] {
  const index = new Map(sources.map((s, i) => [s.reel_id, i + 1]));
  const out: Part[] = [];
  let last = 0;
  for (const m of answer.matchAll(CITE)) {
    const before = answer.slice(last, m.index);
    last = m.index! + m[0].length;
    const n = index.get(m[1]);
    const text = n ? before : before.replace(/\s+$/, "");
    if (text) out.push({ text });
    if (n) out.push({ n, id: m[1] });
  }
  if (answer.slice(last)) out.push({ text: answer.slice(last) });
  return out;
}

/** The first `words` words of the parts, for the writing state; citations count as no word. */
export function firstWords(parts: Part[], words: number): Part[] {
  const out: Part[] = [];
  let left = words;
  for (const p of parts) {
    if (!("text" in p)) { out.push(p); continue; }
    const keep: string[] = [];
    let cut = false;
    for (const b of p.text.split(/(\s+)/)) {
      if (/\S/.test(b)) { if (left <= 0) { cut = true; break; } left--; }
      keep.push(b);
    }
    const text = keep.join("");
    if (cut ? text.trim() : text) out.push({ text });
    if (cut) break;
  }
  return out;
}

export const wordCount = (parts: Part[]) => parts.reduce((n, p) => n + ("text" in p ? p.text.split(/\s+/).filter(Boolean).length : 0), 0);

/** The answer with "[1]" numbers and a numbered source list, for Copy and Export. */
export function withSources(question: string, parts: Part[], sources: Citation[]): string {
  const body = parts.map((p) => ("text" in p ? p.text : `[${p.n}]`)).join("");
  const list = sources.map((s, i) => `${i + 1}. ${s.title || s.reel_id}: "${s.snippet}" ${s.url}`).join("\n");
  return `# ${question}\n\n${body}\n\n## Sources\n\n${list}\n`;
}
