/** Which Board column a reel is in, and what a move to a column writes. Every reel is
 *  in exactly one column (COD-747: a read reel that was not starred or archived was in
 *  none). Shared by the Library Board and the classic Board page. */
import type { ReelSummary } from "@/lib/api";

export type Column = "unread" | "read" | "starred" | "archived";
export const COLUMNS: { key: Column; label: string }[] = [
  { key: "unread", label: "To read" },
  { key: "read", label: "Read" },
  { key: "starred", label: "Starred" },
  { key: "archived", label: "Archived" },
];

export function columnOf(r: Pick<ReelSummary, "archived" | "starred" | "read">): Column {
  if (r.archived) return "archived";
  if (r.starred) return "starred";
  return r.read ? "read" : "unread";
}

/** The flags that put a reel in `to`. Moving out of Starred or Archived clears that flag. */
export function flagsFor(to: Column): Partial<Pick<ReelSummary, "archived" | "starred" | "read">> {
  if (to === "archived") return { archived: true };
  if (to === "starred") return { starred: true, archived: false };
  if (to === "read") return { read: true, starred: false, archived: false };
  return { read: false, starred: false, archived: false };
}
