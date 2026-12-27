/** Small form controls from the UI kit: Switch (on or off now), Checkbox, RadioCard
 *  (one of a few big choices, as in Settings > Appearance) and ViewSwitch (one of a
 *  few views, as Grid / Table / Board). Each is a native control or a named button,
 *  44 px to touch. Does not own forms or layout: the caller does. */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const RING = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function Switch({ label, checked, onChange, disabled }: { label: string; checked: boolean; onChange: (on: boolean) => void; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)}
      className={cn("inline-flex min-h-11 items-center gap-3 rounded-lg text-sm text-text disabled:cursor-not-allowed disabled:opacity-50", RING)}>
      <span aria-hidden className={cn("relative h-6 w-11 shrink-0 rounded-full border transition-colors motion-reduce:transition-none", checked ? "border-accent bg-accent" : "border-surface2 bg-surface0")}>
        <span className={cn("absolute top-0.5 h-[18px] w-[18px] rounded-full transition-[left] motion-reduce:transition-none", checked ? "left-[22px] bg-crust" : "left-0.5 bg-subtext")} />
      </span>
      {label}
    </button>
  );
}

export function Checkbox({ label, checked, onChange, disabled, error }: { label: ReactNode; checked: boolean; onChange: (on: boolean) => void; disabled?: boolean; error?: string }) {
  return (
    <label aria-disabled={disabled || undefined} className={cn("inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm text-text", disabled && "cursor-not-allowed opacity-50")}>
      <input type="checkbox" checked={checked} disabled={disabled} aria-invalid={error ? true : undefined}
        onChange={(e) => onChange(e.target.checked)}
        className={cn("h-5 w-5 shrink-0 rounded accent-[rgb(var(--ctp-ink-mauve))]", error && "outline outline-2 outline-red", RING)} />
      <span>{label}{error && <span className="block text-red">{error}</span>}</span>
    </label>
  );
}

export function RadioCard({ name, value, checked, onChange, title, text, disabled }: {
  name: string; value: string; checked: boolean; onChange: (value: string) => void; title: string; text?: string; disabled?: boolean;
}) {
  return (
    <label aria-disabled={disabled || undefined} className={cn("flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent",
      checked ? "border-accent bg-surface0" : "border-surface1 bg-mantle hover:bg-surface0", disabled && "cursor-not-allowed opacity-50")}>
      <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={() => onChange(value)}
        className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--ctp-ink-mauve))] focus:outline-none" />
      <span><span className="block font-semibold text-text">{title}</span>{text && <span className="mt-0.5 block text-subtext">{text}</span>}</span>
    </label>
  );
}

export function ViewSwitch<T extends string>({ label, views, value, onChange }: { label: string; views: { value: T; label: string; icon?: ReactNode }[]; value: T; onChange: (v: T) => void }) {
  return (
    // flex-wrap: five choices (one reel's texts) are 385 px, wider than a 375 px screen's card
    <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap rounded-lg border border-surface1 bg-mantle p-0.5">
      {views.map((v) => (
        <button key={v.value} type="button" aria-pressed={v.value === value} onClick={() => onChange(v.value)}
          className={cn("inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold", RING,
            v.value === value ? "bg-surface0 text-text" : "text-subtext hover:text-text")}>
          {v.icon}{v.label}
        </button>
      ))}
    </div>
  );
}
