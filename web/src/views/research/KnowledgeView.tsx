/** Research > Knowledge (after-knowledge.png, after-things.png): a search, kinds (All,
 *  Answers, Guides, Notes, Topics, Things mentioned; `?kind=` in the address) and the
 *  topic list. Topics are the classic Knowledge page's data (`GET /api/knowledge`, Q8):
 *  overview, hashtags, facts and reels, each opening the reel window. Saved answers,
 *  guides and notes (G14) and things mentioned (G19) have no store yet and say so. */
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { api, type Knowledge, type Topic } from "@/lib/api";
import { soon } from "@/lib/soon";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ReelWindowHost } from "@/components/reel/ReelWindowHost";

const KINDS = ["all", "answers", "guides", "notes", "topics", "things"] as const;
type Kind = (typeof KINDS)[number];
const LABEL: Record<Kind, string> = { all: "All", answers: "Answers", guides: "Guides", notes: "Notes", topics: "Topics", things: "Things mentioned" };
const THINGS = ["Tools", "Places", "Products", "Recipes", "Links"];
const FIELD = "flex min-h-11 max-w-3xl items-center gap-3 rounded-lg border border-surface2 bg-mantle px-3 focus-within:outline focus-within:outline-2 focus-within:outline-accent";
const ROW = "flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

