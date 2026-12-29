/** Library > Table: sortable headings, Choose columns (the kit's 6 by default, every
 *  classic column one tick away, L8), a sticky header, the bulk bar (Star, Archive, Copy
 *  list, Export CSV, Excel, Markdown of the selected rows, Clear, L9) and virtual rows:
 *  only the rows in view are in the page, so 50,000 reels scroll smoothly.
 *  Does not own filtering or the open reel (`LibraryPage.tsx`). */
import { useEffect, useMemo, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { ArrowDown, ArrowUp, Archive, Columns3, Copy, Download, ExternalLink, Star } from "lucide-react";
import { toast } from "sonner";
import type { ReelSummary } from "@/lib/api";
import { useDeviceSetting } from "@/lib/device";
import { cn, fmtNum } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/controls";
import { CollectionChip } from "@/components/TagChip";
import { ModelBadge } from "@/components/ModelBadge";
import type { LibFilters } from "./filters";

type Key = "n" | "title" | "author" | "genre" | "collections" | "backend" | "tags" | "timestamp" | "duration" | "status" | "likes" | "comments" | "tokens_in" | "tokens_out" | "link";
interface Col { key: Key; label: string; num?: boolean; sort?: (r: ReelSummary) => number | string; w: string }
const status = (r: ReelSummary) => (r.archived ? "Archived" : r.starred ? "Starred" : r.read ? "Read" : "Unread");
export const COLS: Col[] = [
  { key: "n", label: "#", w: "w-14" },
  { key: "title", label: "Reel", sort: (r) => r.title.toLowerCase(), w: "w-80" },
  { key: "author", label: "Author", sort: (r) => r.author.toLowerCase(), w: "w-40" },
  { key: "genre", label: "Category", sort: (r) => r.genre, w: "w-32" },
  { key: "collections", label: "Collections", w: "w-44" },
  { key: "backend", label: "Model", sort: (r) => r.model || r.backend, w: "w-32" },
  { key: "tags", label: "Tags", w: "w-48" },
  { key: "timestamp", label: "Posted", sort: (r) => r.timestamp ?? "", w: "w-32" },
  { key: "duration", label: "Length", num: true, sort: (r) => r.duration ?? 0, w: "w-24" },
  { key: "status", label: "Status", sort: status, w: "w-28" },
  { key: "likes", label: "Likes", num: true, sort: (r) => r.likes ?? 0, w: "w-24" },
  { key: "comments", label: "Comments", num: true, sort: (r) => r.comments ?? 0, w: "w-28" },
  { key: "tokens_in", label: "Tokens in", num: true, sort: (r) => r.tokens_in, w: "w-28" },
  { key: "tokens_out", label: "Tokens out", num: true, sort: (r) => r.tokens_out, w: "w-28" },
  { key: "link", label: "Link", w: "w-16" },
];
// the kit's 6 columns; the rest are under Choose columns
const KIT: Key[] = ["title", "genre", "tags", "timestamp", "duration", "status"];
const ROW = 44; // px; every row is one line high, so the window can be worked out
const OVERSCAN = 8;
const clock = (s: number | null) => (s == null ? "" : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`);
const day = (s: string | null) => (s ? new Date(s).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "");

export interface TableProps {
  reels: ReelSummary[]; filters: LibFilters; sortKey: string | null;
  onSort: (key: string | null) => void; onOpen: (id: string) => void;
  onFilter: (p: Partial<LibFilters>) => void;
  onBulk: (ids: string[], key: "starred" | "archived", v: boolean) => void;
}

/** "likes:-1" -> the column and its direction; `null` keeps the Library's sort. */
export function sortRows(rows: ReelSummary[], sortKey: string | null): ReelSummary[] {
  if (!sortKey) return rows;
  const [key, d] = sortKey.split(":");
  const col = COLS.find((c) => c.key === key);
  if (!col?.sort) return rows;
  const dir = d === "1" ? 1 : -1;
  return [...rows].sort((a, b) => { const x = col.sort!(a), y = col.sort!(b); return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * dir; });
}

export function TableView({ reels, filters, sortKey, onSort, onOpen, onFilter, onBulk }: TableProps) {
  const [shown, setShown] = useDeviceSetting<string>("reels-table-columns", KIT.join(","), [] as string[]);
  const cols = useMemo(() => { const on = new Set(shown.split(",")); return COLS.filter((c) => c.key === "title" || on.has(c.key)); }, [shown]);
  const rows = useMemo(() => sortRows(reels, sortKey), [reels, sortKey]);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const box = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);
  const [height, setHeight] = useState(600);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setHeight(el.clientHeight || 600);
    fit();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  // a new filter starts at the top
  useEffect(() => { box.current?.scrollTo?.({ top: 0 }); setTop(0); }, [reels.length]);

  const start = Math.max(0, Math.floor(top / ROW) - OVERSCAN);
  const end = Math.min(rows.length, Math.ceil((top + height) / ROW) + OVERSCAN);
  const ids = [...sel];
  const allOn = rows.length > 0 && sel.size === rows.length;
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const copyList = () => {
    const lines = rows.filter((r) => sel.has(r.id)).map((r) => `- ${r.title} | ${r.url}${r.tags.length ? "  " + r.tags.map((t) => "#" + t).join(" ") : ""}`);
    navigator.clipboard.writeText(lines.join("\n")).then(() => toast(`Copied ${lines.length} reels`), () => toast("Could not copy. Export the list instead."));
  };
  const soon = (what: string) => toast(`${what} is coming soon: it needs a bulk request the server does not have yet.`);
  const exp = (fmt: string) => `/api/export.${fmt}?ids=${ids.join(",")}`;
  const head = (c: Col) => {
    const [k, d] = (sortKey ?? "").split(":");
    const on = k === c.key;
    if (!c.sort) return <span>{c.label}</span>;
    return (
      <button type="button" onClick={() => onSort(on && d === "-1" ? `${c.key}:1` : on && d === "1" ? null : `${c.key}:-1`)}
        aria-label={`Sort by ${c.label}${on ? (d === "-1" ? ", now highest first" : ", now lowest first") : ""}`}
        className="inline-flex min-h-10 items-center gap-1 font-semibold hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
        {c.label}{on && (d === "-1" ? <ArrowDown size={14} aria-hidden /> : <ArrowUp size={14} aria-hidden />)}
      </button>
    );
  };
  const cell = (c: Col, r: ReelSummary, i: number) => {
    switch (c.key) {
      case "n": return <span className="text-subtext">{i + 1}</span>;
      case "title": return <button type="button" onClick={() => onOpen(r.id)} className="block max-w-full truncate text-left font-semibold text-text hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">{r.title || r.id}</button>;
      case "author": return r.author;
      case "genre": return r.genre;
      case "collections": return <span className="flex gap-1 overflow-hidden">{(r.collections ?? []).map((x) => <CollectionChip key={x} name={x} onClick={() => onFilter({ collection: x })} />)}</span>;
      case "backend": return <ModelBadge backend={r.backend} model={r.model} size="xs" />;
      case "tags": return <span className="text-subtext">{r.tags.slice(0, 3).map((t) => `#${t}`).join(" ")}</span>;
      case "timestamp": return day(r.timestamp);
      case "duration": return clock(r.duration);
      case "status": return status(r);
      case "likes": return fmtNum(r.likes);
      case "comments": return fmtNum(r.comments);
      case "tokens_in": return r.tokens_in || "";
      case "tokens_out": return r.tokens_out || "";
      case "link": return <a href={r.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${r.title || r.id} on Instagram`} className="inline-flex min-h-9 items-center text-accent"><ExternalLink size={16} aria-hidden /></a>;
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex min-h-11 items-center gap-2 text-sm text-text">
          Min likes
          <input type="number" min={0} inputMode="numeric" value={filters.min_likes} onChange={(e) => onFilter({ min_likes: e.target.value.replace(/\D/g, "") })}
            className="h-11 w-28 rounded-lg border border-surface2 bg-mantle px-3 text-[15px] text-text focus:outline focus:outline-2 focus:outline-accent" />
        </label>
        <Popover.Root>
          <Popover.Trigger asChild><Button variant="plain"><Columns3 size={16} aria-hidden />Choose columns</Button></Popover.Trigger>
          <Popover.Portal><Popover.Content align="start" sideOffset={6} className="z-[60] grid w-64 rounded-xl border border-surface1 bg-mantle p-3 shadow-xl">
            {COLS.filter((c) => c.key !== "title").map((c) => (
              <Checkbox key={c.key} label={c.key === "n" ? "Row number" : c.label} checked={cols.includes(c)}
                onChange={(on) => setShown(COLS.filter((x) => (x.key === c.key ? on : cols.includes(x))).map((x) => x.key).join(","))} />
            ))}
          </Popover.Content></Popover.Portal>
        </Popover.Root>
        {sortKey && <Button variant="quiet" onClick={() => onSort(null)}>Use the Library sort</Button>}
      </div>

      {sel.size > 0 && (
        <div role="region" aria-label="Bulk actions" className="flex flex-wrap items-center gap-2 rounded-xl border border-accent bg-surface0 p-2">
          <span className="px-2 text-sm font-semibold text-text" role="status">{sel.size.toLocaleString()} selected</span>
          <Button variant="plain" onClick={() => onBulk(ids, "starred", true)}><Star size={16} aria-hidden />Star</Button>
          <Button variant="plain" onClick={() => onBulk(ids, "archived", true)}><Archive size={16} aria-hidden />Archive</Button>
          <Button variant="plain" onClick={copyList}><Copy size={16} aria-hidden />Copy list</Button>
          <a href={exp("csv")} download className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-surface1 bg-mantle px-3 text-sm font-semibold text-text hover:bg-surface0"><Download size={16} aria-hidden />CSV</a>
          <a href={exp("xlsx")} download className="inline-flex min-h-11 items-center rounded-lg border border-surface1 bg-mantle px-3 text-sm font-semibold text-text hover:bg-surface0">Excel</a>
          <a href={exp("md")} download className="inline-flex min-h-11 items-center rounded-lg border border-surface1 bg-mantle px-3 text-sm font-semibold text-text hover:bg-surface0">Markdown</a>
          {["Add tags", "Add to collection", "Move to category", "Run again", "Delete"].map((w) => (
            <Button key={w} variant={w === "Delete" ? "danger" : "quiet"} onClick={() => soon(w)}>{w} <span className="font-normal text-subtext">(soon)</span></Button>
          ))}
          <Button variant="quiet" onClick={() => setSel(new Set())}>Clear</Button>
        </div>
      )}

      <div ref={box} onScroll={(e) => setTop(e.currentTarget.scrollTop)} tabIndex={0} aria-label="Reels table"
        className="h-[calc(100vh-22rem)] min-h-[22rem] overflow-auto rounded-xl border border-surface0 bg-mantle focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
        <table className="w-max min-w-full table-fixed border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-mantle text-left text-subtext shadow-[0_1px_0_rgb(var(--ctp-surface0))]">
            <tr className="h-11">
              <th className="w-12 px-3"><input type="checkbox" aria-label="Select all" checked={allOn} onChange={() => setSel(allOn ? new Set() : new Set(rows.map((r) => r.id)))} className="h-5 w-5 accent-[rgb(var(--ctp-ink-mauve))]" /></th>
              {cols.map((c) => <th key={c.key} scope="col" className={cn("px-3", c.w, c.num && "text-right")}>{head(c)}</th>)}
            </tr>
          </thead>
          <tbody>
            {start > 0 && <tr aria-hidden style={{ height: start * ROW }} />}
            {rows.slice(start, end).map((r, j) => {
              const i = start + j;
              return (
                <tr key={r.id} className={cn("h-11 border-t border-surface0", sel.has(r.id) && "bg-surface0")}>
                  <td className="px-3"><input type="checkbox" aria-label={`Select ${r.title || r.id}`} checked={sel.has(r.id)} onChange={() => toggle(r.id)} className="h-5 w-5 accent-[rgb(var(--ctp-ink-mauve))]" /></td>
                  {cols.map((c) => <td key={c.key} className={cn("truncate whitespace-nowrap px-3 text-text", c.num && "text-right tabular-nums")}>{cell(c, r, i)}</td>)}
                </tr>
              );
            })}
            {end < rows.length && <tr aria-hidden style={{ height: (rows.length - end) * ROW }} />}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-subtext">Showing {rows.length ? `${start + 1} to ${end}` : "0"} of {rows.length.toLocaleString()} (rows in view are drawn as you scroll)</p>
    </div>
  );
}
