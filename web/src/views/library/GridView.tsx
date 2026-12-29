/** Library > Grid: reel cards, flat or grouped by category (L1, with count and tokens
 *  and cost per category), in Simple (kit card) or Full details (every badge, chip and
 *  number the classic Reels card had, L5) and with Archive on the card (L6). A read reel's
 *  picture is dimmed. Does not own filtering or the open reel (`LibraryPage.tsx`). */
import { useEffect, useState } from "react";
import { Archive, ArchiveRestore, Calendar, Coins, Heart, MessageCircle, Star } from "lucide-react";
import { api, type ReelSummary, type Stats } from "@/lib/api";
import { fmtNum } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CollectionChip } from "@/components/TagChip";
import { ModelBadge } from "@/components/ModelBadge";
import { HandTagChip } from "@/components/HandTags";
import { QualityBadge } from "@/components/QualityBadge";
import type { LibFilters } from "./filters";

export type Details = "simple" | "full";
const tok = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`);
const date = (s: string | null) => (s ? new Date(s).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "");
const RING = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

interface CardProps {
  reel: ReelSummary; details: Details; hideThumbs: boolean;
  onOpen: (id: string) => void; onFlag: (id: string, key: "starred" | "archived", v: boolean) => void;
  onFilter: (patch: Partial<LibFilters>) => void;
}

function Thumb({ reel, hide }: { reel: ReelSummary; hide: boolean }) {
  const [broken, setBroken] = useState(false);
  if (hide || broken || !reel.thumbnail_path) return <div aria-hidden className="aspect-[5/3] w-full bg-surface0" />;
  return <img src={api.media(reel.id, "thumbnail")} alt="" loading="lazy" onError={() => setBroken(true)}
    className={cn("aspect-[5/3] w-full bg-surface0 object-cover", reel.read && "opacity-60")} />;
}

export function GridCard({ reel: r, details, hideThumbs, onOpen, onFlag, onFilter }: CardProps) {
  const title = r.title || r.id;
  const meta = [r.genre, r.author && `@${r.author}`].filter(Boolean).join(", ");
  return (
    <article className="relative overflow-hidden rounded-xl border border-surface0 bg-mantle hover:border-surface1">
      <button type="button" onClick={() => onOpen(r.id)} className={cn("block w-full text-left focus-visible:-outline-offset-2", RING)}>
        <Thumb reel={r} hide={hideThumbs} />
        <span className="block p-4 pb-2">
          <span className="line-clamp-2 block font-semibold text-text">{title}</span>
          <span className="mt-1 block truncate text-sm text-subtext">{meta}{r.read && <span className="ml-1">· read</span>}</span>
        </span>
      </button>
      <div className="absolute right-2 top-2 flex gap-1">
        <button type="button" aria-pressed={r.starred} aria-label={r.starred ? `Unstar ${title}` : `Star ${title}`} onClick={() => onFlag(r.id, "starred", !r.starred)}
          className={cn("inline-flex h-11 w-11 items-center justify-center rounded-full bg-mantle text-text hover:bg-surface0", RING)}>
          <Star size={18} aria-hidden className={r.starred ? "fill-current text-yellow" : ""} />
        </button>
        {details === "full" && (
          <button type="button" aria-pressed={r.archived} aria-label={r.archived ? `Move ${title} out of the archive` : `Archive ${title}`} onClick={() => onFlag(r.id, "archived", !r.archived)}
            className={cn("inline-flex h-11 w-11 items-center justify-center rounded-full bg-mantle text-text hover:bg-surface0", RING)}>
            {r.archived ? <ArchiveRestore size={18} aria-hidden /> : <Archive size={18} aria-hidden />}
          </button>
        )}
      </div>
      {details === "full" && (
        <div className="space-y-2 px-4 pb-4 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            {r.genre && <Badge variant="genre">{r.genre}</Badge>}
            <ModelBadge backend={r.backend} model={r.model} size="xs" />
            <QualityBadge quality={r.quality} why={r.quality_why} size="xs" />
            {r.timestamp && <span className="inline-flex items-center gap-1 text-subtext"><Calendar size={12} aria-hidden />{date(r.timestamp)}</span>}
          </div>
          {(r.collections ?? []).length > 0 && <div className="flex flex-wrap gap-1">{r.collections.map((c) => <CollectionChip key={c} name={c} onClick={() => onFilter({ collection: c })} />)}</div>}
          {(r.hand_tags ?? []).length > 0 && <div className="flex flex-wrap gap-1">{r.hand_tags.map((t) => <HandTagChip key={t} tag={t} size="xs" onClick={() => onFilter({ hand_tag: t })} />)}</div>}
          {r.tags.length > 0 && <div className="flex flex-wrap gap-1">{r.tags.slice(0, 4).map((t) => (
            <button key={t} type="button" onClick={() => onFilter({ tag: t })} className={cn("rounded bg-surface0 px-1.5 py-0.5 text-sm text-subtext hover:text-text", RING)}>#{t}</button>))}</div>}
          <div className="flex gap-3 text-subtext">
            <span className="inline-flex items-center gap-1"><Heart size={12} aria-hidden />{fmtNum(r.likes)}<span className="sr-only"> likes</span></span>
            <span className="inline-flex items-center gap-1"><MessageCircle size={12} aria-hidden />{fmtNum(r.comments)}<span className="sr-only"> comments</span></span>
            {r.tokens_in + r.tokens_out > 0 && <span className="inline-flex items-center gap-1" title="vision tokens in/out"><Coins size={12} aria-hidden />{tok(r.tokens_in)}/{tok(r.tokens_out)}</span>}
          </div>
        </div>
      )}
    </article>
  );
}

/** Groups in the classic page's order: biggest category first, "uncategorized" last. */
export function byCategory(reels: ReelSummary[]): [string, ReelSummary[]][] {
  const m = new Map<string, ReelSummary[]>();
  for (const r of reels) { const k = r.genre || "uncategorized"; (m.get(k) ?? m.set(k, []).get(k)!).push(r); }
  return [...m.entries()].sort((a, b) => (a[0] === "uncategorized" ? 1 : b[0] === "uncategorized" ? -1 : b[1].length - a[1].length));
}

/** Cards drawn at once; "Show more" adds a page, so 50,000 reels never sit in the page together. */
export const PAGE = 120;

export function GridView({ reels: all, grouped, stats, ...card }: Omit<CardProps, "reel"> & { reels: ReelSummary[]; grouped: boolean; stats: Stats | null }) {
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => setLimit(PAGE), [all.length]); // a new filter starts from the first page; a star does not
  const reels = all.slice(0, limit);
  const more = all.length > limit && (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <Button variant="plain" onClick={() => setLimit((n) => n + PAGE)}>Show more</Button>
      <span className="text-sm text-subtext">Showing {reels.length.toLocaleString()} of {all.length.toLocaleString()}</span>
    </div>
  );
  const grid = (rs: ReelSummary[]) => (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 2xl:grid-cols-4">
      {rs.map((r) => <GridCard key={r.id} reel={r} {...card} />)}
    </div>
  );
  if (!grouped) return <>{grid(reels)}{more}</>;
  const cost = new Map((stats?.categories ?? []).map((c) => [c.genre, c]));
  const counts = new Map(byCategory(all).map(([cat, rs]) => [cat, rs.length]));
  return (
    <div className="space-y-8">
      {byCategory(reels).map(([cat, rs]) => {
        const c = cost.get(cat);
        return (
          <section key={cat} aria-label={cat}>
            <h2 className="mb-3 flex flex-wrap items-center gap-2 border-b border-surface0 pb-2 text-lg font-semibold capitalize text-text">
              {cat}<span className="text-sm font-normal normal-case text-subtext">{counts.get(cat)} reels</span>
              {c && c.tokens_in + c.tokens_out > 0 && <span className="text-sm font-normal normal-case text-subtext">{tok(c.tokens_in)}/{tok(c.tokens_out)} tokens{c.cost_usd > 0 && `, about $${c.cost_usd.toFixed(2)}`}</span>}
            </h2>
            {grid(rs)}
          </section>
        );
      })}
      {more}
    </div>
  );
}