function TopicCard({ t, open, onOpen, onReel }: { t: Topic; open: boolean; onOpen: () => void; onReel: (id: string, order: string[], passage?: string) => void }) {
  const order = t.reels.map((r) => r.id);
  return (
    <article className="space-y-3 rounded-xl border border-surface0 bg-mantle p-5">
      <div><p className="text-sm text-subtext">Topic</p><h3 className="text-lg font-semibold capitalize text-text">{t.name}</h3></div>
      {t.overview && <p className="text-[15px] leading-relaxed text-text">{t.overview}</p>}
      {open && <>
        {t.hashtags.length > 0 && <p className="flex flex-wrap gap-1.5">{t.hashtags.slice(0, 6).map((h) => <span key={h} className="rounded-md bg-surface0 px-2 py-0.5 text-sm text-text">#{h}</span>)}</p>}
        {t.facts.length > 0 && <ul className="space-y-1.5">{t.facts.slice(0, 5).map((f, i) => (
          <li key={i} className="text-[15px] text-text">{f.text}{" "}
            <button type="button" onClick={() => onReel(f.reel_id, order, f.text)} className="text-sm font-semibold text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">Open the reel</button></li>))}</ul>}
        <div className="flex flex-wrap gap-2">{t.reels.slice(0, 8).map((r) => (
          <Button key={r.id} variant="plain" title={r.title} onClick={() => onReel(r.id, order)} className="max-w-full"><span className="truncate">{r.title || "Untitled reel"}</span></Button>))}</div>
      </>}
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-subtext">{t.reel_count} {t.reel_count === 1 ? "reel" : "reels"}</span>
        <Button variant="plain" aria-expanded={open} onClick={onOpen}>{open ? "Close" : "Open"}<span className="sr-only"> {t.name}</span></Button>
      </div>
    </article>
  );
}

export default function KnowledgeView() {
  const [params, setParams] = useSearchParams();
  const kind = (KINDS as readonly string[]).includes(params.get("kind") ?? "") ? (params.get("kind") as Kind) : "all";
  const [kb, setKb] = useState<Knowledge | null>(null);
  const [err, setErr] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("");
  const [opened, setOpened] = useState<string | null>(null);
  const [thing, setThing] = useState("");
  const [reel, setReel] = useState<{ id: string; order: string[]; passage?: string } | null>(null);

  useEffect(() => { setErr(""); api.knowledge().then(setKb).catch((e: Error) => setErr(e.message || "The server did not answer.")); }, [attempt]);
  const setKind = (k: Kind) => setParams((p) => { const n = new URLSearchParams(p); if (k === "all") n.delete("kind"); else n.set("kind", k); return n; }, { replace: true });

  const topics = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (kb?.topics ?? []).filter((t) => (!topic || t.name === topic) &&
      (!s || `${t.name} ${t.overview} ${t.hashtags.join(" ")} ${t.facts.map((f) => f.text).join(" ")}`.toLowerCase().includes(s)));
  }, [kb, q, topic]);

  const saved = kind === "answers" || kind === "guides" || kind === "notes";
  return (
    <div className="space-y-5">
      <label className={FIELD}>
        <Search size={18} aria-hidden className="text-subtext" /><span className="sr-only">{kind === "things" ? "Search tools, places, products and links" : "Search saved answers, guides and notes"}</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={kind === "things" ? "Search tools, places, products and links" : "Search saved answers, guides, notes and topics"}
          className="min-w-0 flex-1 bg-transparent text-[15px] text-text outline-none placeholder:text-muted" />
      </label>
      <div role="group" aria-label="Kind" className="flex flex-wrap gap-2">
        {KINDS.map((k) => <Button key={k} variant={kind === k ? "on" : "plain"} aria-pressed={kind === k} onClick={() => setKind(k)}>{LABEL[k]}</Button>)}
      </div>

      {kind === "things" ? <>
        <div role="group" aria-label="Kind of thing" className="flex flex-wrap gap-2">
          {THINGS.map((t) => <Button key={t} variant={thing === t ? "on" : "plain"} aria-pressed={thing === t} onClick={() => setThing(thing === t ? "" : t)}>{t}</Button>)}
        </div>
        <EmptyState title="Coming soon">Tools, places, products, recipes and links named in your reels will be listed here, each with the reels and the exact words. The app does not pick them out of reels yet.</EmptyState>
      </> : (
        <div className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)]">
          <nav aria-labelledby="topics-h" className="space-y-1">
            <h2 id="topics-h" className="text-lg font-semibold text-text">Topics</h2>
            {kb && <p className="mb-2 text-sm text-subtext">{kb.total_reels} reels, {kb.topics.length} topics</p>}
            {kb && <>
              <button type="button" aria-pressed={!topic} onClick={() => setTopic("")} className={cn(ROW, !topic ? "bg-surface0 text-text" : "text-text hover:bg-surface0")}>All topics<span className="font-normal text-subtext">{kb.total_reels}</span></button>
              {kb.topics.map((t) => <button key={t.name} type="button" aria-pressed={topic === t.name} onClick={() => setTopic(topic === t.name ? "" : t.name)}
                className={cn(ROW, "capitalize", topic === t.name ? "bg-surface0 text-text" : "text-text hover:bg-surface0")}>{t.name}<span className="font-normal text-subtext">{t.reel_count}</span></button>)}
              <Button variant="quiet" className="text-accent" onClick={soon("Rename topics", "topic names come from the reels' categories; renaming needs a topic store (G18).")}>Rename topics</Button>
            </>}
          </nav>
          <div className="space-y-4">
            {saved || kind === "all" ? (
              <EmptyState title={kind === "all" ? "Saved answers, guides and notes: coming soon" : `${LABEL[kind]}: coming soon`}>
                Saving from Ask and Build needs a store on the server. Until then, Export in Ask keeps an answer as a file.{kind === "all" && " Topics are below."}
              </EmptyState>) : null}
            {!saved && (err ? <EmptyState kind="error" title="Topics could not be loaded" actions={<Button variant="main" onClick={() => setAttempt((a) => a + 1)}>Try again</Button>}>Your library is safe. {err}</EmptyState>
              : !kb ? <div role="status" aria-label="Loading topics" className="grid gap-4 lg:grid-cols-2"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>
              : !topics.length ? <EmptyState title={kb.topics.length ? "No topic matches" : "No topics yet"}>{kb.topics.length ? "Try fewer words or All topics." : "Topics appear once reels have been read by a model."}</EmptyState>
              : <div className="grid gap-4 lg:grid-cols-2">{topics.map((t) => <TopicCard key={t.name} t={t} open={opened === t.name} onOpen={() => setOpened(opened === t.name ? null : t.name)} onReel={(id, order, passage) => setReel({ id, order, passage })} />)}</div>)}
          </div>
        </div>
      )}
      {reel && <ReelWindowHost {...reel} onClose={() => setReel(null)} />}
    </div>
  );
}
