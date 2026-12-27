import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, type SearchHit } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { CollectionChip } from "@/components/TagChip";
import { Search as SearchIcon } from "lucide-react";

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const nav = useNavigate();
  const box = useRef<HTMLInputElement>(null);

  useEffect(() => { box.current?.focus(); }, []);

  useEffect(() => {
    if (!q.trim()) { setHits([]); setState("idle"); return; }
    setState("loading");
    const t = setTimeout(() => {
      api.search(q, 20)
        .then((h) => { setHits(h); setState("done"); })
        .catch(() => setState("error"));
    }, 300); // debounce
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="p-6">
      <PageHeader subtitle="Semantic search across captions, transcripts, summaries & facts." />

      <div className="relative mb-5 max-w-2xl">
        <SearchIcon size={16} className="absolute left-3 top-3 text-muted" />
        <Input ref={box} value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Ask anything — e.g. 'PhD interview tips', 'best RAG frameworks'…"
          className="pl-9" />
      </div>

      {state === "loading" && <EmptyState kind="loading">Searching…</EmptyState>}
      {state === "error" && <EmptyState kind="error">Search index not ready — run extraction first.</EmptyState>}
      {state === "done" && hits.length === 0 && <EmptyState>No matches for “{q}”.</EmptyState>}

      <div className="max-w-2xl space-y-2">
        {hits.map((h, i) => (
          // a div, not a button: the collection chips inside are buttons themselves
          <div key={i} role="button" tabIndex={0}
            onClick={() => nav(`/reels?focus=${h.reel_id}`)}
            onKeyDown={(e) => e.key === "Enter" && nav(`/reels?focus=${h.reel_id}`)}
            className="block w-full cursor-pointer rounded-lg border border-surface0 p-3 text-left hover:border-mauve">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <Badge variant="genre">{h.kind}{h.timestamp != null ? ` @${Math.round(h.timestamp)}s` : ""}</Badge>
              <span className="font-medium text-text">{h.title}</span>
              {/* which shelf the hit came off — same colour as everywhere else */}
              {(h.collections ?? []).map((c) => (
                <CollectionChip
                  key={c}
                  name={c}
                  onClick={(e) => { e.stopPropagation(); nav(`/reels?collection=${encodeURIComponent(c)}`); }}
                />
              ))}
              <span className="ml-auto text-xs text-muted">{h.score.toFixed(2)}</span>
            </div>
            <p className="line-clamp-2 text-sm text-subtext">{h.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
