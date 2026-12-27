/** The new Home at `/` (after-home): search first, then Continue (coming soon),
 *  Recently added, and a side column with Collections, Categories (COD-745: each opens
 *  the Library filtered to it), Saved searches, Your library and the reels that need
 *  attention. Every number is a link, and its count is worked out with the Library's
 *  own filter (`library/filters.ts`), so the list it opens shows the same number.
 *  Vision tokens and cost stay here until Settings > Usage (U4.2). The classic
 *  Overview stays at /home. */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Plus, Search, Shuffle } from "lucide-react";
import { toast } from "sonner";
import { api, type DeadReel, type ReelSummary, type SavedView, type Stats, type TagRow } from "@/lib/api";
import { HIDE_THUMBS, useDeviceSetting } from "@/lib/device";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TextDialog } from "@/components/ui/text-dialog";
import { ModelBadge } from "@/components/ModelBadge";
import { applyFilters, DEFAULTS, viewToFilters, writeFilters, type LibFilters } from "../library/filters";
import { pickSurprise } from "./surprise";

const tok = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`);
const ROW = "flex min-h-11 items-center justify-between gap-3 border-b border-surface0 px-1 text-[15px] text-text hover:bg-surface0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

/** The Library address for these filters. */
export const libraryLink = (f: Partial<LibFilters>, extra: Record<string, string> = {}) => {
  const p = writeFilters(new URLSearchParams(extra), { ...DEFAULTS, ...f });
  const q = p.toString();
  return `/library${q ? `?${q}` : ""}`;
};
const count = (reels: ReelSummary[], f: Partial<LibFilters>) => applyFilters(reels, { ...DEFAULTS, ...f }).length;

function Side({ title, children }: { title: string; children: ReactNode }) {
  return <section aria-labelledby={`home-${title}`} className="space-y-1"><h2 id={`home-${title}`} className="mb-2 text-lg font-semibold text-text">{title}</h2>{children}</section>;
}
function Num({ to, label, value }: { to: string; label: string; value: string | number }) {
  return <Link to={to} className={ROW}><span>{label}</span><span className="font-semibold tabular-nums">{value}</span></Link>;
}

export default function HomeView() {
  const [reels, setReels] = useState<ReelSummary[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [views, setViews] = useState<SavedView[]>([]);
  const [tags, setTags] = useState<TagRow[] | null>(null);
  const [dead, setDead] = useState<DeadReel[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [hide, setHide] = useDeviceSetting(HIDE_THUMBS, "show", ["show", "hide"] as const);
  const nav = useNavigate();

  useEffect(() => {
    api.reels().then((r) => { setReels(r); setState("ready"); }).catch(() => setState("error"));
    api.stats().then(setStats).catch(() => setStats(null));
    api.views().then(setViews).catch(() => setViews([]));
    api.tags().then(setTags).catch(() => setTags(null));
    api.deadLetter().then(setDead).catch(() => setDead([]));
  }, []);

  const recent = reels.slice(-8).reverse();
  const lib = useMemo(() => {
    const genres = [...new Set(reels.map((r) => r.genre || "uncategorized"))];
    const collections = [...new Set(reels.flatMap((r) => r.collections ?? []))].sort();
    const tagCount = new Map<string, number>();
    for (const r of reels) for (const t of r.tags) tagCount.set(t, (tagCount.get(t) ?? 0) + 1);
    const top = [...tagCount.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    return { genres, collections, tags: tagCount.size, top };
  }, [reels]);
  const costOf = new Map((stats?.categories ?? []).map((c) => [c.genre, c.cost_usd]));

  const search = (e: React.FormEvent) => { e.preventDefault(); if (q.trim()) nav(libraryLink({ q: q.trim() }, { in: "text" })); };
  const surprise = () => { const id = pickSurprise(reels.map((r) => r.id)); if (id) nav(libraryLink({}, { reel: id })); else setAdding(true); };
  const add = (raw: string) => {
    setAdding(false);
    api.ingestUrl(raw.trim()).then((r) => toast(`Added to the queue: ${r.note || r.accepted}`)).catch((e: Error) => toast(`Not added: ${e.message}`));
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-8 p-4 md:p-8 lg:px-10">
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="plain" onClick={surprise}><Shuffle size={16} aria-hidden />Surprise me</Button>
        <Button variant="plain" aria-pressed={hide === "hide"} onClick={() => setHide(hide === "hide" ? "show" : "hide")}>
          {hide === "hide" ? <Eye size={16} aria-hidden /> : <EyeOff size={16} aria-hidden />}{hide === "hide" ? "Show thumbnails" : "Hide thumbnails"}
        </Button>
        <Button variant="main" onClick={() => setAdding(true)}><Plus size={16} aria-hidden />Add a reel</Button>
      </div>

      <form role="search" onSubmit={search} className="max-w-4xl space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-text md:text-[34px]"><label htmlFor="home-search">What are you looking for?</label></h2>
        <div className="flex min-h-14 items-center gap-3 rounded-xl border-2 border-accent bg-mantle px-4 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
          <Search size={20} aria-hidden className="text-accent" />
          <input id="home-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “how long to rest bread dough”"
            className="min-w-0 flex-1 bg-transparent text-[16px] text-text outline-none placeholder:text-subtext" />
          <Button type="submit" variant="main" disabled={!q.trim()}>Search</Button>
        </div>
        <p className="text-sm text-subtext">Searches transcripts, summaries and key facts. Enter opens the Library with the results.</p>
      </form>

      {state === "error" && <EmptyState kind="error" title="Your library could not be loaded" actions={<Button variant="main" onClick={() => location.reload()}>Try again</Button>}>The server did not answer. Nothing was changed.</EmptyState>}
      {state === "ready" && reels.length === 0 && <EmptyState title="Your library is empty" actions={<Button variant="main" onClick={() => setAdding(true)}><Plus size={16} aria-hidden />Add a reel</Button>}>Add a reel link here, or import your saved reels from the classic Sources page.</EmptyState>}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-8">
          <section aria-labelledby="home-continue">
            <h2 id="home-continue" className="mb-2 text-lg font-semibold text-text">Continue</h2>
            <EmptyState title="Coming soon">The app does not record when you open a reel yet, so it cannot show where you stopped.</EmptyState>
          </section>
          {recent.length > 0 && (
            <section aria-labelledby="home-recent">
              <h2 id="home-recent" className="mb-3 text-lg font-semibold text-text">Recently added</h2>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {recent.map((r) => (
                  <li key={r.id}>
                    <Link to={libraryLink({}, { reel: r.id })} className="block overflow-hidden rounded-xl border border-surface0 bg-mantle hover:border-surface1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
                      {hide === "hide" || !r.thumbnail_path ? <div aria-hidden className="aspect-[5/3] bg-surface0" />
                        : <img src={api.media(r.id, "thumbnail")} alt="" loading="lazy" className="aspect-[5/3] w-full bg-surface0 object-cover" onError={(e) => { (e.target as HTMLImageElement).style.visibility = "hidden"; }} />}
                      <span className="block p-3"><span className="line-clamp-2 font-semibold text-text">{r.title || r.id}</span><span className="block truncate text-sm text-subtext">{r.genre}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {stats && (
            // stays on Home until Settings > Usage exists (U4.2): no number from the classic Overview is dropped
            <section aria-labelledby="home-usage" className="space-y-2">
              <h2 id="home-usage" className="text-lg font-semibold text-text">AI use</h2>
              <p className="text-sm text-subtext" title={stats.cost_note}>
                Vision tokens: {tok(stats.tokens_in + stats.tokens_out)} ({tok(stats.tokens_in)} in, {tok(stats.tokens_out)} out){stats.cost_usd > 0 && `, about $${stats.cost_usd.toFixed(2)}*`}
              </p>
              <ul className="divide-y divide-surface0 rounded-xl border border-surface0 bg-mantle">
                {stats.by_model.map((m) => (
                  <li key={m.model}>
                    <Link to={libraryLink({ model: m.model === "(no provenance)" ? "none" : m.model, status: "everything" })} className="flex min-h-11 flex-wrap items-center justify-between gap-2 px-3 text-sm text-text hover:bg-surface0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
                      <span className="flex min-w-0 items-center gap-2"><ModelBadge backend={m.backend} model={m.model} size="xs" /><span className="truncate">{m.model}</span></span>
                      <span className="tabular-nums text-subtext">{count(reels, { model: m.model === "(no provenance)" ? "none" : m.model, status: "everything" })} reels, {tok(m.tokens_in)} in, {tok(m.tokens_out)} out, ${m.cost_usd.toFixed(2)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside aria-label="Your library at a glance" className="space-y-8">
          <Side title="Collections">
            {lib.collections.map((c) => <Num key={c} to={libraryLink({ collection: c })} label={c} value={count(reels, { collection: c })} />)}
            <Button variant="plain" className="mt-2" onClick={() => toast("New collection is coming soon: the app has no collections of its own yet.")}><Plus size={16} aria-hidden />New collection <span className="font-normal text-subtext">(soon)</span></Button>
          </Side>
          <Side title="Categories">
            {lib.genres.filter((g) => g !== "uncategorized").sort().map((g) => (
              <Link key={g} to={libraryLink({ genre: g })} className={ROW}>
                <span className="capitalize">{g}</span>
                <span className="tabular-nums"><span className="font-semibold">{count(reels, { genre: g })}</span>{costOf.has(g) && <span className="ml-2 text-sm text-subtext">~${costOf.get(g)!.toFixed(2)}</span>}</span>
              </Link>
            ))}
          </Side>
          {views.length > 0 && (
            <Side title="Saved searches">
              {views.map((v) => { const f = viewToFilters(v); return <Num key={v.name} to={libraryLink(f)} label={v.name} value={count(reels, f)} />; })}
            </Side>
          )}
          <Side title="Your library">
            <Num to={libraryLink({ status: "everything" })} label="Reels" value={reels.length} />
            <Num to={libraryLink({ status: "starred" })} label="Starred" value={count(reels, { status: "starred" })} />
            <Num to={libraryLink({ status: "everything" }, { group: "category" })} label="Categories" value={lib.genres.length} />
            <Num to="/library?manage=tags" label="Tags" value={tags ? tags.length : lib.tags} />
            {lib.top && <Num to={libraryLink({ tag: lib.top[0], status: "everything" })} label="Top tag" value={`${lib.top[0]} (${lib.top[1]})`} />}
          </Side>
          {dead.length > 0 && (
            <section className="space-y-2 rounded-xl bg-surface0 p-5">
              <h2 className="text-lg font-semibold text-text">{dead.length} {dead.length === 1 ? "reel needs" : "reels need"} attention</h2>
              <p className="text-sm text-text">A sync could not download or read them. Each has a reason and a Retry.</p>
              <Link to="/sync" className="inline-flex min-h-11 items-center rounded-lg border border-surface2 bg-mantle px-4 text-sm font-semibold text-text hover:bg-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">Review them</Link>
            </section>
          )}
        </aside>
      </div>
      {adding && <TextDialog title="Add a reel" label="Paste an Instagram reel link" saveLabel="Add reel" onSave={add} onCancel={() => setAdding(false)} />}
    </div>
  );
}

