/** The Library's one copy of the reel list: fetched once for all four views, with
 *  optimistic flag writes that put the old value back when the save fails (the classic
 *  pages swallowed the error). Does not own filtering (`filters.ts`). */
import { useCallback, useEffect, useState } from "react";
import { api, type ReelSummary } from "@/lib/api";

export type Flags = Partial<Pick<ReelSummary, "starred" | "read" | "archived">>;

export function useReels() {
  const [reels, setReels] = useState<ReelSummary[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    api.reels().then((rs) => { setReels(rs); setState("ready"); }).catch(() => setState("error"));
  }, []);

  const patch = useCallback((ids: string[], p: Partial<ReelSummary>) => {
    const set = new Set(ids);
    setReels((rs) => rs.map((r) => (set.has(r.id) ? { ...r, ...p } : r)));
  }, []);

  /** Set flags on one reel; rejects (after undoing) if the server says no. */
  const setFlags = useCallback(async (id: string, flags: Flags, before: Flags) => {
    patch([id], flags);
    try { await api.annotate(id, flags as Record<string, boolean>); }
    catch (e) { patch([id], before); throw e; }
  }, [patch]);

  return { reels, state, patch, setFlags };
}
