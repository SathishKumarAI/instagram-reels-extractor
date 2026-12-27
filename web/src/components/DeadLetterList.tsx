/** The dead-letter: reels a sync could not ingest, why, and Retry / Dismiss for each.
 *  Owns the list and its two actions. The API is `/api/dead-letter` in
 *  `api/routes/sync.py`; the stored shape is `src/reels_scrap/deadletter.py`. */
import { useEffect, useState } from "react";
import { api, type DeadReel } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RotateCcw, Skull, X } from "lucide-react";

export function DeadLetterList({ live }: { live: boolean }) {
  const [rows, setRows] = useState<DeadReel[]>([]);
  const [busy, setBusy] = useState(""); // "<source>/<id>" of the row being acted on
  const [msg, setMsg] = useState("");

  const load = () => api.deadLetter().then(setRows).catch(() => setRows([]));
  // reload when a sync finishes: it is what adds rows
  useEffect(() => { if (!live) load(); }, [live]);

  const act = async (r: DeadReel, kind: "retry" | "dismiss") => {
    setBusy(`${r.source}/${r.id}`); setMsg("");
    try {
      if (kind === "retry") {
        const res = await api.retryDead(r.source, r.id);
        setMsg(res.ok ? `${r.id} downloaded` : `${r.id} failed again: ${res.reason}`);
      } else {
        await api.dismissDead(r.source, r.id);
        setMsg(`${r.id} dismissed; later syncs skip it`);
      }
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "failed");
    } finally { setBusy(""); }
  };

  return (
    <Card className="mt-4">
      <CardContent className="pt-5">
        <div className="mb-1 flex items-center gap-2 text-sm font-medium text-text">
          <Skull size={16} /> Dead-letter ({rows.length})
        </div>
        <p className="mb-3 text-xs text-muted">
          Reels a sync tried and could not download. Retry makes one Instagram request now.
          Dismiss stops later syncs from trying it.
        </p>
        {msg && <p className="mb-2 text-xs text-subtext">{msg}</p>}
        {rows.length === 0 ? (
          <p className="text-xs text-muted">Nothing failed.</p>
        ) : (
          <div className="relative overflow-x-auto">
            {/* relative: the sr-only header is absolute and would escape this box and widen main */}
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-muted">
                <tr>
                  <th className="py-1 pr-3 font-medium">Reel</th>
                  <th className="py-1 pr-3 font-medium">Source</th>
                  <th className="py-1 pr-3 font-medium">Reason</th>
                  <th className="py-1 pr-3 font-medium">Failed</th>
                  <th className="py-1 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const key = `${r.source}/${r.id}`;
                  // rows from before 2027-01 kept no URL; the id is still a reel shortcode
                  const href = r.url || `https://www.instagram.com/reel/${r.id}/`;
                  return (
                    <tr key={key} className="border-t border-surface0 align-top">
                      <td className="py-1.5 pr-3">
                        <a href={href} target="_blank" rel="noreferrer" className="text-blue hover:underline">{r.id}</a>
                      </td>
                      <td className="py-1.5 pr-3 text-subtext">{r.source}</td>
                      <td className="max-w-[16rem] truncate py-1.5 pr-3 text-xs text-peach sm:max-w-md" title={r.reason}>
                        {r.reason.split("\n")[0]}
                      </td>
                      <td className="py-1.5 pr-3 text-xs text-muted">{r.at || "before 2027-01"}</td>
                      <td className="whitespace-nowrap py-1.5">
                        <Button size="sm" variant="ghost" disabled={live || !!busy}
                          onClick={() => act(r, "retry")} aria-label={`Retry ${r.id} from ${r.source}`}>
                          <RotateCcw size={13} /> {busy === key ? "Retrying…" : "Retry"}
                        </Button>
                        <Button size="sm" variant="ghost" disabled={live || !!busy}
                          onClick={() => act(r, "dismiss")} aria-label={`Dismiss ${r.id} from ${r.source}`}>
                          <X size={13} /> Dismiss
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
