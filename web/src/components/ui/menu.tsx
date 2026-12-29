/** A short list of actions behind one button (Radix Popover), and the removable chip
 *  an active filter is drawn with. A danger item is red. Does not own what the actions
 *  do. For choosing a filter value use `choice.tsx`. */
import { useState, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MenuItem { label: string; onSelect: () => void; danger?: boolean; disabled?: boolean; icon?: ReactNode }

export function Menu({ trigger, items }: { trigger: ReactNode; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={6} className="z-[60] min-w-48 rounded-xl border border-surface1 bg-mantle p-1.5 shadow-xl">
          {items.map((it) => (
            <button key={it.label} type="button" disabled={it.disabled} onClick={() => { it.onSelect(); setOpen(false); }}
              className={cn("flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-surface0 focus-visible:bg-surface0 disabled:cursor-not-allowed disabled:opacity-50",
                it.danger ? "text-red" : "text-text")}>
              {it.icon}{it.label}
            </button>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** An active filter or a tag with an X. The X is a named button. */
export function RemovableChip({ children, removeLabel, onRemove }: { children: string; removeLabel?: string; onRemove: () => void }) {
  return (
    <span className="inline-flex min-h-9 items-center gap-1 rounded-full border border-surface1 bg-surface0 pl-3 pr-1 text-sm text-text">
      {children}
      <button type="button" aria-label={removeLabel ?? `Remove ${children}`} onClick={onRemove}
        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-subtext hover:bg-surface1 hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
        <X size={14} aria-hidden />
      </button>
    </span>
  );
}
