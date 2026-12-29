/** The Library filter bar (UI kit FilterBar, ported onto our Button and Choice): a
 *  search box, the first `visible` filters on the bar and the rest under "More
 *  filters"; below 768 px one "Filters" button opens all of them in a bottom sheet.
 *  Under the bar: the reel count, a removable chip per active filter, and Clear all.
 *  Does not own the filter values or the address (`views/library/useLibraryFilters.ts`). */
import { forwardRef, useState, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Choice, type Option } from "@/components/ui/choice";
import { BottomSheet } from "@/components/ui/sheet";

export interface Filter { key: string; label: string; value: string; options: Option[] }

interface Props {
  query: string; onQuery: (q: string) => void; placeholder?: string;
  filters: Filter[]; visible?: number; onFilter: (key: string, value: string) => void; onClear: () => void;
  found: number; total: number; children?: ReactNode; extra?: ReactNode;
}

export const FilterBar = forwardRef<HTMLInputElement, Props>(function FilterBar(
  { query, onQuery, placeholder = "Search title, author or tag", filters, visible = 3, onFilter, onClear, found, total, children, extra }, ref) {
  const [sheet, setSheet] = useState(false);
  const more = filters.slice(visible);
  const active = filters.filter((f) => f.value);
  const hidden = more.filter((f) => f.value).length;
  const choices = (list: Filter[], wide?: boolean) => list.map((f) => <Choice key={f.key} wide={wide} label={f.label} options={f.options} value={f.value} onChange={(v) => onFilter(f.key, v)} />);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex min-h-11 min-w-0 flex-1 basis-56 items-center gap-2 rounded-lg border border-surface2 bg-mantle px-3 text-subtext focus-within:outline focus-within:outline-2 focus-within:outline-accent sm:max-w-sm">
          <Search size={16} aria-hidden /><span className="sr-only">Search your library</span>
          <input ref={ref} type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-[15px] text-text outline-none placeholder:text-subtext" />
        </label>
        <div className="hidden flex-wrap items-center gap-2 md:flex">
          {choices(filters.slice(0, visible))}
          {more.length > 0 && <Popover.Root>
            <Popover.Trigger asChild><Button variant={hidden ? "on" : "plain"}><SlidersHorizontal size={16} aria-hidden />More filters{hidden > 0 && ` (${hidden})`}</Button></Popover.Trigger>
            <Popover.Portal><Popover.Content align="start" sideOffset={6} className="z-30 grid w-80 gap-2 rounded-xl border border-surface1 bg-mantle p-3 shadow-xl">
              {choices(more, true)}
            </Popover.Content></Popover.Portal>
          </Popover.Root>}
        </div>
        <Button variant={active.length ? "on" : "plain"} className="md:hidden" onClick={() => setSheet(true)}>
          <SlidersHorizontal size={16} aria-hidden />Filters{active.length > 0 && ` (${active.length})`}
        </Button>
        {children}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm text-subtext">
        <span role="status">{found === total ? `${total.toLocaleString()} ${total === 1 ? "reel" : "reels"}` : `${found.toLocaleString()} of ${total.toLocaleString()} reels`}</span>
        {active.map((f) => { const name = f.options.find((o) => o.value === f.value)?.label ?? f.value; return (
          <button key={f.key} type="button" aria-label={`Remove filter ${f.label}: ${name}`} onClick={() => onFilter(f.key, "")} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-surface0 px-2.5 font-medium text-text hover:bg-surface1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">{f.label}: {name}<X size={14} aria-hidden /></button>); })}
        {(active.length > 0 || query) && <Button variant="quiet" className="min-h-9 px-2" onClick={onClear}>Clear all</Button>}
        {extra}
      </div>
      {sheet && <BottomSheet id="filters-sheet" title="Filters" onClose={() => setSheet(false)}>
        <div className="grid gap-2">{choices(filters, true)}</div>
        <Button variant="main" className="mt-4 w-full" onClick={() => setSheet(false)}>Show {found.toLocaleString()} reels</Button>
      </BottomSheet>}
    </div>
  );
});
