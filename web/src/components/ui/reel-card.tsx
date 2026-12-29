/** The kit's ReelCard (picture, title, meta line, star; the whole card opens the reel)
 *  and ListRow (one reel in a list, as Reader's title list). A missing picture draws a
 *  plain block, never a broken image. Does not own fetching or the star's request. */
import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CardReel { id: string; title: string; meta: string; thumb?: string | null; starred?: boolean }

function Thumb({ src, className }: { src?: string | null; className: string }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) return <div aria-hidden className={cn("bg-surface0", className)} />;
  return <img src={src} alt="" onError={() => setBroken(true)} className={cn("bg-surface0 object-cover", className)} />;
}

export function ReelCard({ reel, onOpen, onStar }: { reel: CardReel; onOpen: (id: string) => void; onStar?: (id: string, on: boolean) => void }) {
  const title = reel.title || reel.id;
  return (
    <div className="relative overflow-hidden rounded-xl border border-surface0 bg-mantle hover:border-surface1">
      <button type="button" onClick={() => onOpen(reel.id)} className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
        <Thumb src={reel.thumb} className="aspect-[4/5] w-full" />
        <span className="block p-4">
          <span className="line-clamp-2 block font-semibold text-text">{title}</span>
          <span className="mt-1 block truncate text-sm text-subtext">{reel.meta}</span>
        </span>
      </button>
      {onStar && (
        <button type="button" aria-pressed={!!reel.starred} aria-label={reel.starred ? `Unstar ${title}` : `Star ${title}`} onClick={() => onStar(reel.id, !reel.starred)}
          className="absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-mantle text-text hover:bg-surface0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
          <Star size={18} aria-hidden className={reel.starred ? "fill-current text-yellow" : ""} />
        </button>
      )}
    </div>
  );
}

export function ListRow({ reel, selected, onOpen }: { reel: CardReel; selected?: boolean; onOpen: (id: string) => void }) {
  return (
    <button type="button" aria-current={selected ? "true" : undefined} onClick={() => onOpen(reel.id)}
      className={cn("flex min-h-14 w-full items-center gap-3 rounded-lg px-3 py-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
        selected ? "bg-surface0" : "hover:bg-surface0")}>
      <Thumb src={reel.thumb} className="h-12 w-10 shrink-0 rounded" />
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-text">{reel.title || reel.id}</span>
        <span className="block truncate text-sm text-subtext">{reel.meta}</span>
      </span>
    </button>
  );
}
