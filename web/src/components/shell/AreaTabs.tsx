/** The tab row of an area with its own addresses (Research: Ask, Compare, Build,
 *  Knowledge; Discover: For you, Try it list, From Instagram). Each tab is a link, so
 *  the address names the tab and Back works. Looks like `ui/tabs.tsx`; does not own
 *  the panels: the area's route does. */
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

export function AreaTabs({ label, tabs }: { label: string; tabs: { to: string; label: string }[] }) {
  return (
    <nav aria-label={label} className="flex gap-5 overflow-x-auto border-b border-surface0 [scrollbar-width:none]">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to}
          className={({ isActive }) => cn("inline-flex min-h-11 shrink-0 items-center border-b-2 px-0.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
            isActive ? "border-accent text-text" : "border-transparent text-subtext hover:text-text")}>
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
