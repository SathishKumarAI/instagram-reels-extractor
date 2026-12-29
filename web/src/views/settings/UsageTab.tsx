/** Settings > Usage (after-usage): tokens and cost from `GET /api/stats` (all time:
 *  totals, per model, per category), the Compare models runs from
 *  `GET /api/compare/scoreboard`, and each reel's tokens from `GET /api/reels`, with
 *  Details opening `/settings/usage/<id>`. Since U4.2 the cost of the classic Overview
 *  lives here (and stays on the archived `/archive/home`). Today and This month, cost by day and
 *  by task, the graphics card and export wait for dated cost records (G22, G24). */
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, type DeadReel, type ReelSummary, type Scoreboard, type Stats } from "@/lib/api";
import { soon } from "@/lib/soon";
import { ModelBadge } from "@/components/ModelBadge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ChartBar } from "@/components/ui/feedback";
import { Section, Soon, SoonButton } from "./parts";

// the classic Overview's own formats, so a number reads the same in both places
export const tok = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`);
export const usd = (n: number) => `$${n.toFixed(2)}`;
const LINK = "font-semibold text-accent underline underline-offset-4";
const TH = "py-2 pr-3 text-left text-sm font-semibold text-subtext";
const TD = "py-2 pr-3 text-sm tabular-nums text-text";
const PAGE = 100;

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-surface0 bg-mantle p-5">
      <p className="text-sm text-subtext">{label}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums text-text">{value}</p>
      {sub && <p className="mt-1 text-sm text-subtext">{sub}</p>}
    </div>
  );
}

/** Bars, or the same numbers as a table ("Show as tables"). */
function Bars({ rows, tables, head }: { rows: { key: string; label: React.ReactNode; value: number; text: string; cells: string[] }[]; tables: boolean; head: string[] }) {
  if (!rows.length) return <EmptyState>Nothing recorded yet.</EmptyState>;
  const max = Math.max(...rows.map((r) => r.value));
  if (!tables) return <div className="space-y-2">{rows.map((r) => <ChartBar key={r.key} label={r.key} value={r.value} max={max} text={r.text} />)}</div>;
  // `relative` on every table scroller here: an sr-only header (position absolute) escapes an
  // unpositioned scroller and widened `main` to 513 px at 375 (U5, ui_selfcheck)
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full">
        <thead><tr>{head.map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.key} className="border-t border-surface0"><td className={TD}>{r.label}</td>{r.cells.map((c, i) => <td key={i} className={TD}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function UsageTab() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [board, setBoard] = useState<Scoreboard | null>(null);
  const [reels, setReels] = useState<ReelSummary[]>([]);
  const [dead, setDead] = useState<DeadReel[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [tables, setTables] = useState(false);
  const [order, setOrder] = useState<"tokens" | "list">("list");
  const [failed, setFailed] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => {
    api.stats().then((s) => { setStats(s); setState("ready"); }).catch(() => setState("error"));
    api.scoreboard().then(setBoard).catch(() => setBoard(null));
    api.reels().then(setReels).catch(() => setReels([]));
    api.deadLetter().then(setDead).catch(() => setDead([]));
  }, []);
  const each = useMemo(() => (order === "tokens" ? [...reels].sort((a, b) => b.tokens_in + b.tokens_out - (a.tokens_in + a.tokens_out)) : reels), [reels, order]);

  if (state === "error") return <EmptyState kind="error" title="Usage could not be loaded" actions={<Button variant="main" onClick={() => location.reload()}>Try again</Button>}>The server did not answer `/api/stats`.</EmptyState>;
  if (!stats) return <EmptyState kind="loading">Loading usage</EmptyState>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Period" className="inline-flex rounded-lg border border-surface1 bg-mantle p-0.5">
          {["Today", "This month"].map((p) => (
            <button key={p} type="button" aria-pressed={false} onClick={soon(p, "costs are not stored with a date yet, so only All time can be shown (G22).")}
              className="inline-flex min-h-10 items-center rounded-md px-3 text-sm font-semibold text-subtext hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">{p}</button>
          ))}
          <button type="button" aria-pressed className="inline-flex min-h-10 items-center rounded-md bg-surface0 px-3 text-sm font-semibold text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">All time</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant={tables ? "on" : "plain"} aria-pressed={tables} onClick={() => setTables(!tables)}>Show as tables</Button>
          <SoonButton label="Export usage" why="no request exports usage records yet (G22)." />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile label="Spent on AI" value={`${usd(stats.cost_usd)}*`} sub={stats.cost_note} />
        <Tile label="Tokens sent" value={tok(stats.tokens_in)} sub={`text and pictures the AI read; ${tok(stats.tokens_in + stats.tokens_out)} in all`} />
        <Tile label="Tokens written" value={tok(stats.tokens_out)} sub="text the AI created" />
        <Tile label="Reels processed" value={`${stats.total_reels}`} sub={dead.length ? `${dead.length} need attention` : "none need attention"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Cost by model" text="Real cost from the command line when it reported one, else an estimate. Local models cost $0.">
          <Bars tables={tables} head={["Model", "Reels", "Tokens in", "Tokens out", "Cost"]}
            rows={stats.by_model.map((m) => ({ key: m.model, label: <span className="inline-flex items-center gap-2"><ModelBadge backend={m.backend} model={m.model} size="xs" />{m.model}</span>, value: m.cost_usd,
              text: `${usd(m.cost_usd)}, ${m.reels} reels, ${tok(m.tokens_in)} in, ${tok(m.tokens_out)} out`, cells: [`${m.reels}`, tok(m.tokens_in), tok(m.tokens_out), usd(m.cost_usd)] }))} />
        </Section>
        <Section title="Cost by day">
          <Soon why="costs are not stored with a date yet (G22). All time is shown on this page." />
        </Section>
      </div>

      <Section title="Cost of processing reels, by category">
        <Bars tables={tables} head={["Category", "Reels", "Tokens in", "Tokens out", "Cost"]}
          rows={stats.categories.map((c) => ({ key: c.genre, label: c.genre, value: c.cost_usd, text: `${usd(c.cost_usd)}, ${c.reels} reels`,
            cells: [`${c.reels}`, tok(c.tokens_in), tok(c.tokens_out), usd(c.cost_usd)] }))} />
      </Section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Compare models runs" text="Each model's runs over the same reels in Compare models.">
          {!board?.backends.length ? <EmptyState>No comparison has run yet.</EmptyState> : (
            <Bars tables={tables} head={["Model", "Reels", "Per reel", "Total"]}
              rows={board.backends.map((b) => ({ key: b.backend, label: `${b.backend} (${b.model})`, value: b.cost_usd,
                text: `${usd(b.cost_usd)}, ${b.reels} reels, $${b.cost_per_reel.toFixed(4)} each`, cells: [`${b.reels}`, `$${b.cost_per_reel.toFixed(4)}`, usd(b.cost_usd)] }))} />
          )}
          <p className="mt-3 text-sm text-subtext">The cost of each sync run and of Ask answers is not recorded yet (G22).</p>
        </Section>
        <Section title="Graphics card now" actions={<SoonButton label="Pause background work" why="no request pauses work yet (G25)." />}>
          <Soon why="no request reads the card's load, memory or temperature yet (G24). Settings > AI checks whether the local AI answers." />
        </Section>
      </div>

      <Section title="Each reel" text="Tokens per reel as stored with it. A cost per reel is not stored (G23)."
        actions={<>
          <Button variant={order === "tokens" ? "on" : "plain"} aria-pressed={order === "tokens"} onClick={() => setOrder(order === "tokens" ? "list" : "tokens")}>Most tokens first</Button>
          <Button variant={failed ? "on" : "plain"} aria-pressed={failed} onClick={() => setFailed(!failed)}>Failed only</Button>
        </>}>
        {failed ? (
          dead.length === 0 ? <EmptyState>No failed reels.</EmptyState> : (
            <div className="relative overflow-x-auto"><table className="w-full">
              <thead><tr><th className={TH}>Reel</th><th className={TH}>Source</th><th className={TH}>Why</th><th className={TH}><span className="sr-only">Open</span></th></tr></thead>
              <tbody>{dead.map((d) => (
                <tr key={d.source + d.id} className="border-t border-surface0">
                  <td className={TD}>{d.id}</td><td className={TD}>{d.source}</td><td className={`${TD} text-red`}>Failed: {d.reason}</td>
                  <td className={TD}><Link className={LINK} to="/settings/import">Retry in Import</Link></td>
                </tr>
              ))}</tbody>
            </table></div>
          )
        ) : (
          <div className="relative overflow-x-auto"><table className="w-full">
            <thead><tr><th className={TH}>Reel</th><th className={TH}>Tokens sent</th><th className={TH}>Tokens written</th><th className={TH}>Ran on</th><th className={TH}><span className="sr-only">Details</span></th></tr></thead>
            <tbody>{each.slice(0, limit).map((r) => (
              <tr key={r.id} className="border-t border-surface0">
                <td className={`${TD} max-w-[18rem] truncate font-semibold`}>{r.title || r.id}</td>
                <td className={TD}>{r.tokens_in.toLocaleString()}</td>
                <td className={TD}>{r.tokens_out.toLocaleString()}</td>
                <td className={TD}>{r.model || r.backend || "unknown"}</td>
                <td className={TD}><Link className={LINK} to={`/settings/usage/${r.id}`} aria-label={`Details for ${r.title || r.id}`}>Details</Link></td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
        {!failed && each.length > limit && <Button variant="plain" className="mt-3" onClick={() => setLimit(limit + PAGE)}>Show {Math.min(PAGE, each.length - limit)} more</Button>}
      </Section>
    </div>
  );
}
