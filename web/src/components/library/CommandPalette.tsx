/** Ctrl+K or Cmd+K from any page (the UI kit's CommandPalette, on our `Dialog`, with
 *  cmdk for the list): pages first (the 5 menu items and every classic page), then
 *  reels by title, then passages from search inside the text (`GET /api/search`).
 *  A reel or a passage opens the reel window in the Library. The chord works in a
 *  field too; plain keys (J, K, S, /) belong to the pages and never fire while typing. */
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Command } from "cmdk";
import { api, type ReelSummary, type SearchHit } from "@/lib/api";
import { Dialog } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { menuItem } from "@/components/ui/choice";
import { CLASSIC, NAV } from "@/components/shell/nav";

const PAGES = [...NAV.map((n) => ({ to: n.to, label: n.label, hint: "" })), ...CLASSIC.map((c) => ({ to: c.to, label: c.label, hint: "classic page" }))];
const GROUP = "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-subtext";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey) && !e.altKey) { e.preventDefault(); setOpen((o) => !o); }
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, []);
  return open ? <Palette onClose={() => setOpen(false)} /> : null;
}

function Palette({ onClose }: { onClose: () => void }) {
  const nav = useNavigate();
  const [query, setQuery] = useState("");
  const [reels, setReels] = useState<ReelSummary[]>([]);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const asked = useRef("");

  useEffect(() => { api.reels().then(setReels).catch(() => setReels([])); }, []);
  useEffect(() => {
    const q = query.trim();
    asked.current = q;
    if (q.length < 3) { setHits([]); setSearching(false); return; }
    setSearching(true);
    const t = setTimeout(() => api.search(q, 6).then((h) => { if (asked.current === q) { setHits(h); setSearching(false); } })
      .catch(() => { if (asked.current === q) { setHits([]); setSearching(false); } }), 300);
    return () => clearTimeout(t);
  }, [query]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const has = (text: string) => words.every((w) => text.toLowerCase().includes(w));
  const pages = PAGES.filter((p) => has(`${p.label} ${p.hint}`));
  const found = words.length ? reels.filter((r) => has(`${r.title} ${r.author} ${r.genre}`)).slice(0, 30) : [];
  const go = (to: string) => { onClose(); nav(to); };

  return (
    <Dialog label="Search or jump to" onClose={onClose} className="fixed inset-0 z-[60] bg-crust/60 p-3"
      panelClassName="mx-auto mt-[10vh] w-full max-w-[640px] overflow-hidden rounded-2xl border border-surface1 bg-mantle shadow-2xl">
      <Command shouldFilter={false} label="Search or jump to">
        <Command.Input autoFocus value={query} onValueChange={setQuery} placeholder="Search or jump to"
          className="h-14 w-full border-b border-surface0 bg-transparent px-5 text-[16px] text-text outline-none placeholder:text-subtext" />
        <Command.List className="max-h-[50vh] overflow-y-auto p-2">
          {!searching && <Command.Empty className="px-3 py-6 text-sm text-subtext">Nothing found. Try fewer words.</Command.Empty>}
          {pages.length > 0 && <Command.Group heading="Pages" className={GROUP}>
            {pages.map((p) => <Command.Item key={p.to} value={`page:${p.to}`} onSelect={() => go(p.to)} className={menuItem}><span className="flex-1">{p.label}</span>{p.hint && <span className="text-subtext">{p.hint}</span>}</Command.Item>)}
          </Command.Group>}
          {found.length > 0 && <Command.Group heading="Reels" className={GROUP}>
            {found.map((r) => <Command.Item key={r.id} value={`reel:${r.id}`} onSelect={() => go(`/library?reel=${r.id}`)} className={menuItem}><span className="flex-1 truncate">{r.title || r.id}</span><span className="text-subtext">{r.genre}</span></Command.Item>)}
          </Command.Group>}
          {searching && <p role="status" className="px-3 py-2 text-sm text-subtext">Searching inside the text…</p>}
          {hits.length > 0 && <Command.Group heading="Inside the text" className={GROUP}>
            {hits.map((h, i) => <Command.Item key={`${h.reel_id}-${i}`} value={`hit:${h.reel_id}:${i}`} onSelect={() => go(`/library?reel=${h.reel_id}`)} className={`${menuItem} items-start py-2`}>
              <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{h.title}</span><span className="line-clamp-1 text-subtext">{h.text}</span></span><span className="text-subtext">{h.kind}</span>
            </Command.Item>)}
          </Command.Group>}
        </Command.List>
      </Command>
      <p className="flex items-center gap-2 border-t border-surface0 px-4 py-2.5 text-sm text-subtext"><Kbd>Enter</Kbd>Open<Kbd>Esc</Kbd>Close</p>
    </Dialog>
  );
}
