/** Research > Ask (after-ask.png): a thread of questions (each sends the earlier turns
 *  as history, as the classic `/research` does), numbered citations, a Sources rail
 *  whose cards quote the exact passage and open the reel window on it, and every
 *  message in `AskMessages.tsx`. Owns the turns and their phases (searching, writing,
 *  stopped, failed). Reply meaning and numbering are `ask.ts`. */
import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { api, type Answer } from "@/lib/api";
import { soon } from "@/lib/soon";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { TextDialog } from "@/components/ui/text-dialog";
import { CollectionChip } from "@/components/TagChip";
import { ReelWindowHost } from "@/components/reel/ReelWindowHost";
import { clock, safeUrl } from "@/components/reel/format";
import { firstWords, limitNear, numbered, outcomeOf, wordCount, withSources, type Part } from "./ask";
import { Failed, LimitNear, OutcomeMessage, Stopped, Working } from "./AskMessages";

type Phase = "searching" | "writing" | "done" | "stopped" | "failed";
interface Turn { key: number; question: string; phase: Phase; answer?: Answer; parts: Part[]; shown: number; error?: string; offline?: boolean }

const WORDS_PER_TICK = 4, TICK_MS = 40; // the writing state shows the reply at about 100 words a second

function Answered({ parts, onCite }: { parts: Part[]; onCite: (n: number) => void }) {
  return (
    <div className="max-w-prose whitespace-pre-wrap text-[17px] leading-relaxed text-text">
      {parts.map((p, i) => "text" in p ? <span key={i}>{p.text}</span> : (
        <button key={i} type="button" aria-label={`Source ${p.n}`} onClick={() => onCite(p.n)}
          className="mx-0.5 inline-flex h-7 min-w-7 items-center justify-center rounded-md border border-accent bg-surface0 px-1.5 align-baseline text-sm font-bold text-text hover:bg-surface1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
          {p.n}
        </button>))}
    </div>
  );
}

