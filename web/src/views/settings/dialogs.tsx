/** The dialogs of after-dialogs.png that had no home before U4.2: Run again, Compare
 *  versions (Keep version 1 or 2), Export (What, Format) and Delete everything (type
 *  DELETE). Each sits on `ui/text-dialog.tsx` Shell, so focus, Escape and focus return
 *  are `ui/dialog.tsx`'s. The others of the picture live elsewhere: Add a reel (Home,
 *  Library), Search everything (the palette), Save this search, Manage tags and Merge
 *  (Library), New collection and Add to collection, Get another model, Trash, Write
 *  result, Connect a computer ("Coming soon", or not built: see UI_REPORT.md). */
import { useEffect, useState } from "react";
import { api, type VariantsDiff } from "@/lib/api";
import { soon } from "@/lib/soon";
import { ModelSelect, useProfiles } from "@/components/ModelSelect";
import { otherBackend } from "@/components/VariantActions";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Shell } from "@/components/ui/text-dialog";

const LABEL = "mb-1 block text-sm font-semibold text-text";
const HINT = "mb-2 text-sm text-subtext";

/** Run the reel again on one model. It is stored as a new version (`POST /compare`);
 *  the version in use, the note and the tags do not change. */
export function RunAgainDialog({ id, backend, onClose, onDone }: { id: string; backend: string; onClose: () => void; onDone: () => void }) {
  const profiles = useProfiles();
  const [model, setModel] = useState(otherBackend(backend));
  const [state, setState] = useState<"" | "busy" | string>("");
  const run = () => {
    setState("busy");
    api.compare(id, [model])
      .then((r) => { const e = r.errors?.[model]; if (e) setState(e); else { onDone(); onClose(); } })
      .catch((e: Error) => setState(e.message));
  };
  return (
    <Shell id="run-again-title" title="Run again" onCancel={onClose}
      actions={<Button variant="main" onClick={run} disabled={state === "busy"}>{state === "busy" ? "Running" : "Run again"}</Button>}>
      <div className="space-y-4 text-sm">
        <div>
          <span className={LABEL}>Model</span>
          <p className={HINT}>Used for the summary, key facts and tags.</p>
          <ModelSelect value={model} onChange={setModel} profiles={profiles} disabled={state === "busy"} />
        </div>
        <div>
          <label className={LABEL} htmlFor="run-from">Start from</label>
          <p className={HINT}>Later steps run too.</p>
          <Select id="run-from" value="all" onChange={() => {}}><option value="all">The whole reel: frames, summary and tags</option></Select>
          <p className="mt-1 text-sm text-subtext">Starting from a later step is coming soon: the server runs a reel from the start (G23).</p>
        </div>
        <p className="text-text">It is stored as a new version; the version in use does not change. Your notes and tags stay.</p>
        {state && state !== "busy" && <p role="alert" className="text-red">{state}</p>}
      </div>
    </Shell>
  );
}

/** The two stored versions side by side; Keep makes one the version in use (the other is kept). */
export function CompareVersionsDialog({ id, onClose, onDone }: { id: string; onClose: () => void; onDone: () => void }) {
  const [d, setD] = useState<VariantsDiff | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { api.variantsDiff(id).then(setD).catch((e: Error) => setErr(e.message)); }, [id]);
  const keep = (name: string) => api.promote(id, name).then(() => { onDone(); onClose(); }).catch((e: Error) => setErr(e.message));
  const names = d ? [d.a, d.b].filter(Boolean) : [];
  return (
    <Shell id="versions-title" title="Compare versions" onCancel={onClose}
      actions={names.map((n, i) => <Button key={n} variant={i ? "main" : "plain"} onClick={() => keep(n)}>Keep version {i + 1}</Button>)}>
      {!d && !err && <EmptyState kind="loading">Loading the versions</EmptyState>}
      {err && <p role="alert" className="text-sm text-red">{err}</p>}
      {d && names.length < 2 && <EmptyState>This reel has one version. Run again to make a second.</EmptyState>}
      {d && names.length === 2 && (
        <div className="grid grid-cols-2 gap-4 text-sm">
          {names.map((n, i) => {
            const v = d.variants[n];
            const only = (i ? d.diff.only_b : d.diff.only_a) ?? [];
            return (
              <div key={n} className="min-w-0 space-y-1">
                <p className="font-semibold text-text">Version {i + 1}</p>
                <p className="text-subtext">{v.model || v.backend}{v.cost_usd ? `, $${v.cost_usd.toFixed(4)}` : ", $0"}{v.elapsed_s ? `, ${v.elapsed_s} s` : ""}</p>
                <p className="line-clamp-4 text-text">{v.summary}</p>
                <p className="text-subtext">{v.facts.length} key facts, {only.length} only here</p>
              </div>
            );
          })}
        </div>
      )}
    </Shell>
  );
}

