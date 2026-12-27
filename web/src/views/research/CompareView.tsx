/** Research > Compare (after-compare.png): choose 2 to 25 reels and up to 8 columns.
 *  The choice works; filling the table needs `POST /api/research/compare`, which does
 *  not exist, so Compare and Suggest columns say "Coming soon" (G16) and no result is
 *  ever drawn. Owns the chosen reels and columns for this visit. */
import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RemovableChip } from "@/components/ui/menu";
import { TextDialog } from "@/components/ui/text-dialog";
import { soon } from "@/lib/soon";
import { useReels } from "@/views/library/useReels";
import { ReelPicker } from "./ReelPicker";

const MIN_REELS = 2, MAX_REELS = 25, MAX_COLUMNS = 8;
const CARD = "space-y-3 rounded-xl border border-surface0 bg-mantle p-5";
const CHIP = "min-h-11 rounded-lg hover:bg-surface0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

export default function CompareView() {
  const { reels } = useReels();
  const [ids, setIds] = useState<string[]>([]);
  const [cols, setCols] = useState<string[]>([]);
  const [picking, setPicking] = useState(false);
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const title = (id: string) => reels.find((r) => r.id === id)?.title || "Untitled reel";
  const saveCol = (name: string) => {
    const v = name.trim();
    setCols((c) => (editing === "new" ? [...c, v] : c.map((x, i) => (i === editing ? v : x))));
    setEditing(null);
  };
  const ready = ids.length >= MIN_REELS && cols.length > 0;
  const why = ids.length < MIN_REELS ? `Choose ${MIN_REELS - ids.length} more ${MIN_REELS - ids.length === 1 ? "reel" : "reels"}.` : !cols.length ? "Add a column to say what to compare." : "";

  return (
    <div className="space-y-6">
      <section aria-labelledby="cmp-reels" className={CARD}>
        <div><h2 id="cmp-reels" className="text-lg font-semibold text-text">Reels to compare</h2><p className="text-sm text-subtext">Pick {MIN_REELS} to {MAX_REELS}.</p></div>
        <div className="flex flex-wrap gap-2">
          {ids.map((id) => <RemovableChip key={id} removeLabel={`Remove ${title(id)}`} onRemove={() => setIds((x) => x.filter((y) => y !== id))}>{title(id)}</RemovableChip>)}
          <Button variant="plain" onClick={() => setPicking(true)}><Plus size={16} aria-hidden />Choose reels</Button>
        </div>
      </section>

      <section aria-labelledby="cmp-cols" className={CARD}>
        <h2 id="cmp-cols" className="text-lg font-semibold text-text">What to compare</h2>
        <div className="flex flex-wrap gap-2">
          {cols.map((c, i) => (
            <span key={`${c}-${i}`} className="inline-flex min-h-11 items-center rounded-lg border border-surface1 bg-base text-sm font-semibold text-text">
              <button type="button" title="Rename this column" onClick={() => setEditing(i)} className={`${CHIP} pl-3.5 pr-2`}>{c}</button>
              <button type="button" aria-label={`Remove column ${c}`} onClick={() => setCols((x) => x.filter((_, j) => j !== i))} className={`${CHIP} px-2`}><X size={16} aria-hidden /></button>
            </span>
          ))}
          <Button variant="plain" disabled={cols.length >= MAX_COLUMNS} title={cols.length >= MAX_COLUMNS ? `Up to ${MAX_COLUMNS} columns` : undefined} onClick={() => setEditing("new")}><Plus size={16} aria-hidden />Add column</Button>
          <Button variant="plain" onClick={soon("Suggest columns", "the server cannot read the reels for column ideas yet (G16). Type your own.")}>Suggest columns</Button>
        </div>
        {cols.length >= MAX_COLUMNS && <p className="text-sm text-subtext">That is the most: {MAX_COLUMNS} columns.</p>}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface0 pt-3">
          <p className="text-sm text-subtext">{why || "Comparing reels is coming soon: the server has no request to fill this table yet."}</p>
          <Button variant="main" disabled={!ready} onClick={soon(`Compare ${ids.length} reels`, "the server has no request to fill the table yet (G16).")}>{`Compare ${ids.length} reels`}</Button>
        </div>
      </section>

      <section aria-labelledby="cmp-result" className={CARD}>
        <h2 id="cmp-result" className="text-lg font-semibold text-text">Result</h2>
        <EmptyState title="Coming soon">Each cell will hold the reel's own words with a source number. No result is shown until the server can make one.</EmptyState>
      </section>

      {picking && <ReelPicker reels={reels} chosen={ids} max={MAX_REELS} onCancel={() => setPicking(false)} onDone={(x) => { setIds(x); setPicking(false); }} />}
      {editing !== null && <TextDialog title={editing === "new" ? "Add column" : "Rename column"} label="Column heading, such as When to sow" saveLabel={editing === "new" ? "Add column" : "Rename"}
        initial={editing === "new" ? "" : cols[editing]} onSave={saveCol} onCancel={() => setEditing(null)} />}
    </div>
  );
}
