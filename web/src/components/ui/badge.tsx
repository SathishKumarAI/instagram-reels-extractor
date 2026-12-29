import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badge = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-medium",
  {
    variants: {
      variant: {
        default: "bg-surface0 text-subtext",
        genre: "bg-mauve/15 text-accent",
        tag: "bg-blue/15 text-blue",
        score: "bg-green/15 text-green",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ variant }), className)} {...props} />;
}
