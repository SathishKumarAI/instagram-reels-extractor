/** The new Library (`/library`): one page, one filter bar, four views, the reel
 *  window. Owns the wiring: the list (`useReels`), the address (`useLibraryFilters`),
 *  the filter options, the top actions (Manage tags, Hide thumbnails, Add a reel),
 *  Export, Sort, Group by category, Card details, and the `/` key. Each view draws the
 *  list it is given. The old Reels, Table, Board, Reader, Tags and Search addresses
 *  redirect here; the pages are archived (`nav.ts` ARCHIVED, owner 2026-12-28). */
import { useEffect, useMemo, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Download, Eye, EyeOff, KanbanSquare, LayoutGrid, Plus, ScrollText, Star, Table2 } from "lucide-react";
import { toast } from "sonner";
import { api, type Stats } from "@/lib/api";
import { CARD_DETAILS, DETAILS, HIDE_THUMBS, useDeviceSetting } from "@/lib/device";
import { Button } from "@/components/ui/button";
import { Choice, type Option } from "@/components/ui/choice";
import { Switch, ViewSwitch } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/empty-state";
import { SidePanel } from "@/components/ui/sheet";
import { TextDialog } from "@/components/ui/text-dialog";
import { FilterBar, type Filter } from "@/components/library/FilterBar";
import { SearchHits } from "@/components/library/SearchHits";
import { ReelWindow, typing, type Flag } from "@/components/reel/ReelWindow";
import TagsPage from "../archive/TagsPage";
import { applyFilters, isFiltered, modelOf, PERIODS, SORTS, STATUSES, type LibFilters, type Sort } from "./filters";
import { byCategory, GridView, type Details } from "./GridView";
import { SavedSearches } from "./SavedSearches";
import { sortRows, TableView } from "./TableView";
import { BoardView } from "./BoardView";
import { ReaderView } from "./ReaderView";
import { flagsFor } from "./board";
import { useLibraryFilters, type View } from "./useLibraryFilters";
import { useReels } from "./useReels";

const VIEW_LABELS: { value: View; label: string; icon?: React.ReactNode }[] = [
  { value: "grid", label: "Grid", icon: <LayoutGrid size={16} aria-hidden /> },
  { value: "table", label: "Table", icon: <Table2 size={16} aria-hidden /> },
  { value: "board", label: "Board", icon: <KanbanSquare size={16} aria-hidden /> },
  { value: "reader", label: "Reader", icon: <ScrollText size={16} aria-hidden /> },
];

const counted = (values: string[], label = (v: string) => v): Option[] => {
  const m = new Map<string, number>();
  for (const v of values) if (v) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([value, count]) => ({ value, label: label(value), count }));
};

function ExportMenu({ ids, filtered }: { ids: string[]; filtered: boolean }) {
  const q = filtered ? `?ids=${ids.join(",")}` : "";
  const link = "flex min-h-11 items-center rounded-lg px-3 text-sm text-text hover:bg-surface0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";
  return (
    <Popover.Root>
      <Popover.Trigger asChild><Button variant="plain"><Download size={16} aria-hidden />Export</Button></Popover.Trigger>
      <Popover.Portal><Popover.Content align="end" sideOffset={6} className="z-[60] w-64 rounded-xl border border-surface1 bg-mantle p-1.5 shadow-xl">
        <p className="px-3 py-2 text-sm text-subtext">{filtered ? `The ${ids.length} reels shown` : "Every reel"}</p>
        <a className={link} href={`/api/export.csv${q}`} download>CSV</a>
        <a className={link} href={`/api/export.xlsx${q}`} download>Excel (XLSX)</a>
        <a className={link} href={`/api/export.md${q}`} download>Markdown</a>
      </Popover.Content></Popover.Portal>
    </Popover.Root>
  );
}

