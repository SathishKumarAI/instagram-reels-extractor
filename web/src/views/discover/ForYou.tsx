/** Discover > For you (after-discover.png): Surprise me (never one of the last 20 it
 *  showed, `home/surprise.ts`), Hide thumbnails, the groups of `groups.ts` with their
 *  reasons and Not interested (Undo; kept on this device), and Needs a note. Reels open
 *  in the reel window. Owns the hidden list; the groups are worked out from `/api/reels`. */
import { useMemo, useState } from "react";
import { Eye, EyeOff, Shuffle } from "lucide-react";
import { toast } from "sonner";
import { api, type ReelSummary } from "@/lib/api";
import { HIDE_THUMBS, useDeviceSetting } from "@/lib/device";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ReelWindowHost } from "@/components/reel/ReelWindowHost";
import { useReels } from "@/views/library/useReels";
import { pickSurprise } from "@/views/home/surprise";
import { forgotten, likeLately, readHidden, writeHidden, type Pick } from "./groups";

const NOTE_LOOK = 10; // Write a note reads at most this many newest reels to find one without a note

function Card({ pick, hide, onOpen, onHide }: { pick: Pick; hide: boolean; onOpen: () => void; onHide: () => void }) {
  const [broken, setBroken] = useState(false);
  const r = pick.reel;
  return (
    <li className="flex flex-col overflow-hidden rounded-xl border border-surface0 bg-mantle">
      {hide || broken || !r.thumbnail_path ? <div aria-hidden className="aspect-[5/3] bg-surface0" />
        : <img src={api.media(r.id, "thumbnail")} alt="" loading="lazy" onError={() => setBroken(true)} className="aspect-[5/3] w-full bg-surface0 object-cover" />}
      <div className="flex flex-1 flex-col gap-1 p-4">
        <button type="button" onClick={onOpen} className="text-left font-semibold text-text underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent [overflow-wrap:anywhere]">{r.title || "Untitled reel"}</button>
        <p className="text-sm text-subtext">{pick.why}</p>
        <button type="button" onClick={onHide} className="mt-auto min-h-11 self-start text-sm font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
          Not interested<span className="sr-only"> in {r.title || "this reel"}</span></button>
      </div>
    </li>
  );
}

export default function ForYou() {
  const { reels, state } = useReels();
  const [hide, setHide] = useDeviceSetting(HIDE_THUMBS, "show", ["show", "hide"] as const);
  const [hidden, setHidden] = useState(readHidden);
  const [open, setOpen] = useState<{ id: string; order: string[] } | null>(null);
  const [finding, setFinding] = useState(false);

  const groups = useMemo(() => {
    const live = reels.filter((r) => !hidden.includes(r.id));
    const old = forgotten(live);
    return [
      { title: "Forgotten", picks: old },
      { title: "Like what you saved lately", picks: likeLately(live, new Set(old.map((p) => p.reel.id))) },
    ].filter((g) => g.picks.length); // an empty group is hidden
  }, [reels, hidden]);

  const setHiddenSaved = (ids: string[]) => { setHidden(ids); writeHidden(ids); };
  const notInterested = (r: ReelSummary) => {
    const before = hidden;
    setHiddenSaved([...hidden, r.id]);
    toast(`Hidden here: ${r.title || "Untitled reel"}`, { action: { label: "Undo", onClick: () => setHiddenSaved(before) } });
  };
  const surprise = () => { const id = pickSurprise(reels.map((r) => r.id)); if (id) setOpen({ id, order: [id] }); };
  const writeNote = async () => {
    setFinding(true);
    const newest = [...reels].filter((r) => r.timestamp).sort((a, b) => Date.parse(b.timestamp!) - Date.parse(a.timestamp!)).slice(0, NOTE_LOOK);
    try {
      for (const r of newest) {
        const d = await api.reel(r.id);
        if (!d.annotation?.note?.trim()) { setOpen({ id: r.id, order: [r.id] }); return; }
      }
      toast(`Your ${newest.length} newest reels all have a note.`);
    } catch { toast("Could not read your reels. Try again."); }
    finally { setFinding(false); }
  };

  if (state === "loading") return <div role="status" aria-label="Loading reels" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-56" />)}</div>;
  if (state === "error") return <EmptyState kind="error" title="Reels could not be loaded" actions={<Button variant="main" onClick={() => location.reload()}>Try again</Button>}>Your library is safe. The app could not reach its server.</EmptyState>;
  if (!reels.length) return <EmptyState title="Save your first reel">Discover suggests reels from your library. Add one from Home or the Library.</EmptyState>;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="plain" aria-pressed={hide === "hide"} onClick={() => setHide(hide === "hide" ? "show" : "hide")}>
          {hide === "hide" ? <Eye size={16} aria-hidden /> : <EyeOff size={16} aria-hidden />}{hide === "hide" ? "Show thumbnails" : "Hide thumbnails"}
        </Button>
        <Button variant="main" onClick={surprise}><Shuffle size={16} aria-hidden />Surprise me</Button>
      </div>
      {groups.map((g) => (
        <section key={g.title} aria-labelledby={`g-${g.title}`} className="space-y-3">
          <h2 id={`g-${g.title}`} className="text-xl font-semibold text-text">{g.title}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {g.picks.map((p) => <Card key={p.reel.id} pick={p} hide={hide === "hide"} onHide={() => notInterested(p.reel)}
              onOpen={() => setOpen({ id: p.reel.id, order: g.picks.map((x) => x.reel.id) })} />)}
          </ul>
        </section>
      ))}
      {!groups.length && <EmptyState title="Nothing to suggest right now">Every reel is read, archived or hidden here. Surprise me still picks one.</EmptyState>}
      {hidden.length > 0 && <p className="text-sm text-subtext">{hidden.length} hidden on this device. <button type="button" onClick={() => setHiddenSaved([])} className="min-h-11 font-semibold text-accent underline underline-offset-4">Show them again</button></p>}
      <section aria-labelledby="g-note" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-surface0 bg-mantle p-5">
        <div><h2 id="g-note" className="text-lg font-semibold text-text">Needs a note</h2><p className="text-sm text-subtext">A line in your own words makes a reel easy to find again.</p></div>
        <Button variant="plain" disabled={finding} onClick={writeNote}>{finding ? "Looking" : "Write a note"}</Button>
      </section>
      {open && <ReelWindowHost {...open} onClose={() => setOpen(null)} />}
    </div>
  );
}
