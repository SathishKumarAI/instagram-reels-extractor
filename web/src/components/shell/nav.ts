/** The navigation map: the UI kit's 5 menu items, the 13 archived pages of the earlier
 *  design (owner decision 2026-12-28: archived under `/archive/<name>`, each old address
 *  redirects to its new place, Settings > Archived pages is the back door), the
 *  redirect of an old address, and the header title. Does not own the routes
 *  (`App.tsx`). Add a page: a `<Route>` in `App.tsx` and an entry here. */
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

/** An archived page: `old` redirects to `next` (UI_PLAN Q4); the page itself opens at
 *  `to` (`/archive/<name>`). `keeps`: what it still does that its new place does not,
 *  measured in U5; absent when nothing. */
export type Archived = NavItem & { name: string; old: string; next: { to: string; label: string }; keeps?: string };

const archived = (name: string, label: string, icon: LucideIcon, next: Archived["next"], keeps?: string): Archived =>
  ({ name, label, icon, next, keeps, old: `/${name}`, to: `/archive/${name}` });

export const ARCHIVED_ON = "2026-12-28";

export const ARCHIVED: Archived[] = [
  archived("home", "Overview", Home, { to: "/", label: "Home" }, "The library numbers and the AI cost on one page; the new design puts the cost in Settings > Usage"),
  archived("reels", "Reels", Clapperboard, { to: "/library", label: "Library" }, "Up and Down arrows move to the next reel; the reel window uses Left and Right, J and K"),
  archived("reader", "Reader", ScrollText, { to: "/library?view=reader", label: "Library, Reader view" }),
  archived("tags", "Tags", Tag, { to: "/library?manage=tags", label: "Library, Manage tags" }),
  archived("table", "Table", Table2, { to: "/library?view=table", label: "Library, Table view" }),
  archived("board", "Board", KanbanSquare, { to: "/library?view=board", label: "Library, Board view" }),
  archived("search", "Search", Search, { to: "/library?in=text", label: "Library, search inside the text" }),
  archived("research", "Ask", MessagesSquare, { to: "/research/ask", label: "Research, Ask" }),
  archived("knowledge", "Knowledge", BookOpen, { to: "/research/knowledge", label: "Research, Knowledge" }),
  archived("discover", "Discover", Compass, { to: "/discover/for-you", label: "Discover" }),
  archived("sources", "Sources", Link2, { to: "/settings/import", label: "Settings, Import" }),
  archived("sync", "Sync", Activity, { to: "/settings/import", label: "Settings, Import" }),
  archived("compare", "Compare", Scale, { to: "/settings/ai/compare", label: "Settings, AI, Compare models" }),
];

/** The new address of an old one. Every other query key is kept; the old pages' open-reel
 *  keys (`focus` on Reels, `r` on Reader, Table and Board) become the Library's `reel`. */
export function redirectFor(old: string, search: string): string {
  const page = ARCHIVED.find((a) => a.old === old)!;
  const [path, query = ""] = page.next.to.split("?");
  const p = new URLSearchParams(query);
  for (const [k, v] of new URLSearchParams(search)) {
    const key = k === "focus" || k === "r" ? "reel" : k;
    if (!p.has(key)) p.set(key, v); // the new place's own keys win (`/board?view=x` stays the Board)
  }
  const s = p.toString();
  return s ? `${path}?${s}` : path;
}

/** The menu item a path belongs to: "/" only for Home, else its prefix. */
export function activeFor(pathname: string): NavItem | undefined {
  if (pathname === "/") return NAV[0];
  return NAV.slice(1).find((i) => pathname === i.to || pathname.startsWith((i.base ?? i.to) + "/"));
}

/** The archived page at this exact path, if it is one. */
export const archivedAt = (pathname: string) => ARCHIVED.find((i) => pathname === i.to);

/** The header title. A menu path is its menu label; an archived page is "Archived / Reels". */
export function titleFor(pathname: string): { group?: string; label: string } {
  const menu = activeFor(pathname);
  if (menu) return { label: menu.label };
  const page = archivedAt(pathname);
  if (page) return { group: "Archived", label: page.label };
  return { label: "Page not found" };
}
