/** Choose reels (Research Compare and Build): a dialog with a title search and a
 *  checkbox per reel, capped at `max`. Owns the draft choice until Done; the caller
 *  owns the chosen ids. */
import { useMemo, useState } from "react";
import type { ReelSummary } from "@/lib/api";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/controls";

const SHOW = 50;

export function ReelPicker({ reels, chosen, max, onDone, onCancel }: {
  reels: ReelSummary[]; chosen: string[]; max: number; onDone: (ids: string[]) => void; onCancel: () => void;
}) {
  const [draft, setDraft] = useState(chosen);
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return reels.filter((r) => !s || `${r.title} ${r.genre} ${r.tags.join(" ")}`.toLowerCase().includes(s));
  }, [reels, q]);
  const full = draft.length >= max;
  const flip = (id: string, on: boolean) => setDraft((d) => (on ? [...d, id] : d.filter((x) => x !== id)));
  return (
    <Dialog labelledBy="pick-h" onClose={onCancel} className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-crust/60 p-4"
      panelClassName="my-16 w-full max-w-lg rounded-xl border border-surface0 bg-base p-5 shadow-xl">
      <h2 id="pick-h" className="text-lg font-semibold text-text">Choose reels</h2>
      <p className="mb-3 text-sm text-subtext">{draft.length} chosen, up to {max}.{full && " Remove one to choose another."}</p>
      <label className="sr-only" htmlFor="pick-q">Find a reel</label>
      <Input id="pick-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a reel by title, category or tag" />
      <ul className="mt-3 max-h-[50vh] overflow-y-auto">
        {list.slice(0, SHOW).map((r) => {
          const on = draft.includes(r.id);
          return <li key={r.id}><Checkbox label={r.title || "Untitled reel"} checked={on} disabled={!on && full} onChange={(v) => flip(r.id, v)} /></li>;
        })}
      </ul>
      {list.length > SHOW && <p className="mt-2 text-sm text-subtext">{list.length - SHOW} more. Type to narrow the list.</p>}
      {!list.length && <p className="mt-2 text-sm text-subtext">No reel matches.</p>}
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="plain" onClick={onCancel}>Cancel</Button>
        <Button variant="main" onClick={() => onDone(draft)}>Done</Button>
      </div>
    </Dialog>
  );
}
