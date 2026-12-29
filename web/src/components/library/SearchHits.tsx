/** Search inside the text (hybrid search, `GET /api/search`): a hit list with the
 *  match kind, time, title, collection chips and score, and the searching, index not
 *  ready and no match lines. Waits 300 ms after typing and drops an older reply.
 *  Used by the classic Search page and the Library's "Inside the text" switch; the
 *  caller says what opening a hit or a chip does. */
import { useEffect, useState } from "react";
import { api, type SearchHit } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { CollectionChip } from "@/components/TagChip";

export function SearchHits({ q, onOpen, onCollection, onHits }: {
  q: string;
  onOpen: (id: string) => void;
  onCollection: (name: string) => void;
  onHits?: (ids: string[]) => void;
}) {
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  useEffect(() => {
    if (!q.trim()) { setHits([]); setState("idle"); onHits?.([]); return; }
    setState("loading");
    let live = true;
    const t = setTimeout(() => {
      api.search(q, 20)
        .then((h) => { if (!live) return; setHits(h); setState("done"); onHits?.(h.map((x) => x.reel_id)); })
        .catch(() => { if (live) setState("error"); });
    }, 300); // debounce
    return () => { live = false; clearTimeout(t); };
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {state === "loading" && <EmptyState kind="loading">Searching…</EmptyState>}
      {state === "error" && <EmptyState kind="error">Search index not ready: run extraction first.</EmptyState>}
      {state === "done" && hits.length === 0 && <EmptyState>No matches for “{q}”.</EmptyState>}

      <div className="max-w-2xl space-y-2">
        {hits.map((h, i) => (
          // a div, not a button: the collection chips inside are buttons themselves
          <div key={i} role="button" tabIndex={0}
            onClick={() => onOpen(h.reel_id)}
            onKeyDown={(e) => e.key === "Enter" && onOpen(h.reel_id)}
            className="block w-full cursor-pointer rounded-lg border border-surface0 p-3 text-left hover:border-mauve">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <Badge variant="genre">{h.kind}{h.timestamp != null ? ` @${Math.round(h.timestamp)}s` : ""}</Badge>
              <span className="font-medium text-text">{h.title}</span>
              {/* which shelf the hit came off, in the same colour as everywhere else */}
              {(h.collections ?? []).map((c) => (
                <CollectionChip key={c} name={c} onClick={(e) => { e.stopPropagation(); onCollection(c); }} />
              ))}
              <span className="ml-auto text-sm text-muted">{h.score.toFixed(2)}</span>
            </div>
            <p className="line-clamp-2 text-sm text-subtext">{h.text}</p>
          </div>
        ))}
      </div>
    </>
  );
}