const FORMATS = [["csv", "CSV"], ["md", "Markdown"], ["xlsx", "Excel"]] as const;

/** What (every reel, or the chosen ones) and Format; Export downloads from `/api/export.*`. */
export function ExportDialog({ ids, onClose }: { ids?: string[]; onClose: () => void }) {
  const [what, setWhat] = useState(ids?.length ? "chosen" : "all");
  const [fmt, setFmt] = useState<(typeof FORMATS)[number][0]>("md");
  const href = `/api/export.${fmt}${what === "chosen" && ids?.length ? `?ids=${ids.join(",")}` : ""}`;
  return (
    <Shell id="export-title" title="Export" onCancel={onClose}
      actions={<a href={href} download onClick={onClose} className="inline-flex min-h-11 items-center rounded-lg border border-accent bg-accent px-4 text-sm font-semibold text-crust hover:bg-accent/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">Export</a>}>
      <div className="space-y-4 text-sm">
        <div>
          <label className={LABEL} htmlFor="export-what">What</label>
          <p className={HINT}>Choose how much.</p>
          <Select id="export-what" value={what} onChange={(e) => setWhat(e.target.value)}>
            <option value="all">Every reel</option>
            {ids?.length ? <option value="chosen">{ids.length} chosen reels</option> : null}
          </Select>
        </div>
        <div>
          <label className={LABEL} htmlFor="export-format">Format</label>
          <p className={HINT}>{fmt === "md" ? "Markdown is easy to read." : fmt === "csv" ? "CSV opens in any spreadsheet." : "Excel keeps the columns."}</p>
          <Select id="export-format" value={fmt} onChange={(e) => setFmt(e.target.value as typeof fmt)}>
            {FORMATS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </div>
        <p className="text-subtext">Title, author, category, AI tags and summary of each reel (CSV adds the transcript). Your notes and own tags are not in it yet, nor videos or pictures.</p>
      </div>
    </Shell>
  );
}

/** Delete everything: the button works only when DELETE is typed, and then says it is
 *  coming soon, because no request deletes the library (G31). Export first is real. */
export function DeleteLibraryDialog({ reels, onExport, onClose }: { reels: number; onExport: () => void; onClose: () => void }) {
  const [word, setWord] = useState("");
  return (
    <Shell id="delete-title" title="Delete everything?" onCancel={onClose}
      actions={<>
        <Button variant="plain" onClick={onExport}>Export first</Button>
        <Button variant="danger" disabled={word !== "DELETE"} onClick={() => { soon("Delete library", "no request deletes the library yet (G31). Nothing was deleted.")(); onClose(); }}>Delete library</Button>
      </>}>
      <p className="mb-3 text-sm text-text">This removes {reels} reels, all notes and the search index. It cannot be undone.</p>
      <label className={LABEL} htmlFor="delete-word">Type DELETE to confirm</label>
      <Input id="delete-word" value={word} autoComplete="off" onChange={(e) => setWord(e.target.value)} />
      <p className="mt-2 text-sm text-subtext">Coming soon: the app cannot delete the library yet, so even with the word typed nothing is deleted (G31).</p>
    </Shell>
  );
}
