/** The Library's state in the address, so a reload or a shared link keeps it: the 11
 *  filters (`filters.ts`), `view` (grid, table, board, reader), `reel` (the open reel),
 *  `in` (titles or text), `group`, `manage`. Typing in search replaces the history entry;
 *  every other change adds one, so Back closes the reel window or undoes a filter. */
import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { DEFAULTS, readFilters, writeFilters, type LibFilters } from "./filters";

export type View = "grid" | "table" | "board" | "reader";
export const VIEWS: View[] = ["grid", "table", "board", "reader"];

export function useLibraryFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => readFilters(params), [params]);
  const raw = params.get("view") as View | null;
  const view: View = raw && VIEWS.includes(raw) ? raw : "grid";

  /** Set filters, and in the same history entry other keys (`{ reel: null }` closes the window). */
  const set = useCallback((patch: Partial<LibFilters>, other: Record<string, string | null> = {}) =>
    setParams((p) => {
      const n = writeFilters(p, patch);
      for (const [k, v] of Object.entries(other)) if (v) n.set(k, v); else n.delete(k);
      return n;
    }, { replace: Object.keys(patch).length === 1 && "q" in patch }), [setParams]);

  const setParam = useCallback((key: string, value: string | null, replace = false) => setParams((p) => {
    const n = new URLSearchParams(p);
    if (value) n.set(key, value); else n.delete(key);
    return n;
  }, { replace }), [setParams]);

  /** Every filter back to its default; the sort, the view and the open reel stay. */
  const clear = useCallback(() => setParams((p) => writeFilters(p, { ...DEFAULTS, sort: readFilters(p).sort })), [setParams]);

  /** Replace all 11 filters at once, as a saved search does. */
  const replaceAll = useCallback((f: LibFilters) => setParams((p) => writeFilters(p, f)), [setParams]);

  return { params, filters, view, set, setParam, clear, replaceAll };
}
