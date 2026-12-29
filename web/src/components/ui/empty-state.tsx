/** What a list or panel shows instead of content: nothing there yet (empty), still
 *  fetching (loading) or a failure (error). Owns the colour and the live-region role;
 *  the caller owns the wording and any spacing (`className`).
 *  Without `title` it is one line, as the 11 pages use it. With `title` it is the UI
 *  kit's card: a title, the text (`children`), and `actions` (buttons for the next step). */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({ kind = "empty", className, title, actions, children }: {
  kind?: "empty" | "loading" | "error";
  className?: string;
  title?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const role = kind === "error" ? "alert" : kind === "loading" ? "status" : undefined;
  if (title) {
    return (
      <div role={role} className={cn("flex flex-col items-start gap-3 rounded-xl border border-surface0 bg-mantle p-5", className)}>
        <div>
          <p className={cn("font-semibold", kind === "error" ? "text-red" : "text-text")}>{title}</p>
          <div className="mt-1 text-sm text-subtext">{children}</div>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    );
  }
  return (
    <p role={role} className={cn("text-sm", kind === "error" ? "text-red" : "text-muted", className)}>
      {children}
    </p>
  );
}
