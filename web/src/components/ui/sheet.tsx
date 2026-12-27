/** SidePanel (slides in from the right) and BottomSheet (rises from the bottom, the
 *  phone's filter panel). Both are `dialog.tsx` underneath, so they get its focus
 *  trap, Escape, backdrop click and focus return. Owns only the look and the header. */
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Dialog } from "./dialog";
import { IconButton } from "./button";

function Head({ id, title, onClose }: { id: string; title: string; onClose: () => void }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 id={id} className="text-lg font-semibold text-text">{title}</h2>
      <IconButton label="Close" onClick={onClose}><X size={18} aria-hidden /></IconButton>
    </div>
  );
}

export function SidePanel({ id, title, onClose, children }: { id: string; title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Dialog labelledBy={id} onClose={onClose} className="fixed inset-0 z-50 flex justify-end bg-crust/60"
      panelClassName="h-full w-full max-w-md overflow-y-auto border-l border-surface1 bg-mantle p-5 shadow-xl">
      <Head id={id} title={title} onClose={onClose} />
      {children}
    </Dialog>
  );
}

export function BottomSheet({ id, title, onClose, children }: { id: string; title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Dialog labelledBy={id} onClose={onClose} className="fixed inset-0 z-50 flex items-end bg-crust/60"
      panelClassName="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl border-t border-surface1 bg-mantle p-5 shadow-xl">
      <Head id={id} title={title} onClose={onClose} />
      {children}
    </Dialog>
  );
}
