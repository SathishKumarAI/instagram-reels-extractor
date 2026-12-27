/** The middle of the reel window: five tabs (Summary, Transcript, Key facts, Text
 *  and caption, AI details), each with its Copy button and its empty message. Ported
 *  from the UI kit onto our Button, EmptyState and Tabs. Does not own the tab choice
 *  (the window keeps it across reels) or the run-again buttons (passed as `aiActions`).
 *  `passage`: a cited passage (Research sources); its fact or transcript words are marked. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Copy, Search } from "lucide-react";
import type { ReelDetail } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ModelBadge } from "@/components/ModelBadge";
import { QualityBadge } from "@/components/QualityBadge";
import { clock, factLines, holdsPassage, passageAt, splitMatches } from "./format";

export const TAB_NAMES = ["Summary", "Transcript", "Key facts", "Text and caption", "AI details"] as const;
export type TabName = (typeof TAB_NAMES)[number];

interface Props {
  reel: ReelDetail; tab: TabName; onTab: (tab: TabName) => void;
  onSeek?: (seconds: number) => void; onCopy: (text: string, what: string) => void; aiActions?: ReactNode;
  passage?: string;
}

// text-text on a light yellow wash: dark ink in light themes, light ink in dark ones (text-crust on bg-yellow failed AA in latte)
const MARK = "rounded bg-yellow/25 px-0.5 text-text underline decoration-yellow decoration-2 underline-offset-2";

function Facts({ facts, onSeek, marked = -1 }: { facts: ReelDetail["facts"]; onSeek?: (s: number) => void; marked?: number }) {
  const cited = useRef<HTMLLIElement>(null);
  useEffect(() => { cited.current?.scrollIntoView?.({ block: "center" }); }, [marked]);
  return (
    <ul className="space-y-3">
      {facts.map((fact, i) => {
        const time = clock(fact.timestamp);
        return (
          <li key={i} ref={i === marked ? cited : undefined} aria-current={i === marked || undefined}
            className={i === marked ? "-mx-2 flex items-start gap-3 rounded-lg border-2 border-accent p-2" : "flex items-start gap-3"}>
            {time && (onSeek
              ? <button type="button" aria-label={`Play from ${time}`} onClick={() => onSeek(fact.timestamp!)}
                  className="min-h-8 min-w-14 shrink-0 rounded-lg bg-surface0 px-2 text-sm font-semibold tabular-nums text-text hover:bg-surface1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">{time}</button>
              : <span className="min-w-14 shrink-0 rounded-lg bg-surface0 py-1 text-center text-sm font-semibold tabular-nums text-text">{time}</span>)}
            <span className="pt-1 leading-relaxed text-text">{i === marked && <span className="sr-only">Cited passage: </span>}{fact.text}</span>
          </li>
        );
      })}
    </ul>
  );
}

const CopyButton = ({ children, onClick }: { children: string; onClick: () => void }) => (
  <Button variant="plain" onClick={onClick}><Copy size={16} aria-hidden />{children}</Button>
);

export function ReelTabs({ reel, tab, onTab, onSeek, onCopy, aiActions, passage }: Props) {
  const at = passage ? passageAt(reel, passage) : null;
  // a passage found in the transcript starts as the find-in-transcript words, so it is marked
  const [query, setQuery] = useState(at?.tab === "Transcript" ? passage!.trim().slice(0, 120) : "");
  const citedSummary = !!passage && holdsPassage(reel.summary, passage);
  const parts = splitMatches(reel.transcript_text, query);
  const hits = parts.filter((p) => p.hit).length;
  const screenText = reel.ocr_text.filter((line) => line.trim());
  const model = reel.tokens?.model ?? reel.model;
  const details: [string, ReactNode][] = [
    ["Written by", model ? <span className="inline-flex flex-wrap items-center gap-2"><ModelBadge backend={reel.tokens?.backend ?? reel.backend} model={model} />{model}</span> : "Not recorded"],
    ["Quality", reel.quality ? <span className="inline-flex flex-wrap items-center gap-2"><QualityBadge quality={reel.quality} why={reel.quality_why} />{reel.quality_why}</span> : "Not recorded"],
    ["Tokens read", reel.tokens?.input?.toLocaleString() ?? "Not recorded"],
    ["Tokens written", reel.tokens?.output?.toLocaleString() ?? "Not recorded"],
    ["Language", reel.transcript_language ? `${reel.transcript_language}${reel.transcript_translated ? ", translated" : ""}` : "Not recorded"],
  ];
  return (
    <Tabs value={tab} onValueChange={(v) => onTab(v as TabName)} className="flex min-h-0 flex-col gap-5">
      <TabsList aria-label="Reel content">{TAB_NAMES.map((name) => <TabsTrigger key={name} value={name}>{name}</TabsTrigger>)}</TabsList>

      <TabsContent value="Summary" className="space-y-5">
        {reel.summary ? <p className="text-lg leading-relaxed text-text">{citedSummary ? <mark className={MARK}><span className="sr-only">Cited passage: </span>{reel.summary}</mark> : reel.summary}</p>
          : <EmptyState title="No summary yet">The transcript or caption may still help.</EmptyState>}
        {reel.facts.length > 0 && <section className="space-y-3"><h3 className="font-semibold text-text">Key facts</h3><Facts facts={reel.facts.slice(0, 4)} onSeek={onSeek} />
          {reel.facts.length > 4 && <Button variant="quiet" onClick={() => onTab("Key facts")}>Show all {reel.facts.length} facts</Button>}</section>}
        {reel.summary && <CopyButton onClick={() => onCopy(reel.summary, "Summary")}>Copy summary</CopyButton>}
      </TabsContent>

      <TabsContent value="Transcript" className="space-y-4">
        {reel.transcript_text ? <>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-surface2 px-3 text-subtext focus-within:outline focus-within:outline-2 focus-within:outline-accent">
              <Search size={16} aria-hidden /><span className="sr-only">Find in transcript</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find in transcript" className="min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-subtext" />
            </label>
            <CopyButton onClick={() => onCopy(reel.transcript_text, "Transcript")}>Copy transcript</CopyButton>
          </div>
          <p aria-live="polite" className="text-sm text-subtext">
            {query.trim() ? (hits ? `${hits} ${hits === 1 ? "match" : "matches"}` : "No matches")
              : [reel.transcript_language, reel.transcript_translated && "translated"].filter(Boolean).join(", ")}
          </p>
          {/* no times: the app stores transcripts without them, and times are never invented */}
          <p className="max-w-prose whitespace-pre-wrap leading-relaxed text-text">
            {parts.map((p, i) => p.hit ? <mark key={i} className={MARK}>{p.text}</mark> : p.text)}
          </p>
        </> : <EmptyState title="No speech in this reel" actions={<>
          <Button variant="plain" onClick={() => onTab("Text and caption")}>Show text and caption</Button>{aiActions}</>}>Text and caption may still help.</EmptyState>}
      </TabsContent>

      <TabsContent value="Key facts" className="space-y-5">
        {reel.facts.length ? <><Facts facts={reel.facts} onSeek={onSeek} marked={at?.fact} /><CopyButton onClick={() => onCopy(factLines(reel), "Key facts")}>Copy facts</CopyButton></>
          : <EmptyState title="No key facts found" actions={<Button variant="plain" onClick={() => onTab("Summary")}>Read summary</Button>}>The summary covers what was said.</EmptyState>}
      </TabsContent>

      <TabsContent value="Text and caption" className="space-y-6">
        {!screenText.length && !reel.caption && <EmptyState title="No text or caption">This reel came without either.</EmptyState>}
        {screenText.length > 0 && <section className="space-y-3"><h3 className="font-semibold text-text">On-screen text</h3><p className="whitespace-pre-wrap leading-relaxed text-text">{screenText.slice(0, 60).join("\n")}</p><CopyButton onClick={() => onCopy(screenText.join("\n"), "On-screen text")}>Copy on-screen text</CopyButton></section>}
        {reel.caption && <section className="space-y-3"><h3 className="font-semibold text-text">Caption</h3><p className="whitespace-pre-wrap leading-relaxed text-text [overflow-wrap:anywhere]">{reel.caption}</p><CopyButton onClick={() => onCopy(reel.caption, "Caption")}>Copy caption</CopyButton></section>}
      </TabsContent>

      <TabsContent value="AI details" className="space-y-5">
        <dl className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm">{details.map(([k, v]) => <div key={k} className="contents"><dt className="text-subtext">{k}</dt><dd className="text-text">{v}</dd></div>)}</dl>
        <div className="flex flex-wrap gap-2">{aiActions}</div>
      </TabsContent>
    </Tabs>
  );
}
