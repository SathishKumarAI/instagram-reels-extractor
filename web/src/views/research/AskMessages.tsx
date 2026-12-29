/** Ask's messages (after-states.png): what a turn shows while it searches or writes,
 *  and when it stops, fails, is offline, finds nothing, or the AI is off, down, too
 *  big or over its limit. Owns the wording and the next-step buttons; the caller owns
 *  what each button does (`AskView.tsx`). */
import { Link } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { soon } from "@/lib/soon";
import type { Outcome } from "./ask";

const LINK = "inline-flex min-h-11 items-center rounded-lg border border-surface1 bg-mantle px-3.5 text-sm font-semibold text-text hover:bg-surface0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const SETTINGS = <Link to="/settings" className={LINK}>Open AI settings</Link>;
const LIMIT = <>
  <Button variant="plain" onClick={soon("Change limit", "the app keeps no monthly limit yet (G30).")}>Change limit</Button>
  <Button variant="plain" onClick={soon("Use local AI", "the text model is chosen in the config file until Settings > AI (G28).")}>Use local AI</Button>
</>;

export function Working({ phase, reels, onStop }: { phase: "searching" | "writing"; reels: number; onStop: () => void }) {
  return (
    <EmptyState kind="loading" title={phase === "searching" ? "Searching your reels" : `Writing from ${reels} ${reels === 1 ? "reel" : "reels"}`}
      actions={<Button variant="plain" onClick={onStop}>Stop</Button>}>
      The answer appears here as it is written.
    </EmptyState>
  );
}

export function Stopped({ partial, onRetry }: { partial: boolean; onRetry: () => void }) {
  return (
    <EmptyState title={partial ? "Stopped: this answer is incomplete" : "Stopped before the answer arrived"}
      actions={<Button variant="plain" onClick={onRetry}>Ask again</Button>}>
      {partial ? "What was written so far is kept above." : "Nothing was written. Your question is kept."}
    </EmptyState>
  );
}

export function Failed({ error, offline, onRetry }: { error: string; offline: boolean; onRetry: () => void }) {
  const [details, setDetails] = useState(false);
  if (offline) return (
    <EmptyState title="You are offline" actions={<Button variant="plain" onClick={onRetry}>Try again</Button>}>
      You can still read what is open. Your question is kept.
    </EmptyState>
  );
  return (
    <EmptyState kind="error" title="The answer could not be made" actions={<>
      <Button variant="main" onClick={onRetry}>Try again</Button>
      <Button variant="plain" aria-expanded={details} onClick={() => setDetails(!details)}>{details ? "Hide details" : "Show details"}</Button></>}>
      Your library is safe and your question is kept.
      {details && <code className="mt-2 block whitespace-pre-wrap rounded-lg bg-surface0 p-2 text-sm text-text [overflow-wrap:anywhere]">{error}</code>}
    </EmptyState>
  );
}

/** The message for a reply that is not a plain answer. `closest` is the best source, if any. */
export function OutcomeMessage({ outcome, note, closest, question, onRetry, onOpenClosest, onAddReel }: {
  outcome: Exclude<Outcome, "answer">; note: string; closest?: string; question: string;
  onRetry: () => void; onOpenClosest: () => void; onAddReel: () => void;
}) {
  switch (outcome) {
    case "not-in-library": return (
      <EmptyState title="Not in your library" actions={<>
        {closest && <Button variant="plain" onClick={onOpenClosest}>Open closest reel</Button>}
        <Link to={`/library?in=text&q=${encodeURIComponent(question)}`} className={LINK}>Search all reels</Link></>}>
        None of your reels covers this.{closest && ` The closest is ${closest}.`}
      </EmptyState>);
    case "empty-library": return (
      <EmptyState title="Save your first reel" actions={<>
        <Button variant="main" onClick={onAddReel}>Add a reel</Button>
        <Button variant="plain" onClick={soon("Try sample reels", "the server cannot add a sample library yet (G31).")}>Try sample reels</Button></>}>
        There is nothing to answer from yet. Paste a link to start.
      </EmptyState>);
    case "ai-off": return (
      <EmptyState title="AI is off for questions" actions={SETTINGS}>
        This setup sends nothing to a text model, so no answer is written. Search still works: the passages it found are in Sources.
      </EmptyState>);
    case "ai-down": return (
      <EmptyState title="The AI is not running" actions={<><Button variant="main" onClick={onRetry}>Check again</Button>{SETTINGS}</>}>
        Start it, then check again. Search still works: the passages it found are in Sources.
        {note && <span className="mt-1 block text-subtext">{note}</span>}
      </EmptyState>);
    case "slow-model": return (
      <EmptyState title="The model is too big for your card" actions={<>
        <Link to="/compare" className={LINK}>Choose a smaller model</Link><Button variant="plain" onClick={onRetry}>Check again</Button></>}>
        Part of it runs on the processor, so answers are slow or stop. The passages search found are in Sources.
      </EmptyState>);
    case "limit-reached": return (
      <EmptyState kind="error" title="Monthly limit reached" actions={LIMIT}>
        Outside AI is paused. Browsing, search and local AI still work.
      </EmptyState>);
  }
}

export function LimitNear({ note }: { note: string }) {
  return <EmptyState title="You have used most of your limit" actions={LIMIT}>{note}</EmptyState>;
}
