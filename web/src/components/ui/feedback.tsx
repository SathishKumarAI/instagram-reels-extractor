/** Feedback parts from the UI kit: UndoBar (a done action with Undo, announced),
 *  Meter (how much of a limit is used; attention at 80%, error at 100%) and ChartBar
 *  (one labelled bar of a small chart, as Usage by model). Numbers come from the
 *  caller; these only draw them. */
import { cn } from "@/lib/utils";

export function UndoBar({ message, onUndo, onDismiss }: { message: string; onUndo: () => void; onDismiss?: () => void }) {
  return (
    <div role="status" className="flex items-center justify-between gap-4 rounded-xl border border-surface1 bg-mantle px-4 py-2 text-sm text-text">
      <span>{message}</span>
      <span className="flex gap-1">
        <button type="button" onClick={onUndo} className="min-h-10 rounded-lg px-3 font-semibold text-accent underline underline-offset-4 hover:bg-surface0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">Undo</button>
        {onDismiss && <button type="button" onClick={onDismiss} className="min-h-10 rounded-lg px-3 text-subtext hover:bg-surface0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">Dismiss</button>}
      </span>
    </div>
  );
}

export function Meter({ label, value, max, unit = "" }: { label: string; value: number; max: number; unit?: string }) {
  const share = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const tone = share >= 1 ? "bg-red" : share >= 0.8 ? "bg-yellow" : "bg-accent";
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm"><span className="text-text">{label}</span><span className="text-subtext">{value}{unit} of {max}{unit}</span></div>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="h-2 rounded-full bg-surface0">
        <div className={cn("h-2 rounded-full", tone)} style={{ width: `${share * 100}%` }} />
      </div>
    </div>
  );
}

export function ChartBar({ label, value, max, text }: { label: string; value: number; max: number; text: string }) {
  const share = max > 0 ? Math.min(1, value / max) : 0;
  return (
    <div className="grid grid-cols-[minmax(6rem,10rem)_1fr_auto] items-center gap-3 text-sm">
      <span className="truncate text-text">{label}</span>
      <span aria-hidden className="h-3 rounded bg-surface0"><span className="block h-3 rounded bg-accent" style={{ width: `${share * 100}%` }} /></span>
      <span className="text-subtext">{text}</span>
    </div>
  );
}
