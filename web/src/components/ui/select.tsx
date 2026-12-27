/** The one native select style. Callers pass layout only (width, flex); padding,
 *  border, colour and type size stay here so every select on every page matches. */
import * as React from "react";
import { cn } from "@/lib/utils";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "max-w-full rounded-md border border-surface0 bg-base px-2 py-1.5 font-sans text-sm text-text disabled:opacity-60",
      className,
    )}
    {...props}
  />
));
Select.displayName = "Select";
