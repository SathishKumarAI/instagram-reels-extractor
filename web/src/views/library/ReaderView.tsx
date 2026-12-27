/** Library > Reader: the filtered list as a numbered title index, and the chosen reel
 *  as a paper. The paper is the classic Reader's (`ReaderPage.tsx` Paper), so Details,
 *  Links, the model diff, Use this version and Re-run stay (L11). Adds Previous, Next,
 *  "N of M", Star, and 4 text sizes kept on this device. The chosen reel is `?reel=`.
 *  Does not own filtering (`LibraryPage.tsx`). */
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Minus, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import type { ReelSummary } from "@/lib/api";
import { useDeviceSetting } from "@/lib/device";
import { cn } from "@/lib/utils";
import { Button, IconButton } from "@/components/ui/button";
import { Paper } from "../ReaderPage";
import type { LibFilters } from "./filters";

// never under 1: the paper already has 12 px labels, the floor
const SIZES = ["1", "1.1", "1.2", "1.35"] as const;
const PAGE = 200;
const day = (s: string | null) => (s ? new Date(s).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "");

export function ReaderView({ reels, selected, onSelect, onFlag, onFilter }: {
  reels: ReelSummary[]; selected: string | null; onSelect: (id: string) => void;
  onFlag: (id: string, key: "starred", v: boolean) => Promise<unknown>; onFilter: (p: Partial<LibFilters>) => void;
}) {
  const [size, setSize] = useDeviceSetting("reels-reader-size", "1", SIZES);
  const [limit, setLimit] = useState(PAGE);
  const i = reels.findIndex((r) => r.id === selected);
  const current = i >= 0 ? reels[i] : undefined;
  // keep a valid choice: the first reel when none or a filtered-out one is chosen
  useEffect(() => { if (reels.length && i < 0) onSelect(reels[0].id); }, [reels, i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (i >= limit) setLimit(i + PAGE); }, [i, limit]);
  const step = (d: number) => { const n = reels[i + d]; if (n) onSelect(n.id); };
  const s = SIZES.indexOf(size);

  return (
    <div className="grid gap-4 md:grid-cols-[18rem_minmax(0,1fr)] lg:grid-cols-[20rem_minmax(0,1fr)]">
      <nav aria-label="Reels to read" className="max-h-64 overflow-y-auto rounded-xl border border-surface0 bg-mantle md:max-h-[calc(100vh-16rem)]">
        <ol>
          {reels.slice(0, limit).map((r, n) => (
            <li key={r.id}>
              <button type="button" aria-current={r.id === selected ? "true" : undefined} onClick={() => onSelect(r.id)}
                className={cn("flex w-full gap-2 border-b border-surface0 px-3 py-2.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  r.id === selected ? "bg-surface0" : "hover:bg-surface0")}>
                <span className="w-7 shrink-0 text-right text-sm tabular-nums text-subtext">{n + 1}</span>
                <span className="min-w-0">
                  <span className="line-clamp-2 text-sm font-semibold text-text">{r.title || r.id}</span>
                  <span className="block truncate text-sm text-subtext">{[r.author, r.genre, day(r.timestamp)].filter(Boolean).join(", ")}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        {reels.length > limit && <Button variant="quiet" className="w-full" onClick={() => setLimit((l) => l + PAGE)}>Show more ({(reels.length - limit).toLocaleString()} left)</Button>}
      </nav>
      <section aria-label="Reading" className="min-w-0 rounded-xl border border-surface0 bg-base">
        <div className="flex flex-wrap items-center gap-2 border-b border-surface0 p-2">
          <IconButton variant="plain" label="Previous" disabled={i <= 0} onClick={() => step(-1)}><ChevronLeft size={18} aria-hidden /></IconButton>
          <IconButton variant="plain" label="Next" disabled={i < 0 || i >= reels.length - 1} onClick={() => step(1)}><ChevronRight size={18} aria-hidden /></IconButton>
          <span className="text-sm tabular-nums text-subtext">{i >= 0 ? `${i + 1} of ${reels.length.toLocaleString()}` : ""}</span>
          <span className="ml-auto" />
          <IconButton variant="plain" label="Smaller text" disabled={s <= 0} onClick={() => setSize(SIZES[s - 1])}><Minus size={18} aria-hidden /></IconButton>
          <IconButton variant="plain" label="Larger text" disabled={s >= SIZES.length - 1} onClick={() => setSize(SIZES[s + 1])}><Plus size={18} aria-hidden /></IconButton>
          {current && (
            <IconButton label={current.starred ? "Remove star" : "Star"} aria-pressed={current.starred} variant={current.starred ? "on" : "plain"}
              onClick={() => onFlag(current.id, "starred", !current.starred).catch(() => toast("Not saved. Nothing changed."))}>
              <Star size={18} aria-hidden fill={current.starred ? "currentColor" : "none"} />
            </IconButton>
          )}
          <Button variant="quiet" onClick={() => toast("Ask about this reel is coming soon: Ask cannot be limited to one reel yet.")}>Ask about this reel <span className="font-normal text-subtext">(soon)</span></Button>
        </div>
        {/* zoom scales the paper's own px sizes, so the 4 sizes need no second set of classes */}
        <div style={{ zoom: Number(size) }}>
          {selected && current ? <Paper key={selected} id={selected} onCollection={(c) => onFilter({ collection: c })} onHandTag={(t) => onFilter({ hand_tag: t })} /> : null}
        </div>
      </section>
    </div>
  );
}
