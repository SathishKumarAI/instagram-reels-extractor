/** Loads one reel's detail for the window, and the text of its neighbours early
 *  (never their video). A reply is kept only for the id it was asked for, so a slow
 *  reply for reel A can never show while reel B is open. Owns the small cache; does
 *  not own the list order or the flags (the Library does). */
import { useCallback, useEffect, useRef, useState } from "react";
import { api, type ReelDetail, type SearchHit } from "@/lib/api";

const cache = new Map<string, Promise<ReelDetail>>();
const load = (id: string) => {
  if (!cache.has(id)) cache.set(id, api.reel(id).catch((e) => { cache.delete(id); throw e; }));
  return cache.get(id)!;
};
/** After a write, forget the copy so the next open reads the server's. */
export const forgetReel = (id: string) => { cache.delete(id); };

export function useReelDetail(id: string, neighbours: (string | undefined)[]) {
  const [state, setState] = useState<{ id: string; reel?: ReelDetail; error?: string }>({ id });
  const [similar, setSimilar] = useState<{ id: string; hits: SearchHit[] }>({ id, hits: [] });
  const [attempt, setAttempt] = useState(0);
  const asked = useRef(id);

  useEffect(() => {
    asked.current = id;
    setState({ id });
    load(id).then((reel) => { if (asked.current === id) setState({ id, reel }); })
      .catch((e: Error) => { if (asked.current === id) setState({ id, error: e.message || "The server did not answer." }); });
    api.similar(id).then((hits) => { if (asked.current === id) setSimilar({ id, hits }); }).catch(() => {});
  }, [id, attempt]);

  // the text of the reels either side, so Previous and Next open at once
  const near = neighbours.join(",");
  useEffect(() => { for (const n of neighbours) if (n) load(n).catch(() => {}); }, [near]); // eslint-disable-line react-hooks/exhaustive-deps

  const retry = useCallback(() => { forgetReel(id); setAttempt((a) => a + 1); }, [id]);
  // only what belongs to the open id; anything else is a late reply and is dropped
  return {
    reel: state.id === id ? state.reel : undefined,
    error: state.id === id ? state.error : undefined,
    similar: similar.id === id ? similar.hits : [],
    retry,
  };
}
