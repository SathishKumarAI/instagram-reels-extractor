/** The navigation map: the UI kit's 5 menu items, the classic pages (every old page,
 *  kept at its old address for good: owner decision 2026-12-28, "old pages + new
 *  design"), the links between a classic page and its new place, and the header
 *  title. Does not own the routes (`App.tsx`). Add a page: a `<Route>` in `App.tsx`
 *  and an entry here; a new place for a classic page goes in its `next`. */
import { Activity, BookOpen, Clapperboard, Compass, Home, KanbanSquare, LayoutGrid, Link2, MessagesSquare, Scale, ScrollText, Search, SlidersHorizontal, Table2, Tag, type LucideIcon } from "lucide-react";

/** `base`: the path prefix a menu item owns when its `to` is one page inside it
 *  ("/research/ask" opens Research, every "/research/..." marks it). */
export type NavItem = { to: string; label: string; icon: LucideIcon; base?: string };

/** The menu: sidebar from 768 px, bottom bar below it. */
export const NAV: NavItem[] = [
  { to: "/", label: "Home", icon: Home },
  { to: "/library", label: "Library", icon: LayoutGrid },
  { to: "/research/ask", label: "Research", icon: MessagesSquare, base: "/research" },
  { to: "/discover/for-you", label: "Discover", icon: Compass, base: "/discover" },
  { to: "/settings", label: "Settings", icon: SlidersHorizontal },
];

/** Every old page, at its old address. `next` is its place in the new design, when
 *  one exists; the header then shows "Try the new ..." on the classic page. */
export const CLASSIC: (NavItem & { next?: { to: string; label: string } })[] = [
  { to: "/home", label: "Overview", icon: Home, next: { to: "/", label: "Home" } },
  { to: "/reels", label: "Reels", icon: Clapperboard, next: { to: "/library", label: "Library" } },
  { to: "/reader", label: "Reader", icon: ScrollText, next: { to: "/library?view=reader", label: "Library Reader" } },
  { to: "/tags", label: "Tags", icon: Tag, next: { to: "/library?manage=tags", label: "Manage tags" } },
  { to: "/table", label: "Table", icon: Table2, next: { to: "/library?view=table", label: "Library Table" } },
  { to: "/board", label: "Board", icon: KanbanSquare, next: { to: "/library?view=board", label: "Library Board" } },
  { to: "/search", label: "Search", icon: Search, next: { to: "/library?in=text", label: "Library search" } },
  { to: "/research", label: "Ask", icon: MessagesSquare, next: { to: "/research/ask", label: "Research Ask" } },
  { to: "/knowledge", label: "Knowledge", icon: BookOpen, next: { to: "/research/knowledge", label: "Research Knowledge" } },
  // both open Settings > Import; its header link goes back to Sources, its Sync details link to Sync
  { to: "/sources", label: "Sources", icon: Link2, next: { to: "/settings/import", label: "Import settings" } },
  { to: "/sync", label: "Sync", icon: Activity, next: { to: "/settings/import", label: "Import settings" } },
  { to: "/discover", label: "Discover", icon: Compass, next: { to: "/discover/for-you", label: "Discover" } },
  { to: "/compare", label: "Compare", icon: Scale, next: { to: "/settings/ai", label: "AI settings" } },
];

/** The menu item a path belongs to: "/" only for Home, else its prefix. "/research"
 *  alone is the classic Ask page, not the Research menu item (same for "/discover"). */
export function activeFor(pathname: string): NavItem | undefined {
  if (pathname === "/") return NAV[0];
  return NAV.slice(1).find((i) => pathname === i.to || pathname.startsWith((i.base ?? i.to) + "/"));
}

/** The classic page at this exact path, if it is one. */
export const classicAt = (pathname: string) => CLASSIC.find((i) => pathname === i.to);

/** The header title. A menu path is its menu label; another classic page is "Classic / Reels". */
export function titleFor(pathname: string): { group?: string; label: string } {
  const menu = activeFor(pathname);
  if (menu) return { label: menu.label };
  const classic = classicAt(pathname);
  if (classic) return { group: "Classic", label: classic.label };
  return { label: "Page not found" };
}

/** The classic page a new page stands in for ("/library?view=table" is Table), for the
 *  header's "Open the classic ... page" link. The Library with no view is Reels. */
export function classicFor(pathname: string, search: string) {
  const here = new URLSearchParams(search);
  return CLASSIC.find((c) => {
    if (!c.next) return false;
    const [path, query = ""] = c.next.to.split("?");
    if (path !== pathname) return false;
    if (query) return [...new URLSearchParams(query)].every(([k, v]) => here.get(k) === v);
    return !["manage", "in"].some((k) => here.has(k)) && (here.get("view") ?? "grid") === "grid";
  });
}
