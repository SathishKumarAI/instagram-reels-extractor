/** Settings > AI (after-ai-settings, after-ai-outside): the models this server can run
 *  (`GET /api/profiles`), a live check of the local AI and the search index
 *  (`GET /api/health`, never `deep=true`: that one probes Instagram), and Compare
 *  models, which is the classic Compare page itself. Where AI runs, a model per role,
 *  work hours and the outside service are written in config.yaml and no request
 *  changes them, so they are "Coming soon" (G28, G25) and none is drawn as chosen. */
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Cloud, Cpu } from "lucide-react";
import { api, type Health } from "@/lib/api";
import { useProfiles } from "@/components/ModelSelect";
import { Button } from "@/components/ui/button";
import { RadioCard } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/empty-state";
import ComparePage from "../archive/ComparePage";
import { Row, Section, Soon, SoonButton } from "./parts";

const WHERE = [
  ["here", "On this computer", "Private. Uses your graphics card."],
  ["outside", "Outside AI service", "Often faster. Sends text out and costs money."],
  ["none", "No AI", "Browsing and word search still work."],
] as const;

const ROLES = [
  ["Answers questions", "The text model for Ask: extract.text_backend in config.yaml."],
  ["Summarizes and tags", "The vision model of a sync: chosen for each run in Import, Sync details."],
  ["Finds related reels", "The search index model. Changing it rebuilds the index."],
] as const;

/** One line per health check, in words. The readings are the server's own. */
function checkLine(name: string, c: Health["checks"][string]) {
  if (name === "local_vision") return c.ok ? `The local AI answers at ${c.url}.` : `The local AI is not answering at ${c.url}${c.error ? `: ${c.error}` : "."}`;
  if (name === "search_index") return c.missing ? "There is no search index yet." : `Search index: ${c.indexed} reels, ${c.not_indexed} not indexed yet, built ${c.age_hours} hours ago.`;
  if (name === "disk") return `${c.free_gb} GB free on the library's disk.`;
  if (name === "cookies") return c.missing ? "No Instagram cookie file." : `Instagram cookie file is ${c.age_days} days old${c.ok ? "." : ": it may have expired."}`;
  return `${name}: ${c.ok ? "fine" : "needs attention"}`;
}

export function HealthChecks({ only }: { only?: string[] }) {
  const [h, setH] = useState<Health | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const check = () => {
    setState("busy");
    api.health().then((x) => { setH(x); setState("idle"); }).catch(() => setState("error"));
  };
  const rows = h ? Object.entries(h.checks).filter(([k]) => !only || only.includes(k)) : [];
  return (
    <div className="space-y-2">
      <Button variant="plain" onClick={check} disabled={state === "busy"}>{state === "busy" ? "Checking" : h ? "Check again" : "Check now"}</Button>
      {state === "error" && <EmptyState kind="error">The server did not answer the check. Is it running?</EmptyState>}
      {rows.length > 0 && (
        <ul role="status" className="space-y-1 text-sm">
          {rows.map(([k, c]) => <li key={k} className={c.ok ? "text-text" : "text-red"}>{c.ok ? "OK: " : "Needs attention: "}{checkLine(k, c)}</li>)}
        </ul>
      )}
    </div>
  );
}

export default function AiTab() {
  const profiles = useProfiles();
  // `/settings/ai/compare` (where `/compare` redirects): open on the Compare models card
  const { id } = useParams();
  useEffect(() => {
    if (id !== "compare") return;
    const card = document.getElementById("set-compare-models");
    if (!card) return;
    card.scrollIntoView();
    // the model list and health checks above load later and push the card down: follow
    // it while the page settles (3 s), unless the owner scrolls first
    const follow = new ResizeObserver(() => card.scrollIntoView());
    follow.observe(card.closest("div.space-y-6") ?? card);
    const stop = () => follow.disconnect();
    const timer = setTimeout(stop, 3000);
    window.addEventListener("wheel", stop, { once: true });
    window.addEventListener("keydown", stop, { once: true });
    window.addEventListener("touchstart", stop, { once: true });
    return () => { stop(); clearTimeout(timer); window.removeEventListener("wheel", stop); window.removeEventListener("keydown", stop); window.removeEventListener("touchstart", stop); };
  }, [id]);
  return (
    <div className="space-y-6">
      <Section title="Where AI runs">
        <div className="grid gap-3 md:grid-cols-3">
          {WHERE.map(([v, title, text]) => <RadioCard key={v} name="where-ai" value={v} checked={false} disabled onChange={() => {}} title={title} text={text} />)}
        </div>
        <div className="mt-3"><Soon why="the app cannot change where AI runs yet; nothing here is chosen for you. Each sync uses the model you pick in Import, Sync details; Ask uses the text model in config.yaml (G28)." /></div>
      </Section>

      <Section title="Models this server can run" text="From the server's model list. A model that is not installed cannot be chosen for a sync."
        actions={<SoonButton label="Get another model" why="no request downloads a model yet (G28). Use ollama pull on this computer." />}>
        {profiles.length === 0 ? <EmptyState>The server sent no models.</EmptyState> : (
          <ul className="divide-y divide-surface0">
            {profiles.map((p) => (
              <li key={p.name} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm">
                {p.kind === "local" || p.kind === "ollama" ? <Cpu size={16} aria-hidden className="text-green" /> : <Cloud size={16} aria-hidden className="text-accent" />}
                <span className="font-semibold text-text">{p.name}</span>
                <span className="text-subtext">{p.model}</span>
                <span className={p.installed ? "text-text" : "text-red"}>{p.installed ? "installed" : "not installed"}</span>
                {p.notes && <span className="w-full text-subtext">{p.notes}</span>}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 border-t border-surface0 pt-4">
          <p className="mb-2 font-semibold text-text">Is the local AI running?</p>
          <HealthChecks only={["local_vision", "search_index"]} />
        </div>
      </Section>

      <Section title="Model for each job">
        {ROLES.map(([title, text]) => <Row key={title} title={title} text={text}><Soon why="set in config.yaml; no request changes it (G28)." /></Row>)}
        <div className="mt-2"><SoonButton label="Test with a sample question" why="no request runs a test question yet (G28). Ask in Research uses the real model." /></div>
      </Section>

      <Section title="When background work runs">
        <Row title="Work hours" text="Questions you ask are always answered right away."><Soon why="a sync runs when you start it (G25)." /></Row>
        <Row title="When another program needs the card" text="Games and video editing, for example."><Soon why="a local sync stops when the card is busy and says why; there is no pause and continue yet (G25)." /></Row>
      </Section>

      <Section title="Outside AI service" text="The provider and its key are set on the server, never in the browser.">
        <Row title="Service"><Soon why="set in config.yaml and the server's environment (G28). The app never shows a key." /></Row>
        <Row title="Monthly limit"><Soon why="the server has no spending limit yet (G30)." /></Row>
      </Section>

      <Section title="Compare models" text="Same reel, same frames, two models; a batch and the scoreboard. The archived Compare page is in Settings.">
        <ComparePage embedded />
      </Section>
    </div>
  );
}
