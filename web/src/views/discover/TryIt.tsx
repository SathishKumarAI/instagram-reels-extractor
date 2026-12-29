/** Discover > Try it list (after-try-it.png): To try and Done. Tasks need a store on the
 *  server (`/api/tasks`, G21), which does not exist, so the list is empty and Add from
 *  a reel says "Coming soon"; no task is ever invented. */
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { soon } from "@/lib/soon";

const CARD = "space-y-3 rounded-xl border border-surface0 bg-mantle p-5";

export default function TryIt() {
  return (
    <div className="space-y-6">
      <section aria-labelledby="try-h" className={CARD}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h2 id="try-h" className="text-lg font-semibold text-text">To try</h2><p className="text-sm text-subtext">You choose what goes here. Nothing is added by itself.</p></div>
          <Button variant="main" onClick={soon("Add from a reel", "the app has no task store yet (G21).")}><Plus size={16} aria-hidden />Add from a reel</Button>
        </div>
        <EmptyState title="Coming soon">Tasks from your reels, with a date and how it went, need a store on the server. Until then, a note in the reel window keeps the idea.</EmptyState>
      </section>
      <section aria-labelledby="done-h" className={CARD}>
        <h2 id="done-h" className="text-lg font-semibold text-text">Done</h2>
        <p className="text-sm text-subtext">Finished tasks and their results will be listed here.</p>
      </section>
    </div>
  );
}
