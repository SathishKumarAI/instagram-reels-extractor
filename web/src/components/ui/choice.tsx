/** A filter button that opens a list of choices with search (Radix Popover + cmdk).
 *  For filters; a long native list inside a form stays `select.tsx`. An empty value
 *  means "no filter". Ported from the UI kit onto our `Button`. */
import { useState, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Command } from "cmdk";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "./button";

export interface Option { value: string; label: string; count?: number }

export const menuItem = "flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm text-text data-[selected=true]:bg-surface0 data-[disabled=true]:opacity-50";

export function Choice({ label, options, value, onChange, icon, wide, disabled }: {
  label: string; options: Option[]; value: string; onChange: (value: string) => void; icon?: ReactNode; wide?: boolean; disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const chosen = options.find((o) => o.value === value);
  const pick = (next: string) => { onChange(next); setOpen(false); };
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button type="button" variant={chosen ? "on" : "plain"} disabled={disabled} className={wide ? "w-full justify-between px-3.5" : "max-w-64 px-3.5"}>
          {icon}<span className="truncate">{chosen ? `${label}: ${chosen.label}` : label}</span><ChevronDown size={16} aria-hidden className="shrink-0" />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={6} className="z-[60] w-72 overflow-hidden rounded-xl border border-surface1 bg-mantle shadow-xl">
          <Command label={label}>
            {options.length > 7 && <Command.Input autoFocus placeholder={`Find ${label.toLowerCase()}`} className="h-11 w-full border-b border-surface0 bg-transparent px-4 text-sm text-text outline-none placeholder:text-muted" />}
            <Command.List className="max-h-72 overflow-y-auto p-1.5">
              <Command.Empty className="px-3 py-4 text-sm text-muted">No matches</Command.Empty>
              {value && <Command.Item value="__all" keywords={["all", "any"]} onSelect={() => pick("")} className={menuItem}>Show all</Command.Item>}
              {options.map((o) => (
                <Command.Item key={o.value} value={o.value} keywords={[o.label]} onSelect={() => pick(o.value)} className={menuItem}>
                  <Check size={16} aria-hidden className={o.value === value ? "" : "invisible"} />
                  <span className="flex-1 truncate">{o.label}</span>
                  {o.value === value && <span className="sr-only">chosen</span>}
                  {o.count !== undefined && <span className="text-muted">{o.count}</span>}
                </Command.Item>
              ))}
            </Command.List>
          </Command>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
