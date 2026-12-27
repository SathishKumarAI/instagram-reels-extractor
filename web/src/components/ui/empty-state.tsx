/** The line a list or panel shows instead of content: nothing there yet (empty),
 *  still fetching (loading) or a failure (error). Owns the colour and the live-region
 *  role; the caller owns the wording and any spacing (`className`). */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({ kind = "empty", className, children }: {
  kind?: "empty" | "loading" | "error";
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      role={kind === "error" ? "alert" : kind === "loading" ? "status" : undefined}
      className={cn("text-sm", kind === "error" ? "text-red" : "text-muted", className)}
    >
      {children}
    </p>
  );
}
