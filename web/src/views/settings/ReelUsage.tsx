/** One reel's processing page at `/settings/usage/<id>` (after-reel-usage): text created
 *  and tokens from `GET /api/reels/{id}`, time and cost of the stored versions from
 *  `GET /api/reels/{id}/variants/diff`, the texts with Copy, and Run again and Compare
 *  versions (`dialogs.tsx`). Time and cost per step, and Correct text, wait for G23. */
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { api, type ReelDetail, type VariantsDiff } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ViewSwitch } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/empty-state";
import { Section, Soon, SoonButton } from "./parts";
import { CompareVersionsDialog, RunAgainDialog } from "./dialogs";

type Text = "transcript" | "summary" | "facts" | "caption" | "screen";
const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
const clock = (s: number | null) => (s == null ? "" : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`);

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-surface0 bg-mantle p-5">
      <p className="text-sm text-subtext">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-text">{value}</p>
      {sub && <p className="mt-1 text-sm text-subtext">{sub}</p>}
    </div>
  );
}

export default function ReelUsage() {
  const id = useParams().id!;
  const [r, setR] = useState<ReelDetail | null>(null);
  const [v, setV] = useState<VariantsDiff | null>(null);
  const [err, setErr] = useState("");
  const [text, setText] = useState<Text>("transcript");
  const [copied, setCopied] = useState(false);
  const [dialog, setDialog] = useState<"" | "run" | "versions">("");
  const [n, setN] = useState(0); // bumped after Run again or Keep, to read the reel again
  useEffect(() => {
    let live = true;
    api.reel(id).then((x) => live && setR(x)).catch((e: Error) => live && setErr(e.message));
    api.variantsDiff(id).then((x) => live && setV(x)).catch(() => live && setV(null));
    return () => { live = false; };
  }, [id, n]);

  const back = <Link to="/settings/usage" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent underline underline-offset-4"><ChevronLeft size={16} aria-hidden />Usage</Link>;
  if (err) return <div className="space-y-4">{back}<EmptyState kind="error" title="This reel could not be opened">{err}. The usage totals are still on the Usage tab.</EmptyState></div>;
  if (!r) return <div className="space-y-4">{back}<EmptyState kind="loading">Loading the reel</EmptyState></div>;

  const spoken = words(r.transcript_text), written = words(r.summary) + r.facts.reduce((a, f) => a + words(f.text), 0);
  const stored = v ? Object.values(v.variants) : [];
  const versions = stored.length;
  const own = stored.find((x) => x.backend === r.backend);
  const bodies: Record<Text, string> = {
    transcript: r.transcript_text,
    summary: r.summary,
    facts: r.facts.map((f) => `${clock(f.timestamp)} ${f.text}`.trim()).join("\n"),
    caption: r.caption,
    screen: r.ocr_text.join("\n"),
  };
  const choices: { value: Text; label: string }[] = [
    { value: "transcript", label: "Transcript" }, { value: "summary", label: "Summary" }, { value: "facts", label: "Key points" }, { value: "caption", label: "Caption" },
    ...(r.ocr_text.length ? [{ value: "screen" as Text, label: "On-screen text" }] : []),
  ];
  const copy = () => navigator.clipboard.writeText(bodies[text]).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(() => setCopied(false));

  return (
    <div className="space-y-6">
      {back}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold text-text">{r.title || r.id}</h2>
          <p className="text-sm text-subtext">Processed by {r.model || r.backend || "an unknown model"}. {versions > 1 ? `${versions} stored versions.` : "One version."}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {versions > 1 && <Button variant="plain" onClick={() => setDialog("versions")}>Compare versions</Button>}
          <Button variant="main" onClick={() => setDialog("run")}>Run again</Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile label="Text created" value={`${spoken + written} words`} sub={`${spoken} spoken, ${written} written by AI`} />
        <Tile label="Tokens" value={`${r.tokens_in.toLocaleString()} sent`} sub={`${r.tokens_out.toLocaleString()} written`} />
        <Tile label="Time" value={own?.elapsed_s != null ? `${own.elapsed_s} seconds` : "Not recorded"} sub={own ? `the stored ${own.backend} version` : "kept only for stored versions (G23)"} />
        <Tile label="Cost" value={own ? (own.cost_usd ? `$${own.cost_usd.toFixed(4)}` : "$0") : "Not recorded"} sub={own ? `the stored ${own.backend} version` : "a cost per reel is not stored (G23)"} />
      </div>

      <Section title="What happened">
        <Soon why="the time and cost of each step (caption, speech to text, summary, search) are not recorded yet (G23)." />
      </Section>

      <Section title="Text">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <ViewSwitch label="Text to show" views={choices} value={text} onChange={setText} />
          <div className="flex gap-2">
            <Button variant="plain" onClick={copy} disabled={!bodies[text]}>{copied ? "Copied" : "Copy"}</Button>
            <SoonButton label="Correct text" why="no request stores a corrected text yet (G23)." />
          </div>
        </div>
        {bodies[text] ? <p className="whitespace-pre-line text-[15px] leading-relaxed text-text">{bodies[text]}</p>
          : <EmptyState>{text === "transcript" ? "No speech was found in this reel." : "There is no text of this kind for this reel."}</EmptyState>}
      </Section>

      {dialog === "run" && <RunAgainDialog id={r.id} backend={r.backend} onClose={() => setDialog("")} onDone={() => setN(n + 1)} />}
      {dialog === "versions" && <CompareVersionsDialog id={r.id} onClose={() => setDialog("")} onDone={() => setN(n + 1)} />}
    </div>
  );
}
