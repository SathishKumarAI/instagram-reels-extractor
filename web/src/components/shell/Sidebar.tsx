/** The menu, drawn two ways from `nav.ts` NAV.
 *  `Sidebar`: fixed at the left from 768 px up; icons only up to 1024 px, labels, a
 *  "Classic pages" link and the "Private edition" footer above. `BottomBar`: the same 5 items at the bottom of
 *  the screen below 768 px (it replaced the menu drawer). Owns the links and the
 *  brand; does not own the item list (`nav.ts`) or the routes (`App.tsx`). */
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { NAV, activeFor } from "./nav";

const RING = "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent";

function useActive() {
  return activeFor(useLocation().pathname)?.to;
}

export function Sidebar() {
  const active = useActive();
  return (
    <aside className="hidden w-16 shrink-0 flex-col border-r border-surface0 bg-mantle p-2 md:flex min-[1025px]:w-60 min-[1025px]:p-4">
      <Link to="/" aria-label="Reels Research: Home" className={cn("mb-6 flex min-h-11 items-center rounded-lg px-2 text-text", RING)}>
        <span className="hidden text-lg font-bold min-[1025px]:block">Reels Research</span>
        <span aria-hidden className="text-lg font-bold min-[1025px]:hidden">R</span>
      </Link>
      <nav aria-label="Main" className="flex flex-col gap-1">
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} aria-label={label} title={label} aria-current={active === to ? "page" : undefined}
            className={cn("flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-semibold transition-colors motion-reduce:transition-none", RING,
              active === to ? "bg-surface0 text-accent" : "text-text hover:bg-surface0")}>
            <Icon size={20} aria-hidden className="shrink-0" />
            <span className="hidden min-[1025px]:inline">{label}</span>
          </Link>
        ))}
      </nav>
      <Link to="/settings#classic" className={cn("mt-4 hidden min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-subtext underline underline-offset-4 hover:bg-surface0 hover:text-text min-[1025px]:flex", RING)}>
        Classic pages
      </Link>
      <p className="mt-auto hidden px-2 text-sm text-subtext min-[1025px]:block">
        Private edition. Your library is stored on this computer.
      </p>
    </aside>
  );
}

export function BottomBar() {
  const active = useActive();
  return (
    <nav aria-label="Main" className="flex shrink-0 border-t border-surface0 bg-mantle md:hidden">
      {NAV.map(({ to, label, icon: Icon }) => (
        <Link key={to} to={to} aria-current={active === to ? "page" : undefined}
          className={cn("flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold", RING,
            active === to ? "text-accent" : "text-subtext hover:text-text")}>
          <Icon size={20} aria-hidden />
          <span className="truncate">{label}</span>
        </Link>
      ))}
    </nav>
  );
}
