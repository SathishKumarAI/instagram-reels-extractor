/** The right side of the reel window: My note, your tags (the dashed HandTags, kept
 *  apart from AI tags), AI tags and collections as filter links, Add to collection
 *  ("Coming soon"), and More like this with pictures. Ported from the UI kit. Does not
 *  own the note's saving (`useNote.ts`) or what a filter link does (the caller). */
import { toast } from "sonner";
import { api, type ReelDetail, type SearchHit } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { HandTags } from "@/components/HandTags";
import type { NoteState } from "./useNote";

const NOTE_TEXT: Record<NoteState, string> = { saved: "Saved", waiting: "Not saved yet", saving: "Saving", failed: "Not saved. Your text is still here." };
const chip = "inline-flex min-h-9 items-center rounded-lg border border-surface1 px-2.5 text-sm text-text";
const heading = "mb-2 text-sm font-semibold text-text";

export type FilterKind = "tag" | "collection" | "hand_tag";

interface Props {
  reel: ReelDetail; similar: SearchHit[];
  note: { text: string; state: NoteState; change: (text: string) => void; flush: () => void };
  onTags: (tags: string[]) => void; onOpen: (id: string) => void; onFilter?: (kind: FilterKind, value: string) => void;
}

export function ReelSidePanel({ reel, similar, note, onTags, onOpen, onFilter }: Props) {
  const links = (kind: FilterKind, values: string[]) => (
    <div className="flex flex-wrap gap-2">{values.map((v) => onFilter
      ? <button key={v} type="button" onClick={() => onFilter(kind, v)} className={`${chip} hover:bg-surface0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent`}>{v}</button>
      : <span key={v} className={chip}>{v}</span>)}</div>
  );
  return (
    <div className="space-y-6">
      <section>
        <label htmlFor="reel-note" className={`block ${heading}`}>My note</label>
        <textarea id="reel-note" value={note.text} onChange={(e) => note.change(e.target.value)} onBlur={note.flush} placeholder="What do you want to remember?"
          className="min-h-28 w-full resize-y rounded-lg border border-surface2 bg-base p-3 text-sm leading-relaxed text-text placeholder:text-subtext focus:outline focus:outline-2 focus:outline-accent" />
        <div className="mt-1 flex items-center justify-between gap-2">
          <span role="status" className="text-sm text-subtext">{NOTE_TEXT[note.state]}</span>
          {note.state === "failed" && <Button variant="plain" onClick={note.flush}>Save now</Button>}
        </div>
      </section>
      <section>
        <h3 className={heading}>Your tags</h3>
        <HandTags key={reel.id} id={reel.id} initial={reel.annotation?.tags ?? reel.hand_tags ?? []} onChange={onTags}
          onPick={onFilter ? (t) => onFilter("hand_tag", t) : undefined} />
      </section>
      {reel.tags.length > 0 && <section><h3 className={heading}>Tags from AI</h3>{links("tag", reel.tags)}</section>}
      <section>
        <h3 className={heading}>Collections</h3>
        {reel.collections.length > 0 && links("collection", reel.collections)}
        <Button variant="quiet" className="mt-2 px-2" onClick={() => toast("Add to collection is coming soon: the app has no collections of its own yet.")}>
          Add to collection <span className="font-normal text-subtext">(coming soon)</span>
        </Button>
      </section>
      {similar.length > 0 && <section><h3 className={heading}>More like this</h3>
        <ul className="space-y-1">{similar.map((s) => <li key={s.reel_id}><button type="button" onClick={() => onOpen(s.reel_id)} className="flex min-h-12 w-full items-center gap-3 rounded-lg p-1 text-left text-sm font-medium text-text hover:bg-surface0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
          <img src={api.media(s.reel_id, "thumbnail")} alt="" loading="lazy" onError={(e) => { (e.target as HTMLImageElement).style.visibility = "hidden"; }} className="h-10 w-14 shrink-0 rounded-md bg-surface0 object-cover" />
          <span className="line-clamp-2">{s.title || s.reel_id}</span></button></li>)}</ul></section>}
    </div>
  );
}
