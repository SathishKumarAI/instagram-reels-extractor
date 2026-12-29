/** Every button. `default`, `ghost`, `outline` are the looks the pages use today.
 *  The UI kit's looks (UI_CHANGES.md section 3) are `main` (the one filled action in
 *  a group), `plain` (outlined), `quiet` (text only), `on` (a chosen filter or
 *  toggle) and `danger` (red outline); they are 44 px high and draw the accent focus
 *  ring. `IconButton` is an icon-only kit button whose name is also its tooltip. */
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Tip } from "./tooltip";

const KIT = "min-h-11 border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-not-allowed motion-reduce:transition-none motion-reduce:active:translate-y-0";

const button = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-accent text-crust hover:bg-accent/90",
        ghost: "hover:bg-surface0 text-subtext hover:text-text",
        outline: "border border-surface1 hover:bg-surface0 text-text",
        main: `${KIT} border-accent bg-accent font-semibold text-crust hover:bg-accent/90 active:bg-accent`,
        plain: `${KIT} border-surface1 bg-mantle font-semibold text-text hover:bg-surface0 active:bg-surface0`,
        quiet: `${KIT} border-transparent font-semibold text-text hover:bg-surface0 active:bg-surface0`,
        on: `${KIT} border-accent bg-surface0 font-semibold text-text`,
        danger: `${KIT} border-red font-semibold text-red hover:bg-red/10 active:bg-red/10`,
      },
      size: { default: "h-9 px-4", sm: "h-8 px-3", icon: "h-9 w-9", kitIcon: "h-11 w-11" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof button>;

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => (
  <button ref={ref} className={cn(button({ variant, size }), className)} {...props} />
));
Button.displayName = "Button";

/** Icon-only button. `label` is read aloud and shown on hover and focus, with its shortcut. */
// a plain function, not forwardRef: an unused IconButton must tree-shake out with Radix
export function IconButton({ label, shortcut, variant = "quiet", type = "button", ...props }: Omit<ButtonProps, "size"> & { label: string; shortcut?: string }) {
  return (
    <Tip label={label} shortcut={shortcut}>
      <Button type={type} variant={variant} size="kitIcon" aria-label={label} {...props} />
    </Tip>
  );
}
