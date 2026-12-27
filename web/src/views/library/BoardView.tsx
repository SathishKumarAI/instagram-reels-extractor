/** Library > Board (the kit's StatusBoard, ported onto our tokens): by status by
 *  default (To read, Read, Starred, Archived; each reel in exactly one column,
 *  `board.ts`), by category as the second choice (Q5; moving between categories waits
 *  for G5, so that board has no moves). A card moves by its drag handle (mouse or
 *  keyboard, dnd-kit) or its "Move to" list. 50 cards per column, then a link to the
 *  rest. Does not own the writes (`onMove`) or the open reel. */
import { useState, type ReactNode } from "react";
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { GripVertical } from "lucide-react";
import { api, type ReelSummary } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { byCategory } from "./GridView";
import { COLUMNS, columnOf, type Column } from "./board";

const LIMIT = 50;
const RING = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

interface Props {
  reels: ReelSummary[]; by: "status" | "category"; hideThumbs: boolean;
  onMove: (id: string, to: Column) => void; onOpen: (id: string) => void;
  onMore: (key: string) => void;
}

export function BoardView({ reels, by, hideThumbs, onMove, onOpen, onMore }: Props) {
  const [active, setActive] = useState<ReelSummary | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));
  const lanes: { key: string; label: string; items: ReelSummary[] }[] = by === "status"
    ? COLUMNS.map((c) => ({ key: c.key, label: c.label, items: reels.filter((r) => columnOf(r) === c.key) }))
    : byCategory(reels).map(([cat, items]) => ({ key: cat, label: cat, items }));
  const end = (e: DragEndEvent) => {
    setActive(null);
    const to = e.over?.id as Column | undefined;
    const r = reels.find((x) => x.id === e.active.id);
    if (r && to && to !== columnOf(r)) onMove(r.id, to);
  };
  return (
    <DndContext sensors={sensors} onDragStart={(e) => setActive(reels.find((r) => r.id === e.active.id) ?? null)} onDragEnd={end} onDragCancel={() => setActive(null)}>
      {by === "category" && <p className="mb-3 text-sm text-subtext">Moving a reel to another category is coming soon: the server cannot change a category yet.</p>}
      <div className={cn("grid gap-4", by === "status" ? "md:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-2 xl:grid-cols-4")}>
        {lanes.map((l) => (
          <Lane key={l.key} id={l.key} label={l.label} count={l.items.length} droppable={by === "status"}>
            {l.items.slice(0, LIMIT).map((r) => <Card key={r.id} reel={r} movable={by === "status"} hideThumbs={hideThumbs} onOpen={onOpen} onMove={(to) => onMove(r.id, to)} />)}
            {l.items.length === 0 && <p className="px-1 py-6 text-sm text-subtext">Nothing here yet.</p>}
            {l.items.length > LIMIT && <Button variant="quiet" className="w-full" onClick={() => onMore(l.key)}>{(l.items.length - LIMIT).toLocaleString()} more in the grid</Button>}
          </Lane>
        ))}
      </div>
      <DragOverlay>{active && <div className="rounded-xl border border-accent bg-base p-3 text-sm font-semibold text-text shadow-2xl">{active.title || active.id}</div>}</DragOverlay>
    </DndContext>
  );
}

function Lane({ id, label, count, droppable, children }: { id: string; label: string; count: number; droppable: boolean; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id, disabled: !droppable });
  return (
    <section ref={setNodeRef} aria-label={label} className={cn("space-y-3 rounded-2xl border border-transparent bg-mantle p-3", isOver && "border-accent")}>
      <h2 className="flex justify-between px-1 text-sm font-semibold capitalize text-text">{label}<span className="font-normal text-subtext">{count.toLocaleString()}</span></h2>
      {children}
    </section>
  );
}

function Card({ reel, movable, hideThumbs, onOpen, onMove }: { reel: ReelSummary; movable: boolean; hideThumbs: boolean; onOpen: (id: string) => void; onMove: (to: Column) => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: reel.id, disabled: !movable });
  const title = reel.title || reel.id;
  const [broken, setBroken] = useState(false);
  return (
    <article className={cn("overflow-hidden rounded-xl border border-surface0 bg-base", isDragging && "opacity-40")}>
      {!hideThumbs && reel.thumbnail_path && !broken && <img src={api.media(reel.id, "thumbnail")} alt="" loading="lazy" onError={() => setBroken(true)} className="h-24 w-full object-cover" />}
      <div className="space-y-2 p-3">
        <button type="button" onClick={() => onOpen(reel.id)} className={cn("line-clamp-2 text-left text-sm font-semibold text-text hover:underline", RING)}>{title}</button>
        <p className="truncate text-sm text-subtext">{[reel.author && `@${reel.author}`, reel.genre].filter(Boolean).join(", ")}</p>
        {movable && (
          <div className="flex items-center justify-between gap-2">
            <select aria-label={`Move ${title} to`} value={columnOf(reel)} onChange={(e) => onMove(e.target.value as Column)}
              className={cn("h-11 min-w-0 flex-1 rounded-lg border border-surface2 bg-base px-2 text-sm text-text", RING)}>
              {COLUMNS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
            <button type="button" ref={setNodeRef} {...listeners} {...attributes} aria-label={`Drag ${title}`} className={cn("grid h-11 w-11 cursor-grab touch-none place-items-center rounded-lg text-subtext hover:bg-surface0", RING)}><GripVertical size={18} aria-hidden /></button>
          </div>
        )}
      </div>
    </article>
  );
}
