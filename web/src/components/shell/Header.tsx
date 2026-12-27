/** The bar above every page: menu button (below 768 px), Back, the page title,
 *  the version chip and the theme select. Owns the mobile navigation drawer:
 *  open state, role="dialog", Escape to close, focus back to the menu button.
 *  Does not own the links in it (`Sidebar.tsx`) or the title map (`nav.ts`). */
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Menu, Palette, X } from "lucide-react";
import { WhatsNew } from "@/components/WhatsNew";
import { THEME_OPTIONS, type ThemeMode, loadTheme, saveTheme } from "@/lib/theme";
import { SidebarNav } from "./Sidebar";
import { titleFor } from "./nav";

const ICON_BTN = "inline-flex items-center justify-center rounded-md p-1.5 text-subtext transition-colors hover:bg-surface0 hover:text-text";

function ThemeSelect() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  return (
    <label className="flex items-center gap-1.5 text-xs text-muted">
      <Palette size={14} aria-hidden />
      <span className="sr-only sm:not-sr-only">Theme</span>
      <select
        aria-label="Theme"
        value={theme}
        onChange={(e) => { const t = e.target.value as ThemeMode; setTheme(t); saveTheme(t); }}
        className="max-w-[8.5rem] rounded-lg border border-surface0 bg-base px-2 py-1 text-sm text-text sm:max-w-none"
      >
        {THEME_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

function NavDrawer({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panel.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 bg-crust/60 md:hidden" onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className="flex h-full w-64 max-w-[85vw] flex-col border-r border-surface0 bg-mantle p-3"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} aria-label="Close navigation" className={`${ICON_BTN} mb-2 self-end`}>
          <X size={18} />
        </button>
        <SidebarNav variant="drawer" />
      </div>
    </div>
  );
}

export function Header() {
  const navigate = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const isHome = loc.pathname === "/home" || loc.pathname === "/";
  // loc.key === "default" means the page was landed on directly (no prior
  // history entry), so Back falls back to Home instead of doing nothing.
  const canBack = loc.key !== "default";
  const title = titleFor(loc.pathname);

  const close = useRef(() => { setOpen(false); menuBtn.current?.focus(); }).current;
  // a link in the drawer navigates; the drawer closes with it
  useEffect(() => { setOpen(false); }, [loc.pathname]);

  return (
    // Not inside the scroll container, so it stays on screen without `sticky`. No
    // backdrop-blur: it would make this the containing block of the fixed dialogs below.
    <header className="flex shrink-0 items-center gap-1 border-b border-surface0 bg-base/80 px-3 py-2 md:px-6">
      <button
        ref={menuBtn}
        onClick={() => setOpen(true)}
        aria-label="Open navigation"
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`${ICON_BTN} md:hidden`}
      >
        <Menu size={18} />
      </button>
      {!isHome && (
        <button
          onClick={() => (canBack ? navigate(-1) : navigate("/home"))}
          aria-label="Back"
          title="Back"
          className={ICON_BTN}
        >
          <ArrowLeft size={18} />
        </button>
      )}
      <p className="ml-1 min-w-0 flex-1 truncate text-sm font-medium text-text">
        {/* the group is context; below 640 px the label alone fits */}
        {title.group && <span className="hidden text-muted sm:inline">{title.group} / </span>}
        {title.label}
      </p>
      <WhatsNew />
      <ThemeSelect />
      {open && <NavDrawer onClose={close} />}
    </header>
  );
}
