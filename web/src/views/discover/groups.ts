/** For you's groups, worked out in the browser from the reel list (G20 would move them to
 *  the server): Forgotten (unread and posted long ago) and Like what you saved lately
 *  (shares a tag or category with the newest reels). Each pick has its reason. Also the
 *  "Not interested" list, kept on this device. No React here. */
import type { ReelSummary } from "@/lib/api";

export interface Pick { reel: ReelSummary; why: string }
const DAY = 86_400_000, PER_GROUP = 4, LATELY = 5, OLD_DAYS = 90;
const time = (r: ReelSummary) => (r.timestamp ? Date.parse(r.timestamp) : NaN);
const name = (r: ReelSummary) => r.title || "an untitled reel";

/** Unread, not archived, posted over 90 days ago: oldest first. The post date stands in
 *  for "not opened since", which the app does not record (G2). */
export function forgotten(reels: ReelSummary[], now = Date.now()): Pick[] {
  return reels.filter((r) => !r.read && !r.archived && now - time(r) > OLD_DAYS * DAY)
    .sort((a, b) => time(a) - time(b)).slice(0, PER_GROUP)
    .map((r) => ({ reel: r, why: `Posted ${Math.floor((now - time(r)) / (30 * DAY))} months ago, still unread` }));
}

/** The newest reels' tags and categories, and the other reels that share the most of them. */
export function likeLately(reels: ReelSummary[], skip: Set<string> = new Set()): Pick[] {
  const live = reels.filter((r) => !r.archived && !Number.isNaN(time(r)));
  const recent = [...live].sort((a, b) => time(b) - time(a)).slice(0, LATELY);
  const isRecent = new Set(recent.map((r) => r.id));
  const out: (Pick & { n: number })[] = [];
  for (const r of live) {
    if (isRecent.has(r.id) || skip.has(r.id)) continue;
    let best: Pick & { n: number } = { reel: r, why: "", n: 0 };
    for (const s of recent) {
      const shared = r.tags.filter((t) => s.tags.includes(t));
      if (shared.length > best.n) best = { reel: r, n: shared.length, why: `Shares #${shared[0]} with ${name(s)}` };
      else if (!best.n && !best.why && r.genre && r.genre === s.genre) best = { reel: r, n: 0, why: `Same category as ${name(s)}` };
    }
    if (best.why) out.push(best);
  }
  return out.sort((a, b) => b.n - a.n || time(b.reel) - time(a.reel)).slice(0, PER_GROUP).map(({ reel, why }) => ({ reel, why }));
}

const KEY = "reels-discover-hidden";
export function readHidden(): string[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}
export function writeHidden(ids: string[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* kept for this visit */ }
}
