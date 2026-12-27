/** The bar above every page: Back (not on Home), the page title, the link between a
 *  classic page and its new place (both ways), the version chip and the theme select.
 *  Below 768 px the menu is the bottom bar (`Sidebar.tsx` BottomBar), so there is no
 *  menu button or drawer here. Does not own the links or the title map (`nav.ts`). */
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Palette } from "lucide-react";
import { WhatsNew } from "@/components/WhatsNew";
import { Select } from "@/components/ui/select";
import { THEME_OPTIONS, type ThemeMode, loadTheme, saveTheme } from "@/lib/theme";
import { classicAt, classicFor, titleFor } from "./nav";

const SWITCH = "block min-h-11 min-w-0 max-w-[45%] shrink truncate rounded-md px-2 leading-[2.75rem] text-sm font-semibold text-accent underline underline-offset-4 hover:bg-surface0";

const ICON_BTN = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-1.5 text-subtext transition-colors hover:bg-surface0 hover:text-text";

function ThemeSelect() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  return (
    <label className="flex items-center gap-1.5 text-xs text-muted">
      <Palette size={14} aria-hidden />
      <span className="sr-only sm:not-sr-only">Theme</span>
      <Select
        aria-label="Theme"
        value={theme}
        onChange={(e) => { const t = e.target.value as ThemeMode; setTheme(t); saveTheme(t); }}
        className="max-w-[8.5rem] sm:max-w-none"
      >
        {THEME_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </Select>
    </label>
  );
}

export function Header() {
  const navigate = useNavigate();
  const loc = useLocation();
  const isHome = loc.pathname === "/";
  // loc.key === "default" means the page was landed on directly (no prior
  // history entry), so Back falls back to Home instead of doing nothing.
  const canBack = loc.key !== "default";
  const title = titleFor(loc.pathname);
  const next = classicAt(loc.pathname)?.next;
  const classic = classicFor(loc.pathname, loc.search);

  return (
    // Not inside the scroll container, so it stays on screen without `sticky`. No
    // backdrop-blur: it would make this the containing block of fixed dialogs.
    <header className="flex shrink-0 items-center gap-1 border-b border-surface0 bg-base/80 px-3 py-2 md:px-6">
      {!isHome && (
        <button
          onClick={() => (canBack ? navigate(-1) : navigate("/"))}
          aria-label="Back"
          title="Back"
          className={ICON_BTN}
        >
          <ArrowLeft size={18} />
        </button>
      )}
      {/* the page's only h1: pages show a PageHeader (subtitle, actions), not a title */}
      <h1 className="ml-1 min-w-0 flex-1 truncate text-sm font-medium text-text">
        {/* the group is context; below 640 px the label alone fits */}
        {title.group && <span className="hidden text-muted sm:inline">{title.group} / </span>}
        {title.label}
      </h1>
      {next && <Link to={next.to} className={SWITCH}>Try the new {next.label}</Link>}
      {classic && <Link to={classic.to} className={SWITCH}>Open the classic {classic.label} page</Link>}
      <WhatsNew />
      <ThemeSelect />
    </header>
  );
}