export default function AskView() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [q, setQ] = useState("");
  const [active, setActive] = useState<{ turn: number; n: number } | null>(null);
  const [rail, setRail] = useState(false); // phones: the sources fold away
  const [open, setOpen] = useState<{ id: string; order: string[]; passage?: string } | null>(null);
  const [adding, setAdding] = useState(false);
  const aborts = useRef(new Map<number, AbortController>());
  const timers = useRef(new Map<number, number>());
  const cards = useRef(new Map<string, HTMLElement>());
  const seq = useRef(0);

  useEffect(() => () => { aborts.current.forEach((a) => a.abort()); timers.current.forEach((t) => clearInterval(t)); }, []);
  const update = (key: number, patch: Partial<Turn>) => setTurns((ts) => ts.map((t) => (t.key === key ? { ...t, ...patch } : t)));
  const busy = turns.some((t) => t.phase === "searching" || t.phase === "writing");

  const write = (key: number, total: number) => {
    // a JS timer, so the CSS reduced-motion rule (index.css) cannot stop it: show it all at once
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { update(key, { shown: total, phase: "done" }); return; }
    let shown = 0;
    const id = window.setInterval(() => {
      shown += WORDS_PER_TICK;
      if (shown >= total) { clearInterval(id); timers.current.delete(key); update(key, { shown: total, phase: "done" }); }
      else update(key, { shown });
    }, TICK_MS);
    timers.current.set(key, id);
  };

  const run = async (key: number, question: string, history: { role: string; content: string }[]) => {
    const ctl = new AbortController();
    aborts.current.set(key, ctl);
    try {
      const answer = await api.chat(question, history, ctl.signal);
      const parts = answer.answer ? numbered(answer.answer, answer.citations) : [];
      const total = outcomeOf(answer) === "answer" ? wordCount(parts) : 0; // a message, not an answer, needs no writing
      update(key, { answer, parts, shown: 0, phase: total ? "writing" : "done" });
      setActive({ turn: key, n: 1 });
      if (total) write(key, total);
    } catch (e) {
      const err = e as Error;
      if (err.name === "AbortError") update(key, { phase: "stopped" });
      else update(key, { phase: "failed", error: err.message || String(e), offline: err instanceof TypeError || navigator.onLine === false });
    } finally { aborts.current.delete(key); }
  };

  const historyBefore = (key: number) => turns.filter((t) => t.key < key && t.answer).flatMap((t) => [
    { role: "user", content: t.question }, { role: "assistant", content: t.answer!.answer ?? t.answer!.note ?? "" }]);

  const ask = (e?: React.FormEvent) => {
    e?.preventDefault();
    const question = q.trim();
    if (!question) return;
    if (busy) { toast("Wait for this answer, or stop it first."); return; }
    const key = ++seq.current;
    setQ("");
    setTurns((ts) => [...ts, { key, question, phase: "searching", parts: [], shown: 0 }]);
    void run(key, question, historyBefore(key));
  };

  const retry = (t: Turn) => {
    if (busy) { toast("Wait for this answer, or stop it first."); return; }
    update(t.key, { phase: "searching", answer: undefined, parts: [], shown: 0, error: undefined });
    void run(t.key, t.question, historyBefore(t.key));
  };

  const stop = (t: Turn) => {
    aborts.current.get(t.key)?.abort();
    const timer = timers.current.get(t.key);
    if (timer !== undefined) { clearInterval(timer); timers.current.delete(t.key); update(t.key, { phase: "stopped" }); }
  };

  const cite = (turn: number, n: number) => {
    setActive({ turn, n });
    setRail(true);
    requestAnimationFrame(() => cards.current.get(`${turn}:${n}`)?.focus());
  };

  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); toast("Copied with sources"); }
    catch { toast("Could not copy. Use Export, then copy from the file."); }
  };
  const exportMd = (t: Turn) => {
    const url = URL.createObjectURL(new Blob([withSources(t.question, t.parts, t.answer!.citations)], { type: "text/markdown" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "answer.md" });
    a.click();
    URL.revokeObjectURL(url);
    toast("Exported answer.md");
  };
  const add = (raw: string) => {
    setAdding(false);
    api.ingestUrl(raw.trim()).then((r) => toast(`Added to the queue: ${r.note || r.accepted}`)).catch((e: Error) => toast(`Not added: ${e.message}`));
  };

  const railTurn = turns.find((t) => t.key === active?.turn) ?? [...turns].reverse().find((t) => t.answer?.citations.length);
  const sources = railTurn?.answer?.citations ?? [];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(300px,420px)]">
      <div className="min-w-0 space-y-8">
        {turns.length === 0 && (
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-text">Ask your library</h2>
            <p className="text-subtext">Answers come from your saved reels and say which reel each part comes from. Try: "What do my cooking reels say about bread?"</p>
          </div>
        )}
        {turns.map((t) => {
          const outcome = t.answer ? outcomeOf(t.answer) : null;
          const shown = t.phase === "done" ? t.parts : firstWords(t.parts, t.shown);
          return (
            <article key={t.key} aria-labelledby={`q-${t.key}`} className="space-y-4">
              <h2 id={`q-${t.key}`} className="text-2xl font-bold tracking-tight text-text [overflow-wrap:anywhere]">{t.question}</h2>
              {shown.length > 0 && (outcome === "answer" || t.phase !== "done") && <Answered parts={shown} onCite={(n) => cite(t.key, n)} />}
              {(t.phase === "searching" || t.phase === "writing") && <Working phase={t.phase} reels={t.answer?.citations.length ?? 0} onStop={() => stop(t)} />}
              {t.phase === "stopped" && <Stopped partial={shown.length > 0} onRetry={() => retry(t)} />}
              {t.phase === "failed" && <Failed error={t.error ?? ""} offline={!!t.offline} onRetry={() => retry(t)} />}
              {t.phase === "done" && outcome && outcome !== "answer" && (
                <OutcomeMessage outcome={outcome} note={t.answer!.note ?? ""} question={t.question} closest={t.answer!.citations[0]?.title}
                  onRetry={() => retry(t)} onAddReel={() => setAdding(true)}
                  onOpenClosest={() => { const c = t.answer!.citations[0]; setOpen({ id: c.reel_id, order: [c.reel_id], passage: c.snippet }); }} />
              )}
              {t.phase === "done" && outcome === "answer" && <>
                {limitNear(t.answer!) && <LimitNear note={t.answer!.note ?? ""} />}
                <div className="flex flex-wrap gap-2">
                  <Button variant="main" onClick={soon("Save as note", "Knowledge cannot store answers yet (G14).")}>Save as note</Button>
                  <Button variant="plain" onClick={() => copy(withSources(t.question, t.parts, t.answer!.citations))}>Copy with sources</Button>
                  <Button variant="plain" onClick={() => exportMd(t)}>Export</Button>
                  <Button variant="plain" onClick={soon("Helpful", "ratings are not stored yet (G13).")}>Helpful</Button>
                  <Button variant="plain" onClick={soon("Wrong", "ratings are not stored yet (G13).")}>Wrong</Button>
                </div>
              </>}
            </article>
          );
        })}

        <form onSubmit={ask} className="rounded-xl border-2 border-accent bg-mantle p-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
          <label htmlFor="ask-q" className="sr-only">{turns.length ? "Ask another question" : "Ask a question"}</label>
          <textarea id="ask-q" rows={2} value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(); } }}
            placeholder={turns.length ? "Ask another question" : "Ask a question about your reels"}
            className="w-full resize-none bg-transparent px-1 text-[15px] text-text outline-none placeholder:text-muted" />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <Button type="button" variant="plain" onClick={soon("Search in a collection", "questions always search the whole library for now (G11).")}>Search in: Whole library</Button>
            <span className="flex items-center gap-3"><span className="hidden text-sm text-subtext sm:inline">Shift+Enter for a new line</span>
              <Button type="submit" variant="main" disabled={!q.trim()}>Ask</Button></span>
          </div>
        </form>
      </div>

      <aside aria-labelledby="sources-h" className="min-w-0">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="sources-h" className="text-lg font-semibold text-text">Sources</h2>
          {sources.length > 0 && <Button variant="plain" className="lg:hidden" aria-expanded={rail} onClick={() => setRail(!rail)}>{rail ? "Hide sources" : `Show ${sources.length} sources`}</Button>}
        </div>
        {!sources.length && <p className="text-sm text-subtext">Each answer lists the reels it used here, with the exact words.</p>}
        <ol className={cn("space-y-3", !rail && "hidden lg:block")}>
          {sources.map((c, i) => {
            const n = i + 1, on = active?.turn === railTurn?.key && active?.n === n;
            const time = clock(c.timestamp), link = safeUrl(c.url);
            return (
              <li key={c.reel_id} ref={(el) => { if (el && railTurn) cards.current.set(`${railTurn.key}:${n}`, el); }} tabIndex={-1} aria-current={on || undefined}
                aria-label={`Source ${n}: ${c.title || c.reel_id}`}
                className={cn("space-y-2 rounded-xl border bg-mantle p-4 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent", on ? "border-2 border-accent" : "border-surface0")}>
                <p className="flex gap-2 font-semibold text-text"><span className="text-accent">{n}</span><span className="[overflow-wrap:anywhere]">{c.title || "Untitled reel"}</span></p>
                <blockquote className="text-[15px] leading-relaxed text-text">"{c.snippet}"</blockquote>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="plain" onClick={() => setOpen({ id: c.reel_id, order: sources.map((s) => s.reel_id), passage: c.snippet })}>{time ? `Open at ${time}` : "Open passage"}</Button>
                  {link && <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`Open original of source ${n}`} className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-text underline underline-offset-4 hover:bg-surface0"><ExternalLink size={14} aria-hidden />Original</a>}
                  <span className="text-sm text-subtext">Match {c.score.toFixed(2)}</span>
                  {(c.collections ?? []).map((name) => <CollectionChip key={name} name={name} />)}
                </div>
              </li>
            );
          })}
        </ol>
      </aside>

      {open && <ReelWindowHost {...open} onClose={() => setOpen(null)} />}
      {adding && <TextDialog title="Add a reel" label="Paste an Instagram reel link" saveLabel="Add reel" onSave={add} onCancel={() => setAdding(false)} />}
    </div>
  );
}
