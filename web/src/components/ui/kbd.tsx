/** One key or shortcut, drawn as a key cap. Ported from the UI kit. */
export const Kbd = ({ children }: { children: string }) => (
  <kbd className="rounded border border-surface1 bg-mantle px-1.5 py-0.5 font-sans text-xs text-subtext">{children}</kbd>
);
