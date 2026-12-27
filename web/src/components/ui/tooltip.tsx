/** A short hint for one control (Radix Tooltip). Never put information here that is
 *  not available elsewhere: a touch screen does not show it. Ported from the UI kit. */
import * as React from "react";
import * as T from "@radix-ui/react-tooltip";
import { Kbd } from "./kbd";

export function Tip({ label, shortcut, children }: { label: string; shortcut?: string; children: React.ReactElement }) {
  return (
    <T.Provider delayDuration={300}>
      <T.Root>
        <T.Trigger asChild>{children}</T.Trigger>
        <T.Portal>
          <T.Content sideOffset={6} className="z-[70] flex items-center gap-2 rounded-lg border border-surface1 bg-mantle px-3 py-2 text-sm text-text shadow-lg">
            {label}{shortcut && <Kbd>{shortcut}</Kbd>}
          </T.Content>
        </T.Portal>
      </T.Root>
    </T.Provider>
  );
}
