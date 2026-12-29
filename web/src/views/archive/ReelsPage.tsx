import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, type ReelSummary, type SavedView, type Stats } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { ConfirmDialog, TextDialog } from "@/components/ui/text-dialog";
import { DEFAULTS, filtersToView, viewToFilters } from "../library/filters";
import { CollectionChip } from "@/components/TagChip";
import { ModelBadge } from "@/components/ModelBadge";
import { HandTagChip } from "@/components/HandTags";
import { QualityBadge } from "@/components/QualityBadge";
import { ReelDrawer } from "./ReelDrawer";
import { fmtNum } from "@/lib/utils";
import { Archive, Calendar, Coins, Download, Heart, MessageCircle, Star, X } from "lucide-react";

const fmtTok = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`);

type Sort = "newest" | "oldest" | "likes" | "comments" | "tokens" | "duration" | "title";
const SORTS: { v: Sort; label: string }[] = [
  { v: "newest", label: "Newest first" },
  { v: "oldest", label: "Oldest first" },
  { v: "likes", label: "Most liked" },
  { v: "comments", label: "Most comments" },
  { v: "tokens", label: "Most tokens" },
  { v: "duration", label: "Longest" },
  { v: "title", label: "Title A–Z" },
];

// value = max age in days ("all" = no date filter)
const PERIODS: { v: string; label: string }[] = [
  { v: "all", label: "Any date" },
  { v: "7", label: "Past week" },
  { v: "30", label: "Past month" },
  { v: "90", label: "Past 3 months" },
  { v: "365", label: "Past year" },
];
const ts = (s: string | null) => (s ? new Date(s).getTime() : 0);
const fmtDate = (s: string | null) =>
  s ? new Date(s).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "";

export default function ReelsPage() {
  const [reels, setReels] = useState<ReelSummary[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [q, setQ] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [genre, setGenre] = useState("");
  const [account, setAccount] = useState("");
  const [collection, setCollection] = useState("");
  // M3: which model wrote the record. "" = any; a record with no provenance is
  // its own answer, so it gets an explicit option rather than being unfindable.
  const [model, setModel] = useState("");
  // M8: the owner's hand tags are their own filter, apart from the model-written `tag`
  const [handTag, setHandTag] = useState("");
  const [status, setStatus] = useState<"all" | "starred" | "unread" | "archived">("all");
  const [sort, setSort] = useState<Sort>("newest");
  const [period, setPeriod] = useState("all");
  const [views, setViews] = useState<SavedView[]>([]);
  const [params, setParams] = useSearchParams();
  const focus = params.get("focus");

  useEffect(() => {
    api.reels().then(setReels).catch(() => setReels([]));
    api.stats().then(setStats).catch(() => setStats(null));
    api.views().then(setViews).catch(() => setViews([]));
  }, []);

  // inbound deep links: /reels?tag=x, /reels?collection=y (from the reader, tags page)
  useEffect(() => {
    const t = params.get("tag");
    if (t) setTag(t);
    const c = params.get("collection");
    if (c) setCollection(c);
    const g = params.get("genre"); // COD-745: the Overview category rows link here
    if (g) setGenre(g);
    const h = params.get("hand_tag");
    if (h) setHandTag(h);
  }, [params]);

  const setFlag = (id: string, key: "starred" | "read" | "archived", val: boolean) => {
    setReels((rs) => rs.map((r) => (r.id === id ? { ...r, [key]: val } : r)));
    api.annotate(id, { [key]: val }).catch(() => {});
  };

  const [naming, setNaming] = useState(false);   // the save-view dialog is open
  const saveCurrentView = (raw: string) => {
    setNaming(false);
    const name = raw.trim();
    if (!name) return;
    // COD-749: every field, the search and the date included (filters.ts owns the list)
    api.saveView(name, filtersToView({ ...DEFAULTS, q, genre, account, collection, model, tag: tag ?? "", hand_tag: handTag, status, sort, period })).then(setViews).catch(() => {});
  };
  const applyView = (v: SavedView) => {
    // COD-749: a missing field keeps its default (sort newest first), never "likes"
    const f = viewToFilters(v);
    setQ(f.q); setGenre(f.genre); setAccount(f.account); setCollection(f.collection);
    setModel(f.model); setHandTag(f.hand_tag); setTag(f.tag || null); setPeriod(f.period);
    setStatus((["all", "starred", "unread", "archived"].includes(f.status) ? f.status : "all") as typeof status);
    setSort(f.sort);
  };
  // COD-746: a saved view can be deleted, after a confirm
  const [doomed, setDoomed] = useState<string | null>(null);
  const deleteView = (name: string) => { setDoomed(null); api.deleteView(name).then(setViews).catch(() => {}); };

  const tokByCat = useMemo(() => {
    const m = new Map<string, { in: number; out: number; cost: number }>();
    for (const c of stats?.categories ?? [])
      m.set(c.genre, { in: c.tokens_in, out: c.tokens_out, cost: c.cost_usd });
    return m;
  }, [stats]);

  const allGenres = useMemo(
    () => [...new Set(reels.map((r) => r.genre).filter(Boolean))].sort(),
    [reels],
  );
  const allAccounts = useMemo(
    () => [...new Set(reels.map((r) => r.author).filter(Boolean))].sort(),
    [reels],
  );
  const allCollections = useMemo(
    () => [...new Set(reels.flatMap((r) => r.collections ?? []))].sort(),
    [reels],
  );
  const allHandTags = useMemo(
    () => [...new Set(reels.flatMap((r) => r.hand_tags ?? []))].sort(),
    [reels],
  );
  // removing the last reel's copy of the filtered tag must not leave an empty grid
  useEffect(() => { if (handTag && !allHandTags.includes(handTag)) setHandTag(""); }, [allHandTags, handTag]);
  const allModels = useMemo(
    () => [...new Set(reels.map((r) => r.model || r.backend).filter(Boolean))].sort(),
    [reels],
  );

  const sortFn = (a: ReelSummary, b: ReelSummary) => {
    if (sort === "title") return a.title.localeCompare(b.title);
    if (sort === "newest") return ts(b.timestamp) - ts(a.timestamp);
    if (sort === "oldest") return ts(a.timestamp) - ts(b.timestamp);
    const val = (r: ReelSummary) =>
      sort === "tokens" ? r.tokens_in + r.tokens_out
        : sort === "duration" ? (r.duration ?? 0)
        : sort === "comments" ? (r.comments ?? 0)
        : (r.likes ?? 0);
    return val(b) - val(a);
  };

  const filtered = reels.filter(
    (r) =>
      (!q ||
        r.title.toLowerCase().includes(q.toLowerCase()) ||
        r.author.toLowerCase().includes(q.toLowerCase()) ||
        r.genre.toLowerCase().includes(q.toLowerCase()) ||
        r.tags.some((t) => t.includes(q.toLowerCase()))) &&
      (!tag || r.tags.includes(tag)) &&
      (!genre || r.genre === genre) &&
      (!account || r.author === account) &&
      (!collection || (r.collections ?? []).includes(collection)) &&
      (!handTag || (r.hand_tags ?? []).includes(handTag)) &&
      (!model || (model === "none" ? !(r.model || r.backend) : (r.model || r.backend) === model)) &&
      (status === "archived" ? r.archived : !r.archived) &&
      (status !== "starred" || r.starred) &&
      (status !== "unread" || !r.read) &&
      (period === "all" ||
        (!!r.timestamp && Date.now() - ts(r.timestamp) <= Number(period) * 86400000)),
  );

  // group by category (genre); empty genre -> "uncategorized", sorted last
  const groups = new Map<string, ReelSummary[]>();
  for (const r of filtered) {
    const key = r.genre || "uncategorized";
    (groups.get(key) ?? groups.set(key, []).get(key)!).push(r);
  }
  for (const items of groups.values()) items.sort(sortFn);
  const filterActive = !!(q || tag || genre || account || collection || handTag || model || status !== "all" || period !== "all");
  const expQ = filterActive ? `?ids=${filtered.map((r) => r.id).join(",")}` : "";
  const categories = [...groups.entries()].sort((a, b) => {
    if (a[0] === "uncategorized") return 1;
    if (b[0] === "uncategorized") return -1;
    return b[1].length - a[1].length; // biggest category first
  });
  const orderedIds = categories.flatMap(([, items]) => items.map((r) => r.id));

  // keyboard: / focus search · j/k next-prev reel · s star · esc close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") return;
      if (e.key === "/") { e.preventDefault(); (document.querySelector<HTMLInputElement>('input[placeholder^="Search"]'))?.focus(); return; }
      if (!focus) return;
      const i = orderedIds.indexOf(focus);
      if ((e.key === "j" || e.key === "ArrowDown") && i < orderedIds.length - 1) setParams({ focus: orderedIds[i + 1] });
      else if ((e.key === "k" || e.key === "ArrowUp") && i > 0) setParams({ focus: orderedIds[i - 1] });
      else if (e.key === "Escape") setParams({});
      else if (e.key === "s") {
        const r = reels.find((x) => x.id === focus);
        if (r) setFlag(r.id, "starred", !r.starred);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focus, orderedIds, reels]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="p-6">
      <PageHeader
        subtitle={<>
          {reels.length} archived · {categories.length} {categories.length === 1 ? "category" : "categories"}
          {stats && stats.tokens_in + stats.tokens_out > 0 && (
            <span className="ml-2 inline-flex items-center gap-1 text-peach" title={stats.cost_note}>
              <Coins size={12} /> {fmtTok(stats.tokens_in)} in / {fmtTok(stats.tokens_out)} out
              {stats.cost_usd > 0 && <span className="ml-1">· ~${stats.cost_usd.toFixed(2)}*</span>}
            </span>
          )}
        </>}
        actions={<>
          <Select value={collection} onChange={(e) => setCollection(e.target.value)} title="Saved collection">
            <option value="">All collections</option>
            {allCollections.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <Select value={genre} onChange={(e) => setGenre(e.target.value)}>
            <option value="">All categories</option>
            {allGenres.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </Select>
          <Select value={account} onChange={(e) => setAccount(e.target.value)}>
            <option value="">All accounts</option>
            {allAccounts.map((a) => (
              <option key={a} value={a}>@{a}</option>
            ))}
          </Select>
          <Select value={handTag} onChange={(e) => setHandTag(e.target.value)} title="Your own tags">
            <option value="">All your tags</option>
            {allHandTags.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </Select>
          <Select value={model} onChange={(e) => setModel(e.target.value)} title="Which model wrote the record">
            <option value="">All models</option>
            {allModels.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
            <option value="none">(no provenance)</option>
          </Select>
          <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
            <option value="all">All</option>
            <option value="starred">★ Starred</option>
            <option value="unread">Unread</option>
            <option value="archived">Archived</option>
          </Select>
          <Select value={period} onChange={(e) => setPeriod(e.target.value)} title="Filter by date posted">
            {PERIODS.map((p) => (
              <option key={p.v} value={p.v}>{p.label}</option>
            ))}
          </Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            {SORTS.map((s) => (
              <option key={s.v} value={s.v}>{s.label}</option>
            ))}
          </Select>
          <Input
            placeholder="Search title, author, genre, tag…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="max-w-xs"
          />
        </>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Views:</span>
        {views.map((v) => (
          <span key={v.name} className="inline-flex items-center rounded-full bg-surface0 text-sm text-subtext">
            <button onClick={() => applyView(v)} className="rounded-l-full py-1 pl-3 pr-1 hover:bg-mauve/20 hover:text-accent">
              {v.name}
            </button>
            <button onClick={() => setDoomed(v.name)} aria-label={`Delete view ${v.name}`} className="rounded-r-full py-1 pl-1 pr-2 hover:text-red">
              <X size={12} />
            </button>
          </span>
        ))}
        <Button variant="ghost" size="sm" onClick={() => setNaming(true)}>+ Save view</Button>
        {doomed && (
          <ConfirmDialog title="Delete view" confirmLabel={`Delete "${doomed}"`} onConfirm={() => deleteView(doomed)} onCancel={() => setDoomed(null)}>
            This removes the saved view "{doomed}". Your reels do not change.
          </ConfirmDialog>
        )}
        {naming && (
          <TextDialog title="Save view" label="Name for this filter" onSave={saveCurrentView} onCancel={() => setNaming(false)} />
        )}
        <span className="mx-1 text-muted">·</span>
        <span className="text-muted">Export{expQ ? " (filtered)" : ""}:</span>
        <a href={`/api/export.csv${expQ}`} download><Button variant="ghost" size="sm"><Download size={13} /> CSV</Button></a>
        <a href={`/api/export.xlsx${expQ}`} download><Button variant="ghost" size="sm">XLSX</Button></a>
        <a href={`/api/export.md${expQ}`} download><Button variant="ghost" size="sm">MD</Button></a>
      </div>

      {tag && (
        <div className="mb-4 flex items-center gap-2 text-sm">
          <span className="text-muted">filtering tag</span>
          <Badge variant="genre">#{tag}</Badge>
          <Button variant="ghost" size="sm" onClick={() => setTag(null)}>clear</Button>
        </div>
      )}

      <div className="space-y-8">
        {categories.map(([cat, items]) => {
          const tk = tokByCat.get(cat);
          return (
          <section key={cat}>
            <div className="mb-3 flex items-center gap-2 border-b border-surface0 pb-2">
              <Badge variant="genre" className="capitalize">{cat}</Badge>
              <span className="text-sm text-muted">{items.length} reels</span>
              {tk && tk.in + tk.out > 0 && (
                <span className="inline-flex items-center gap-1 text-sm text-peach">
                  <Coins size={11} /> {fmtTok(tk.in)}/{fmtTok(tk.out)} tok
                  {tk.cost > 0 && <span>· ~${tk.cost.toFixed(2)}</span>}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((r) => (
                <Card
                  key={r.id}
                  className="group relative cursor-pointer overflow-hidden origin-center transform-gpu will-change-transform transition-all duration-300 ease-out hover:scale-[1.035] hover:z-10 hover:border-mauve hover:shadow-2xl hover:shadow-mauve/20"
                  onClick={() => { setParams({ focus: r.id }); if (!r.read) setFlag(r.id, "read", true); }}
                >
                  <div className="absolute right-1.5 top-1.5 z-10 flex gap-1">
                    <button
                      title="Star"
                      onClick={(e) => { e.stopPropagation(); setFlag(r.id, "starred", !r.starred); }}
                      className={`rounded-full bg-crust/70 p-1.5 ${r.starred ? "text-yellow" : "text-subtext hover:text-yellow"}`}
                    >
                      <Star size={13} fill={r.starred ? "currentColor" : "none"} />
                    </button>
                    <button
                      title="Archive"
                      onClick={(e) => { e.stopPropagation(); setFlag(r.id, "archived", !r.archived); }}
                      className="rounded-full bg-crust/70 p-1.5 text-subtext hover:text-red"
                    >
                      <Archive size={13} />
                    </button>
                  </div>
                  <div className="overflow-hidden">
                    <img
                      src={api.media(r.id, "thumbnail")}
                      alt=""
                      className={`h-56 w-full bg-surface0 object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${r.read ? "opacity-70" : ""}`}
                      onError={(e) => ((e.target as HTMLImageElement).style.opacity = "0")}
                    />
                  </div>
                  <CardContent>
                    <div className="mb-1 flex items-center gap-2">
                      {r.genre && <Badge variant="genre">{r.genre}</Badge>}
                      <ModelBadge backend={r.backend} model={r.model} size="xs" />
                      <QualityBadge quality={r.quality} why={r.quality_why} size="xs" />
                    </div>
                    <div className="line-clamp-2 text-sm font-medium text-text">{r.title}</div>
                    <div className="mt-1 flex items-center gap-2 text-sm text-muted">
                      <span className="truncate">{r.author}</span>
                      {r.timestamp && (
                        <span className="flex shrink-0 items-center gap-1 text-muted">
                          <Calendar size={11} />{fmtDate(r.timestamp)}
                        </span>
                      )}
                    </div>
                    {(r.collections ?? []).length > 0 && (
                      // every shelf, not a truncated one — 1 in 4 reels sits on two
                      <div className="mt-2 flex flex-wrap gap-1">
                        {r.collections.map((c) => (
                          <span key={c} onClick={(e) => e.stopPropagation()}>
                            {/* URL too, so the filtered grid is shareable and survives a reload */}
                            <CollectionChip name={c} onClick={() => { setCollection(c); setParams({ collection: c }); }} />
                          </span>
                        ))}
                      </div>
                    )}
                    {(r.hand_tags ?? []).length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1" onClick={(e) => e.stopPropagation()}>
                        {r.hand_tags.map((t) => (
                          <HandTagChip key={t} tag={t} size="xs" onClick={() => setHandTag(t)} />
                        ))}
                      </div>
                    )}
                    {r.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {r.tags.slice(0, 4).map((t) => (
                          <button
                            key={t}
                            onClick={(e) => { e.stopPropagation(); setTag(t); }}
                            className="rounded bg-surface0 px-1.5 py-0.5 text-sm text-subtext hover:bg-mauve/20 hover:text-accent"
                          >#{t}</button>
                        ))}
                      </div>
                    )}
                    <div className="mt-2 flex gap-3 text-sm text-subtext">
                      <span className="flex items-center gap-1"><Heart size={12} />{fmtNum(r.likes)}</span>
                      <span className="flex items-center gap-1"><MessageCircle size={12} />{fmtNum(r.comments)}</span>
                      {r.tokens_in + r.tokens_out > 0 && (
                        <span className="flex items-center gap-1 text-peach" title="vision tokens in/out">
                          <Coins size={12} />{fmtTok(r.tokens_in)}/{fmtTok(r.tokens_out)}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
          );
        })}
        {categories.length === 0 && (
          <EmptyState className="py-16 text-center">
            {reels.length === 0 ? "No reels yet — add a source and run sync." : "No reels match these filters."}
          </EmptyState>
        )}
      </div>

      {focus && (
        <ReelDrawer id={focus} onClose={() => setParams({})}
          onHandTags={(t) => setReels((rs) => rs.map((r) => (r.id === focus ? { ...r, hand_tags: t } : r)))} />
      )}
    </div>
  );
}
