/** Surprise me: a random reel that is not one of the last 20 it showed (kept on this
 *  device). With 20 reels or fewer it only avoids the one shown last. */
const KEY = "reels-surprise-recent";
const AVOID = 20;

export function pickSurprise(ids: string[], random = Math.random): string | null {
  if (!ids.length) return null;
  let recent: string[] = [];
  try { recent = JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { recent = []; }
  const keep = ids.length > AVOID ? recent.slice(-AVOID) : recent.slice(-1);
  const pool = ids.filter((id) => !keep.includes(id));
  const id = (pool.length ? pool : ids)[Math.floor(random() * (pool.length || ids.length))];
  try { localStorage.setItem(KEY, JSON.stringify([...recent, id].slice(-AVOID))); } catch { /* this visit only */ }
  return id;
}
