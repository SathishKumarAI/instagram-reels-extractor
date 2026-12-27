/** Research > Build (after-build.png): choose a kind (Guide, Checklist, Brief), the
 *  source reels (a collection or chosen reels) and edit an outline: rename, move,
 *  remove with Undo, add. Preview and Export Markdown give the outline itself.
 *  Writing sections needs `POST /api/research/{outline,build}`, which does not exist,
 *  so New outline and Write the rest say "Coming soon" (G17); no section is ever shown
 *  as written. Owns the draft for this visit. */
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Choice } from "@/components/ui/choice";
import { RadioCard } from "@/components/ui/controls";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { soon } from "@/lib/soon";
import { useReels } from "@/views/library/useReels";
import { ReelPicker } from "./ReelPicker";

type Kind = "guide" | "checklist" | "brief";
const KINDS: { value: Kind; title: string; text: string }[] = [
  { value: "guide", title: "Guide", text: "Step-by-step instructions with sources" },
  { value: "checklist", title: "Checklist", text: "Short steps to tick off" },
  { value: "brief", title: "Brief", text: "What your reels say, and where they disagree" },
];
// starting headings only, never written text: the owner edits them before anything is written
const START: Record<Kind, string[]> = {
  guide: ["What you need", "Step by step", "Common mistakes", "Where the reels disagree"],
  checklist: ["Before you start", "Steps", "Check at the end"],
  brief: ["What the reels agree on", "Where they disagree", "What none of them says"],
};
const CARD = "space-y-3 rounded-xl border border-surface0 bg-mantle p-5";
const QUIET = "min-h-11 rounded-lg px-2 text-sm font-semibold text-accent underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

const markdown = (kind: Kind, sections: string[]) =>
  `# ${KINDS.find((k) => k.value === kind)!.title}\n\n${sections.map((s, i) => `## ${i + 1}. ${s || "Untitled section"}\n\nNot written yet.`).join("\n\n")}\n`;

export default function BuildView() {
  const { reels } = useReels();
  const [kind, setKind] = useState<Kind>("guide");
  const [sections, setSections] = useState(START.guide);
  const [collection, setCollection] = useState("");
  const [ids, setIds] = useState<string[]>([]);
  const [picking, setPicking] = useState(false);
  const [preview, setPreview] = useState(false);
  const collections = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of reels) for (const c of r.collections ?? []) m.set(c, (m.get(c) ?? 0) + 1);
    return [...m.entries()].sort().map(([value, count]) => ({ value, label: value, count }));
  }, [reels]);

  const pickKind = (k: string) => {
    setKind(k as Kind);
    // the starting headings follow the kind until the owner edits one
    if (KINDS.some((x) => START[x.value].join() === sections.join())) setSections(START[k as Kind]);
  };
  const move = (i: number, by: number) => setSections((s) => { const n = [...s]; [n[i], n[i + by]] = [n[i + by], n[i]]; return n; });
  const remove = (i: number) => {
    const before = sections;
    setSections(sections.filter((_, j) => j !== i));
    toast(`Removed "${before[i] || "Untitled section"}"`, { action: { label: "Undo", onClick: () => setSections(before) } });
  };
  const exportMd = () => {
    const url = URL.createObjectURL(new Blob([markdown(kind, sections)], { type: "text/markdown" }));
    Object.assign(document.createElement("a"), { href: url, download: `${kind}-outline.md` }).click();
    URL.revokeObjectURL(url);
    toast(`Exported ${kind}-outline.md`);
  };
  const from = ids.length ? `${ids.length} chosen reels` : collection ? `the ${collection} collection` : "no reels yet";

  return (
    <div className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="mb-3 text-lg font-semibold text-text">What do you want to make?</legend>
        <div className="grid gap-3 md:grid-cols-3">
          {KINDS.map((k) => <RadioCard key={k.value} name="build-kind" value={k.value} checked={kind === k.value} onChange={pickKind} title={k.title} text={k.text} />)}
        </div>
      </fieldset>

      <section aria-labelledby="b-from" className={CARD}>
        <h2 id="b-from" className="text-lg font-semibold text-text">From these reels</h2>
        <div className="flex flex-wrap gap-2">
          <Choice label="Collection" options={collections} value={collection} onChange={(v) => { setCollection(v); if (v) setIds([]); }} />
          <Button variant={ids.length ? "on" : "plain"} onClick={() => setPicking(true)}>{ids.length ? `Chosen reels: ${ids.length}` : "Choose reels"}</Button>
        </div>
        <p className="text-sm text-subtext">From {from}.</p>
      </section>

      <section aria-labelledby="b-outline" className={CARD}>
        <div><h2 id="b-outline" className="text-lg font-semibold text-text">Outline</h2><p className="text-sm text-subtext">Edit the outline before anything is written.</p></div>
        <ol className="divide-y divide-surface0 border-y border-surface0">
          {sections.map((s, i) => (
            <li key={i} className="flex flex-wrap items-center gap-3 py-2">
              <span className="w-5 font-semibold text-accent">{i + 1}</span>
              <label className="sr-only" htmlFor={`sec-${i}`}>Section {i + 1} title</label>
              <Input id={`sec-${i}`} value={s} onChange={(e) => setSections((x) => x.map((y, j) => (j === i ? e.target.value : y)))} className="h-11 min-w-0 flex-1 basis-56" />
              <span className="text-sm text-subtext">Waiting</span>
              <span className="flex">
                <button type="button" className={QUIET} disabled={i === 0} onClick={() => move(i, -1)}>Move up<span className="sr-only">: {s}</span></button>
                <button type="button" className={QUIET} disabled={i === sections.length - 1} onClick={() => move(i, 1)}>Move down<span className="sr-only">: {s}</span></button>
                <button type="button" className={QUIET} onClick={() => remove(i)}>Remove<span className="sr-only">: {s}</span></button>
              </span>
            </li>
          ))}
        </ol>
        <Button variant="plain" onClick={() => setSections((s) => [...s, ""])}><Plus size={16} aria-hidden />Add section</Button>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-subtext">0 of {sections.length} sections written. Writing is coming soon: the server cannot write sections yet.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="plain" onClick={soon("New outline", "the server cannot suggest an outline yet (G17).")}>New outline</Button>
          <Button variant="plain" onClick={() => setPreview(true)}>Preview</Button>
          <Button variant="plain" onClick={exportMd}>Export Markdown</Button>
          <Button variant="main" onClick={soon("Write the rest", "the server cannot write sections yet (G17).")}>Write the rest</Button>
        </div>
      </div>

      {picking && <ReelPicker reels={reels} chosen={ids} max={100} onCancel={() => setPicking(false)} onDone={(x) => { setIds(x); if (x.length) setCollection(""); setPicking(false); }} />}
      {preview && (
        <Dialog labelledBy="prev-h" onClose={() => setPreview(false)} className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-crust/60 p-4"
          panelClassName="my-16 w-full max-w-2xl rounded-xl border border-surface0 bg-base p-5 shadow-xl">
          <h2 id="prev-h" className="mb-3 text-lg font-semibold text-text">Preview: the outline</h2>
          <pre className="whitespace-pre-wrap rounded-lg bg-mantle p-4 text-sm text-text">{markdown(kind, sections)}</pre>
          <div className="mt-4 flex justify-end"><Button variant="plain" onClick={() => setPreview(false)}>Close</Button></div>
        </Dialog>
      )}
    </div>
  );
}
