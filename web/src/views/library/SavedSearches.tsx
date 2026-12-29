/** Saved searches in the Library: one chip per saved search (applies all its fields),
 *  an X that deletes it after a confirm (COD-746: there was no delete control), and
 *  "Save search", which names the current filters. Calls `/api/views`; owns the list
 *  and its two dialogs, not the filters (`useLibraryFilters.ts`). */
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { api, type SavedView } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, TextDialog } from "@/components/ui/text-dialog";
import { filtersToView, viewToFilters, type LibFilters } from "./filters";

export function useSavedSearches() {
  const [views, setViews] = useState<SavedView[]>([]);
  useEffect(() => { api.views().then(setViews).catch(() => setViews([])); }, []);
  return { views, setViews };
}

export function SavedSearches({ filters, onApply }: { filters: LibFilters; onApply: (f: LibFilters) => void }) {
  const { views, setViews } = useSavedSearches();
  const [naming, setNaming] = useState(false);
  const [doomed, setDoomed] = useState<string | null>(null);

  const save = (raw: string) => {
    const name = raw.trim();
    setNaming(false);
    if (!name) return;
    api.saveView(name, filtersToView(filters)).then((v) => { setViews(v); toast(`Saved search "${name}"`); })
      .catch((e: Error) => toast(`Not saved: ${e.message}`));
  };
  const remove = (name: string) => {
    setDoomed(null);
    api.deleteView(name).then((v) => { setViews(v); toast(`Deleted saved search "${name}"`); })
      .catch((e: Error) => toast(`Not deleted: ${e.message}`));
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {views.map((v) => (
        <span key={v.name} className="inline-flex min-h-9 items-center rounded-full border border-surface1 bg-mantle text-sm">
          <button type="button" onClick={() => onApply(viewToFilters(v))} className="min-h-9 rounded-l-full pl-3 pr-1 font-semibold text-text hover:bg-surface0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">{v.name}</button>
          <button type="button" aria-label={`Delete saved search ${v.name}`} onClick={() => setDoomed(v.name)} className="inline-flex h-9 w-9 items-center justify-center rounded-r-full text-subtext hover:bg-surface0 hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"><X size={14} aria-hidden /></button>
        </span>
      ))}
      <Button variant="quiet" className="text-accent" onClick={() => setNaming(true)}>Save search</Button>
      {naming && <TextDialog title="Save search" label="Name for this search and its filters" saveLabel="Save search" onSave={save} onCancel={() => setNaming(false)} />}
      {doomed && <ConfirmDialog title="Delete saved search" confirmLabel={`Delete "${doomed}"`} onConfirm={() => remove(doomed)} onCancel={() => setDoomed(null)}>
        This removes the saved search "{doomed}". Your reels do not change. It cannot be undone.
      </ConfirmDialog>}
    </div>
  );
}
