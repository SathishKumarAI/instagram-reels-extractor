/**
 * The slide-over a grid card opens: video, summary, facts, transcript, notes,
 * hand tags, similar reels. Owns its own fetch of the reel detail.
 * Does not own the grid, its filters or saved views (ReelsPage does).
 */
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, type ReelDetail } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { CollectionChip } from "@/components/TagChip";
import { ModelBadge } from "@/components/ModelBadge";
import { HandTags } from "@/components/HandTags";
import { Check, Coins, Copy, ExternalLink, FileText, Hash, X } from "lucide-react";

const fmtTok = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`);

export function ReelDrawer({ id, onClose, onHandTags }: {
  id: string;
  onClose: () => void;
  onHandTags?: (tags: string[]) => void;
}) {
  const [r, setR] = useState<ReelDetail | null>(null);
  const [similar, setSimilar] = useState<{ reel_id: string; title: string }[]>([]);
  const [, setParams] = useSearchParams();
  useEffect(() => {
    setR(null); setSimilar([]);
    api.reel(id).then(setR).catch(() => setR(null));
    api.similar(id).then((h) => setSimilar(h.map((x) => ({ reel_id: x.reel_id, title: x.title })))).catch(() => setSimilar([]));
  }, [id]);

  return (
    <Dialog labelledBy="reel-drawer-title" onClose={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-crust/60"
      panelClassName="h-full w-full max-w-2xl overflow-y-auto border-l border-surface0 bg-base p-6"
    >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id="reel-drawer-title" className="text-xl font-bold text-text">{r?.title ?? id}</h2>
          <div className="flex items-center gap-2">
            {r && (
              <Button variant="ghost" size="sm" onClick={() => navigator.clipboard.writeText(reelMarkdown(r)).catch(() => {})}>
                <Copy size={14} /> Copy all
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close"><X size={18} /></Button>
          </div>
        </div>
        {!r ? (
          <p className="text-muted">Loading…</p>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-sm text-subtext">
              {r.genre && <Badge variant="genre">{r.genre}</Badge>}
              <ModelBadge backend={r.tokens?.backend ?? r.backend} model={r.tokens?.model ?? r.model} showModel />
              <span>{r.author}</span>
              <a href={r.url} target="_blank" className="flex items-center gap-1 text-blue hover:underline">
                <ExternalLink size={13} /> original
              </a>
              {r.has_pdf && (
                <a href={api.media(r.id, "pdf")} target="_blank" className="flex items-center gap-1 text-peach hover:underline">
                  <FileText size={13} /> PDF
                </a>
              )}
              {(r.tokens?.input || r.tokens?.output) && (
                <span className="flex items-center gap-1 text-peach" title="vision tokens in/out">
                  <Coins size={13} /> {fmtTok(r.tokens.input ?? 0)} in / {fmtTok(r.tokens.output ?? 0)} out
                </span>
              )}
            </div>

            {(r.collections ?? []).length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {r.collections.map((c) => (
                  // filtering the grid means leaving the drawer — dropping `focus` closes it
                  <CollectionChip key={c} name={c} onClick={() => setParams({ collection: c })} />
                ))}
              </div>
            )}

            {r.tags?.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <Hash size={13} className="text-muted" />
                {r.tags.map((t) => (
                  <span key={t} className="rounded bg-surface0 px-2 py-0.5 text-xs text-subtext">#{t}</span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-muted">Your tags</span>
              <HandTags key={id} id={id} initial={r.annotation?.tags ?? []} onChange={onHandTags}
                onPick={(t) => setParams({ hand_tag: t })} />
            </div>

            {r.video_path && (
              <video src={api.media(r.id, "video")} controls className="w-full rounded-lg bg-crust" />
            )}

            {r.summary && (
              <Section title="Summary" copy={r.summary}><p className="text-sm text-subtext">{r.summary}</p></Section>
            )}

            {r.facts.length > 0 && (
              <Section title="Key facts (with provenance)"
                copy={r.facts.map((f) => `${f.timestamp != null ? `[${f.timestamp}s] ` : ""}${f.text}`).join("\n")}>
                <table className="w-full text-sm">
                  <tbody>
                    {r.facts.map((f, i) => (
                      <tr key={i} className="border-b border-surface0/50">
                        <td className="py-1.5 pr-3 align-top font-mono text-xs text-peach">
                          {f.timestamp != null ? `${f.timestamp}s` : "—"}
                        </td>
                        <td className="py-1.5 text-subtext">{f.text}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Section>
            )}

            {r.transcript_text && (
              <Section title="Transcript" copy={r.transcript_text}>
                {(r.transcript_language || r.transcript_translated) && (
                  <div className="mb-1">
                    <Badge variant="genre">
                      {r.transcript_translated ? `translated · ${r.transcript_language || "?"}` : r.transcript_language}
                    </Badge>
                  </div>
                )}
                <p className="text-sm text-subtext">{r.transcript_text}</p>
              </Section>
            )}

            <Section title="Notes">
              <NoteBox id={id} initial={r.annotation?.note ?? ""} />
            </Section>

            {r.ocr_text?.length > 0 && (
              <Section title="On-screen text">
                <div className="flex flex-wrap gap-1.5">
                  {r.ocr_text.slice(0, 60).map((t, i) => (
                    <span key={i} className="rounded bg-surface0 px-1.5 py-0.5 text-xs text-subtext">{t}</span>
                  ))}
                </div>
              </Section>
            )}

            {r.caption && (
              <Section title="Caption"><p className="whitespace-pre-wrap text-sm text-subtext">{r.caption}</p></Section>
            )}

            {similar.length > 0 && (
              <Section title="More like this">
                <div className="flex flex-col gap-1">
                  {similar.map((s) => (
                    <button key={s.reel_id} onClick={() => setParams({ focus: s.reel_id })}
                      className="truncate text-left text-sm text-blue hover:underline">
                      → {s.title}
                    </button>
                  ))}
                </div>
              </Section>
            )}
          </div>
        )}
    </Dialog>
  );
}

function CopyBtn({ text, label }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  const copy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text).then(() => {
      setDone(true);
      setTimeout(() => setDone(false), 1200);
    }).catch(() => {});
  };
  return (
    <button onClick={copy} title="Copy" className="inline-flex items-center gap-1 text-xs text-muted hover:text-accent">
      {done ? <Check size={12} /> : <Copy size={12} />}{label && <span>{label}</span>}
    </button>
  );
}

function reelMarkdown(r: ReelDetail): string {
  const lines = [`# ${r.title || r.id}`, `${r.url}`, ""];
  if (r.genre) lines.push(`**Category:** ${r.genre}`);
  if (r.tags?.length) lines.push(`**Tags:** ${r.tags.map((t) => "#" + t).join(" ")}`);
  if (r.summary) lines.push("", "## Summary", r.summary);
  if (r.facts?.length) {
    lines.push("", "## Key facts");
    for (const f of r.facts) lines.push(`- ${f.timestamp != null ? `[${f.timestamp}s] ` : ""}${f.text}`);
  }
  if (r.transcript_text) lines.push("", "## Transcript", r.transcript_text);
  if (r.caption) lines.push("", "## Caption", r.caption);
  return lines.join("\n");
}

function NoteBox({ id, initial }: { id: string; initial: string }) {
  const [note, setNote] = useState(initial);
  const [saved, setSaved] = useState(true);
  useEffect(() => { setNote(initial); setSaved(true); }, [id, initial]);
  return (
    <div>
      <textarea
        value={note}
        onChange={(e) => { setNote(e.target.value); setSaved(false); }}
        onBlur={() => { if (!saved) { api.annotate(id, { note }).then(() => setSaved(true)).catch(() => {}); } }}
        placeholder="Your notes (auto-saves on blur)…"
        className="min-h-[70px] w-full rounded-md border border-surface0 bg-base p-2 text-sm text-text"
      />
      <div className="mt-1 text-xs text-muted">{saved ? "saved" : "editing…"}</div>
    </div>
  );
}

function Section({ title, children, copy }: { title: string; children: React.ReactNode; copy?: string }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">{title}</h3>
        {copy && <CopyBtn text={copy} />}
      </div>
      {children}
    </div>
  );
}
