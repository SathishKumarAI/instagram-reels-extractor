import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { SearchHits } from "@/components/library/SearchHits";
import { Search as SearchIcon } from "lucide-react";

// The classic Search page. The hit list is shared with the Library's "Inside the text" switch.
export default function SearchPage() {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const box = useRef<HTMLInputElement>(null);

  useEffect(() => { box.current?.focus(); }, []);

  return (
    <div className="p-6">
      <PageHeader subtitle="Semantic search across captions, transcripts, summaries & facts." />

      <div className="relative mb-5 max-w-2xl">
        <SearchIcon size={16} className="absolute left-3 top-3 text-muted" />
        <Input ref={box} value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Ask anything — e.g. 'PhD interview tips', 'best RAG frameworks'…"
          className="pl-9" />
      </div>

      <SearchHits q={q} onOpen={(id) => nav(`/reels?focus=${id}`)}
        onCollection={(c) => nav(`/reels?collection=${encodeURIComponent(c)}`)} />
    </div>
  );
}
