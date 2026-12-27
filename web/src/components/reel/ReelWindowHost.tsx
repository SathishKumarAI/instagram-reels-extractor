/** The reel window opened outside the Library (Research sources, Discover cards): it
 *  loads the reel list itself for the live flags and hand tags, the way the Library
 *  does (`views/library/useReels.ts`). Owns nothing else: the caller passes the order
 *  Previous and Next walk, and the cited passage of the first reel. */
import { useState } from "react";
import { ReelWindow, type Flag } from "./ReelWindow";
import { useReels } from "@/views/library/useReels";

export function ReelWindowHost({ id, order, passage, onClose }: { id: string; order: string[]; passage?: string; onClose: () => void }) {
  const [open, setOpen] = useState(id);
  const { reels, patch, setFlags } = useReels();
  const summary = reels.find((r) => r.id === open);
  const flag = (rid: string, f: Flag, value: boolean) => setFlags(rid, { [f]: value }, { [f]: !value });
  // HandTags saves the tags itself; this keeps the list's copy in step
  return <ReelWindow id={open} order={order.includes(open) ? order : [open]} summary={summary} onOpen={setOpen} onClose={onClose}
    onFlag={flag} onTags={(rid, hand) => patch([rid], { hand_tags: hand })} passage={open === id ? passage : undefined} />;
}
