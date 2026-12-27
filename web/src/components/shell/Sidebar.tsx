/** The grouped navigation, drawn two ways.
 *  `rail`: fixed at the left from 768 px up; icons only up to 1024 px, labels above.
 *  `drawer`: the same links inside the off-canvas dialog the header opens below 768 px.
 *  Owns the link list and the logo link to Overview. Does not own the drawer's open
 *  state or its dialog behaviour (`Header.tsx`), or the group list (`nav.ts`). */
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { HOME, NAV_GROUPS } from "./nav";

type Variant = "rail" | "drawer";

// Rail text shows only above 1024 px; the drawer always shows it. Literal class
// strings, so Tailwind can find them.
const TEXT = { rail: "hidden min-[1025px]:block", drawer: "block" };
const LABEL = { rail: "hidden min-[1025px]:inline", drawer: "" };
const LOGO_ICON = { rail: "min-[1025px]:hidden", drawer: "hidden" };

export function SidebarNav({ variant }: { variant: Variant }) {
  const Logo = HOME.icon;
  return (
    <>
      <NavLink
        to={HOME.to}
        aria-label="Reels Research: Overview"
        title="Overview"
        className={({ isActive }) =>
          cn(
            "mb-4 flex items-center gap-3 rounded-lg px-3 py-2",
            isActive ? "bg-mauve/15 text-accent" : "text-text hover:bg-surface0",
          )
        }
      >
        <Logo size={18} className={LOGO_ICON[variant]} />
        <span className={TEXT[variant]}>
          <span className="block text-lg font-bold text-text">Reels Research</span>
          <span className="block text-xs text-muted">local knowledge base</span>
        </span>
      </NavLink>
      <nav aria-label="Main" className="flex flex-col gap-3 overflow-y-auto">
        {NAV_GROUPS.map((g) => (
          <div key={g.title} className="flex flex-col gap-1 border-t border-surface0 pt-2 first:border-t-0 first:pt-0">
            <div className={cn("px-3 text-xs font-medium uppercase tracking-wide text-muted", TEXT[variant])}>
              {g.title}
            </div>
            {g.items.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                aria-label={label}
                title={label}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    isActive ? "bg-mauve/15 text-accent" : "text-subtext hover:bg-surface0 hover:text-text",
                  )
                }
              >
                <Icon size={18} className="shrink-0" />
                <span className={LABEL[variant]}>{label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden w-16 shrink-0 flex-col border-r border-surface0 bg-mantle p-2 md:flex min-[1025px]:w-56 min-[1025px]:p-3">
      <SidebarNav variant="rail" />
    </aside>
  );
}
