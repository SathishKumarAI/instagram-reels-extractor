/** The one modal dialog: a backdrop and a panel with role="dialog", aria-modal and a
 *  name. Owns the modal behaviour: focus moves in on open, Tab and Shift+Tab stay
 *  inside, Escape closes from any element (inputs too), a backdrop click closes, and
 *  focus returns to the opener on close. Does not own the look: each caller passes
 *  its own backdrop and panel classes. Used by ReelDrawer, the nav drawer in
 *  shell/Header and WhatsNew. */
import { useEffect, useRef, type ReactNode } from "react";

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),video[controls],[tabindex]:not([tabindex="-1"])';

export function Dialog({ label, labelledBy, onClose, className, panelClassName, children }: {
  label?: string;            // aria-label; or pass labelledBy, the id of a visible title
  labelledBy?: string;
  onClose: () => void;
  className?: string;        // the backdrop
  panelClassName?: string;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const items = () => [...(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
    (items()[0] ?? panel.current)?.focus();
    // shortcut: every open dialog hears the key; fine while no two dialogs can be open at once
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); closeRef.current(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const list = items();
      if (list.length === 0) { e.preventDefault(); panel.current.focus(); return; }
      const first = list[0], last = list[list.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const inside = !!active && panel.current.contains(active) && active !== panel.current;
      if (!inside) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      else if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    };
    // capture: a field inside the dialog cannot swallow Escape before we see it
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      if (opener?.isConnected) opener.focus();
    };
  }, []);

  return (
    <div className={className} onClick={() => closeRef.current()}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`outline-none ${panelClassName ?? ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