export default function LibraryPage() {
  const { reels, state, patch, setFlags } = useReels();
  const { params, filters, view, set, setParam, clear, replaceAll } = useLibraryFilters();
  const [stats, setStats] = useState<Stats | null>(null);
  const [hide, setHide] = useDeviceSetting(HIDE_THUMBS, "show", ["show", "hide"] as const);
  const [details, setDetails] = useDeviceSetting<Details>(CARD_DETAILS, "simple", DETAILS);
  const [adding, setAdding] = useState(false);
  const [textHits, setTextHits] = useState<string[]>([]);
  const search = useRef<HTMLInputElement>(null);
  const open = params.get("reel");
  const inText = params.get("in") === "text";
  const grouped = params.get("group") === "category";
  const tsort = params.get("tsort");
  const boardBy = params.get("board") === "category" ? "category" : "status";

  useEffect(() => { api.stats().then(setStats).catch(() => setStats(null)); }, []);

  // the status Board has an Archived column, so with no Status filter it shows archived reels too
  const list = useMemo(() => applyFilters(reels, view === "board" && filters.status === "all" ? { ...filters, status: "everything" } : filters), [reels, filters, view]);
  // Previous and Next follow what the view shows: grouped grid, a table heading's sort, or the list
  const order = useMemo(() => inText ? textHits
    : view === "grid" && grouped ? byCategory(list).flatMap(([, rs]) => rs.map((r) => r.id))
    : view === "table" ? sortRows(list, tsort).map((r) => r.id)
    : list.map((r) => r.id), [inText, textHits, view, grouped, tsort, list]);
  const byId = useMemo(() => new Map(reels.map((r) => [r.id, r])), [reels]);

  // the `/` key focuses search; the reel window owns J, K, S and the arrows
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || typing(e.target) || e.metaKey || e.ctrlKey || open) return;
      e.preventDefault(); search.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const flag = (id: string, key: Flag, value: boolean) => {
    const r = byId.get(id);
    return setFlags(id, { [key]: value }, { [key]: r ? r[key] : !value });
  };
  const openReel = (id: string) => {
    setParam("reel", id);
    const r = byId.get(id);
    if (r && !r.read) flag(id, "read", true).catch(() => {});
  };
  // one request per reel: there is no bulk route yet (G8)
  const bulk = (ids: string[], key: "starred" | "archived", v: boolean) => {
    Promise.allSettled(ids.map((id) => flag(id, key, v))).then((rs) => {
      const bad = rs.filter((r) => r.status === "rejected").length;
      toast(bad ? `${ids.length - bad} of ${ids.length} saved; ${bad} not saved and put back.` : `${key === "starred" ? "Starred" : "Archived"} ${ids.length} reels`);
    });
  };
  // a Board move can set several flags at once (Read clears Starred and Archived)
  const move = (id: string, to: Parameters<typeof flagsFor>[0]) => {
    const r = byId.get(id);
    const next = flagsFor(to);
    const before = Object.fromEntries(Object.keys(next).map((k) => [k, r?.[k as keyof typeof next]]));
    setFlags(id, next, before).catch(() => toast("Not moved. The card is back where it was."));
  };
  const flagFromCard = (id: string, key: "starred" | "archived", v: boolean) =>
    flag(id, key, v).catch(() => toast("Not saved. Nothing changed."));

  // counted over the whole library, once per change to it, not per keystroke
  const options = useMemo(() => ({
    genre: counted(reels.map((r) => r.genre)),
    tag: counted(reels.flatMap((r) => r.tags), (t) => `#${t}`),
    collection: counted(reels.flatMap((r) => r.collections ?? [])),
    account: counted(reels.map((r) => r.author), (a) => `@${a}`),
    hand_tag: counted(reels.flatMap((r) => r.hand_tags ?? [])),
    model: [...counted(reels.map(modelOf)), { value: "none", label: "(no provenance)", count: reels.filter((r) => !modelOf(r)).length }],
  }), [reels]);
  const filterBar: Filter[] = [
    { key: "genre", label: "Category", value: filters.genre, options: options.genre },
    { key: "tag", label: "Tags", value: filters.tag, options: options.tag },
    { key: "period", label: "Date posted", value: filters.period === "all" ? "" : filters.period, options: PERIODS },
    { key: "status", label: "Status", value: filters.status === "all" ? "" : filters.status, options: STATUSES },
    { key: "collection", label: "Collection", value: filters.collection, options: options.collection },
    { key: "account", label: "Account", value: filters.account, options: options.account },
    { key: "hand_tag", label: "Your tags", value: filters.hand_tag, options: options.hand_tag },
    { key: "model", label: "AI model", value: filters.model, options: options.model },
  ];
  const onFilter = (key: string, value: string) => set({ [key]: value || (key === "status" || key === "period" ? "all" : "") } as Partial<LibFilters>);

  const add = (raw: string) => {
    setAdding(false);
    api.ingestUrl(raw.trim()).then((r) => toast(`Added to the queue: ${r.note || r.accepted}`)).catch((e: Error) => toast(`Not added: ${e.message}`));
  };

  const empty = state === "ready" && reels.length === 0;
  const body = inText ? (
    filters.q.trim()
      ? <SearchHits q={filters.q} onHits={setTextHits} onOpen={openReel} onCollection={(c) => set({ collection: c })} />
      : <EmptyState>Type in the search box to search inside transcripts, summaries and facts.</EmptyState>
  ) : state === "loading" ? <EmptyState kind="loading">Loading your library…</EmptyState>
    : state === "error" ? <EmptyState kind="error" title="The library could not be loaded" actions={<Button variant="main" onClick={() => location.reload()}>Try again</Button>}>The server did not answer. Nothing was changed.</EmptyState>
    : empty ? <EmptyState title="No reels yet" actions={<Button variant="main" onClick={() => setAdding(true)}><Plus size={16} aria-hidden />Add a reel</Button>}>Add a reel link, or import your saved reels from Sources.</EmptyState>
    : list.length === 0 ? <EmptyState title="No reels match" actions={<Button variant="plain" onClick={clear}>Clear filters</Button>}>Try fewer filters or other words.</EmptyState>
    : view === "board" ? <BoardView reels={list} by={boardBy} hideThumbs={hide === "hide"} onMove={move} onOpen={openReel}
        onMore={(key) => set(boardBy === "category" ? { genre: key } : { status: key === "read" ? "all" : key }, { view: null })} />
    : view === "reader" ? <ReaderView reels={list} selected={open} onSelect={(id) => setParam("reel", id, true)} onFlag={flag} onFilter={(p) => set(p)} />
    : view === "table" ? <TableView reels={list} filters={filters} sortKey={tsort} onSort={(k) => setParam("tsort", k)} onOpen={openReel} onFilter={(p) => set(p)} onBulk={bulk} />
    : <GridView reels={list} grouped={grouped} stats={stats} details={details} hideThumbs={hide === "hide"} onOpen={openReel} onFlag={flagFromCard} onFilter={(p) => set(p)} />;

  return (
    <div className="space-y-5 p-4 md:p-8 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ViewSwitch label="Library view" views={VIEW_LABELS} value={view} onChange={(v) => setParam("view", v === "grid" ? null : v)} />
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="plain" onClick={() => setParam("manage", "tags")}>Manage tags</Button>
          <Button variant="plain" aria-pressed={hide === "hide"} onClick={() => setHide(hide === "hide" ? "show" : "hide")}>
            {hide === "hide" ? <Eye size={16} aria-hidden /> : <EyeOff size={16} aria-hidden />}{hide === "hide" ? "Show thumbnails" : "Hide thumbnails"}
          </Button>
          <Button variant="main" onClick={() => setAdding(true)}><Plus size={16} aria-hidden />Add a reel</Button>
        </div>
      </div>

      <FilterBar ref={search} query={filters.q} onQuery={(q) => set({ q })} visible={4}
        placeholder={inText ? "Search inside the text" : "Search title, author, category or tag"}
        filters={filterBar} onFilter={onFilter} onClear={clear} found={inText ? textHits.length : list.length} total={inText ? textHits.length : reels.length}
        extra={<span className="ml-auto" />}>
        <Button variant={filters.status === "starred" ? "on" : "plain"} aria-pressed={filters.status === "starred"} onClick={() => set({ status: filters.status === "starred" ? "all" : "starred" })}>
          <Star size={16} aria-hidden />Starred
        </Button>
        <ViewSwitch label="Search in" views={[{ value: "titles", label: "Titles" }, { value: "text", label: "Inside the text" }]}
          value={inText ? "text" : "titles"} onChange={(v) => setParam("in", v === "text" ? "text" : null)} />
      </FilterBar>

      <SavedSearches filters={filters} onApply={replaceAll} />

      {!inText && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Choice label="Sort" options={SORTS} value={filters.sort} onChange={(v) => set({ sort: (v || "newest") as Sort })} />
          {view === "board" && <ViewSwitch label="Board by" views={[{ value: "status", label: "By status" }, { value: "category", label: "By category" }]} value={boardBy} onChange={(v) => setParam("board", v === "category" ? "category" : null)} />}
          {view === "grid" && <Switch label="Group by category" checked={grouped} onChange={(on) => setParam("group", on ? "category" : null)} />}
          {view === "grid" && <ViewSwitch label="Card details" views={[{ value: "simple" as Details, label: "Simple" }, { value: "full" as Details, label: "Full" }]} value={details} onChange={setDetails} />}
          <ExportMenu ids={list.map((r) => r.id)} filtered={isFiltered(filters)} />
          {stats && stats.tokens_in + stats.tokens_out > 0 && (
            <span className="text-sm text-subtext" title={stats.cost_note}>
              Vision tokens: {stats.tokens_in.toLocaleString()} in, {stats.tokens_out.toLocaleString()} out{stats.cost_usd > 0 && `, about $${stats.cost_usd.toFixed(2)}*`}
            </span>
          )}
        </div>
      )}

      {body}

      {open && view !== "reader" && (
        <ReelWindow id={open} order={order.includes(open) ? order : [open]} summary={byId.get(open)}
          onOpen={openReel} onClose={() => setParam("reel", null)} onFlag={flag}
          onTags={(id, tags) => patch([id], { hand_tags: tags })}
          onFilter={(kind, value) => set({ [kind]: value }, { reel: null })} />
      )}
      {params.get("manage") === "tags" && (
        <SidePanel id="manage-tags" title="Manage tags" onClose={() => setParam("manage", null)}>
          <TagsPage onPick={(t) => set({ tag: t }, { manage: null })} />
        </SidePanel>
      )}
      {adding && <TextDialog title="Add a reel" label="Paste an Instagram reel link" saveLabel="Add reel" onSave={add} onCancel={() => setAdding(false)} />}
    </div>
  );
}
