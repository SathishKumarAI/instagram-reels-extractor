/** The Library's filters as plain data: the 11 fields, how they live in the address,
 *  which reels match, the 7 sorts, and a saved search's round trip. Pure functions, no
 *  React. Shared by every Library view, Home's numbers (so a count and its list agree)
 *  and the classic Reels page's saved views (COD-749).
 *  A new filter: a field in DEFAULTS, a test in `matches`, a control in `LibraryPage`. */
import type { ReelSummary, SavedView } from "@/lib/api";

export type Sort = "newest" | "oldest" | "likes" | "comments" | "tokens" | "duration" | "title";
export const SORTS: { value: Sort; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "likes", label: "Most liked" },
  { value: "comments", label: "Most comments" },
  { value: "tokens", label: "Most tokens" },
  { value: "duration", label: "Longest" },
  { value: "title", label: "Title A to Z" },
];

/** value = the most days old a reel may be; the date is the date posted (no added date is stored, Q9) */
export const PERIODS = [
  { value: "7", label: "Past week" },
  { value: "30", label: "Past month" },
  { value: "90", label: "Past 3 months" },
  { value: "365", label: "Past year" },
];

/** "all" hides archived reels, as the classic page does; "everything" shows them too */
export const STATUSES = [
  { value: "starred", label: "Starred" },
  { value: "unread", label: "Unread" },
  { value: "archived", label: "Archived" },
  { value: "everything", label: "Everything, archived too" },
];

export interface LibFilters {
  q: string; genre: string; tag: string; hand_tag: string; collection: string; account: string;
  model: string; status: string; period: string; sort: Sort; min_likes: string;
}
export const DEFAULTS: LibFilters = {
  q: "", genre: "", tag: "", hand_tag: "", collection: "", account: "",
  model: "", status: "all", period: "all", sort: "newest", min_likes: "",
};
export const FIELDS = Object.keys(DEFAULTS) as (keyof LibFilters)[];

export function readFilters(p: URLSearchParams): LibFilters {
  const f = { ...DEFAULTS };
  for (const k of FIELDS) { const v = p.get(k); if (v !== null && v !== "") (f as Record<string, string>)[k] = v; }
  if (!SORTS.some((s) => s.value === f.sort)) f.sort = DEFAULTS.sort;
  return f;
}

/** A copy of `p` with these filter values set; a default value is left out of the address. */
export function writeFilters(p: URLSearchParams, patch: Partial<LibFilters>): URLSearchParams {
  const next = new URLSearchParams(p);
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined || v === "" || v === DEFAULTS[k as keyof LibFilters]) next.delete(k); else next.set(k, String(v));
  }
  return next;
}

export const isFiltered = (f: LibFilters) => FIELDS.some((k) => k !== "sort" && f[k] !== DEFAULTS[k]);

const ts = (s: string | null) => (s ? new Date(s).getTime() : 0);
export const modelOf = (r: ReelSummary) => r.model || r.backend;

export function matches(r: ReelSummary, f: LibFilters, now = Date.now()): boolean {
  const q = f.q.toLowerCase();
  if (q && !(r.title.toLowerCase().includes(q) || r.author.toLowerCase().includes(q) || r.genre.toLowerCase().includes(q) || r.tags.some((t) => t.includes(q)))) return false;
  if (f.tag && !r.tags.includes(f.tag)) return false;
  if (f.genre && r.genre !== f.genre) return false;
  if (f.account && r.author !== f.account) return false;
  if (f.collection && !(r.collections ?? []).includes(f.collection)) return false;
  if (f.hand_tag && !(r.hand_tags ?? []).includes(f.hand_tag)) return false;
  if (f.model && (f.model === "none" ? !!modelOf(r) : modelOf(r) !== f.model)) return false;
  if (f.status !== "everything" && (f.status === "archived" ? !r.archived : r.archived)) return false;
  if (f.status === "starred" && !r.starred) return false;
  if (f.status === "unread" && r.read) return false;
  if (f.period !== "all" && !(r.timestamp && now - ts(r.timestamp) <= Number(f.period) * 86400000)) return false;
  if (f.min_likes && (r.likes ?? 0) < Number(f.min_likes)) return false;
  return true;
}

export function sortReels(rs: ReelSummary[], sort: Sort): ReelSummary[] {
  const val = (r: ReelSummary) => sort === "tokens" ? r.tokens_in + r.tokens_out : sort === "duration" ? (r.duration ?? 0) : sort === "comments" ? (r.comments ?? 0) : (r.likes ?? 0);
  return [...rs].sort((a, b) =>
    sort === "title" ? a.title.localeCompare(b.title)
      : sort === "newest" ? ts(b.timestamp) - ts(a.timestamp)
      : sort === "oldest" ? ts(a.timestamp) - ts(b.timestamp)
      : val(b) - val(a));
}

export const applyFilters = (rs: ReelSummary[], f: LibFilters) => sortReels(rs.filter((r) => matches(r, f)), f.sort);

/** Every field, so a saved search keeps all of them (COD-749: date and search were dropped). */
export const filtersToView = (f: LibFilters): Record<string, string> => Object.fromEntries(FIELDS.map((k) => [k, f[k]]));

/** A saved search back to filters. A field the view does not have keeps its default:
 *  an old view without `sort` sorts newest first, as the page does (COD-749: it switched to likes). */
export function viewToFilters(v: SavedView): LibFilters {
  return readFilters(new URLSearchParams(Object.entries(v.filters ?? {}).filter(([, x]) => typeof x === "string")));
}
