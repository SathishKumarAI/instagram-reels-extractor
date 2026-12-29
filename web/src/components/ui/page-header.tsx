/** The top of a page: one line of context (subtitle) and the page's own controls
 *  (actions). Does not own the title: the shell header (`shell/Header.tsx`, from
 *  `nav.ts` titleFor) is the page's h1, so a page must not repeat it. */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ subtitle, actions, className }: {
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-5 flex flex-wrap items-center justify-between gap-4", className)}>
      {subtitle && <p className="min-w-0 max-w-3xl text-sm text-muted">{subtitle}</p>}
      {actions && <div className="flex min-w-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
