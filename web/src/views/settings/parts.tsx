/** The pieces every Settings tab is made of: Section (a card with a heading), Row (a
 *  setting: its name and text on the left, its control on the right) and Soon (what a
 *  control without a backend shows instead: "Coming soon" and why, kit rule 3; each
 *  reason has a row in docs/ui-kit/UI_BACKEND_GAPS.md). Owns no setting. */
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { soon } from "@/lib/soon";
import { cn } from "@/lib/utils";

export function Section({ title, text, actions, children, className }: {
  title: string; text?: ReactNode; actions?: ReactNode; children?: ReactNode; className?: string;
}) {
  const id = `set-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={id} className={cn("rounded-xl border border-surface0 bg-mantle p-5", className)}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id} className="text-lg font-semibold text-text">{title}</h2>
          {text && <div className="mt-1 text-sm text-subtext">{text}</div>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

export function Row({ title, text, children }: { title: string; text?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface0 py-3 first:border-t-0">
      <div className="min-w-0 max-w-xl">
        <p className="font-semibold text-text">{title}</p>
        {text && <div className="text-sm text-subtext">{text}</div>}
      </div>
      {children}
    </div>
  );
}

/** The "Coming soon" mark, in place of a switch or field that has no backend. It is
 *  never drawn as on or off: a privacy setting the server does not enforce must not
 *  look like it is set (owner rule, U4). */
export function Soon({ why }: { why: string }) {
  return <p className="max-w-2xl text-sm text-subtext"><span className="font-semibold text-text">Coming soon.</span> {why}</p>;
}

/** A button whose action has no backend: pressing it says so, and why. */
export function SoonButton({ label, why, variant = "plain" }: { label: string; why: string; variant?: "plain" | "main" | "danger" }) {
  return <Button variant={variant} onClick={soon(label, why)}>{label} <span className="font-normal">(soon)</span></Button>;
}
