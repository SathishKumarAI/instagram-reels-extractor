/** The navigation map: groups, labels and icons for every top-level route.
 *  Owns what the sidebar lists and the title the header shows. Does not own the
 *  routes themselves (`App.tsx`). Add a page: a `<Route>` in `App.tsx` and an entry here. */
import { Activity, BookOpen, Clapperboard, Compass, Home, KanbanSquare, Link2, MessagesSquare, Scale, ScrollText, Search, Table2, Tag, type LucideIcon } from "lucide-react";

export type NavItem = { to: string; label: string; icon: LucideIcon };

export const HOME: NavItem = { to: "/home", label: "Overview", icon: Home };

export const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Library",
    items: [
      { to: "/reels", label: "Reels", icon: Clapperboard },
      { to: "/reader", label: "Reader", icon: ScrollText },
      { to: "/tags", label: "Tags", icon: Tag },
      { to: "/table", label: "Table", icon: Table2 },
      { to: "/board", label: "Board", icon: KanbanSquare },
    ],
  },
  {
    title: "Research",
    items: [
      { to: "/search", label: "Search", icon: Search },
      { to: "/research", label: "Ask", icon: MessagesSquare },
      { to: "/knowledge", label: "Knowledge", icon: BookOpen },
    ],
  },
  {
    title: "Ingest",
    items: [
      { to: "/sources", label: "Sources", icon: Link2 },
      { to: "/sync", label: "Sync", icon: Activity },
      { to: "/discover", label: "Discover", icon: Compass },
    ],
  },
  { title: "Lab", items: [{ to: "/compare", label: "Compare", icon: Scale }] },
];

/** Group and label for a path ("Library", "Reels"); Home and unknown paths are "Overview". */
export function titleFor(pathname: string): { group?: string; label: string } {
  for (const g of NAV_GROUPS) {
    const item = g.items.find((i) => pathname === i.to || pathname.startsWith(i.to + "/"));
    if (item) return { group: g.title, label: item.label };
  }
  return { label: HOME.label };
}
