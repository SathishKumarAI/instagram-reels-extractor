/** The reel window (REEL_WINDOW.md): a wide modal in three parts (video, tabs, your
 *  notes), opened from any Library view. Ported from the UI kit onto our `Dialog` (not
 *  Radix Dialog). Owns: the top bar (previous, next, star, archive, read, copy all, PDF,
 *  open original, close), the keys (Left, Right, J, K, S, 1 to 5; Esc is the Dialog's)
 *  and the messages. Does not own the list order or the flags: the caller passes
 *  `order` and `onFlag`, so Previous and Next follow the Library's filters and sort.
 *  `passage` (Research sources): the window opens on the tab that holds it, marked. */
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Archive, ArchiveRestore, ChevronLeft, ChevronRight, Copy, ExternalLink, FileText, Heart, MessageCircle, Star, X } from "lucide-react";
import { toast } from "sonner";
import { api, type ReelDetail, type ReelSummary, type SearchHit } from "@/lib/api";
import { Button, IconButton } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { RerunButton } from "@/components/VariantActions";
import { clock, day, passageAt, safeUrl, toMarkdown } from "./format";
import { ReelSidePanel, type FilterKind } from "./ReelSidePanel";
import { ReelTabs, TAB_NAMES, type TabName } from "./ReelTabs";
import { forgetReel, useReelDetail } from "./useReelDetail";
import { useNote } from "./useNote";

export type Flag = "starred" | "archived" | "read";

export interface ReelWindowProps {
  id: string;
  /** ids in the order the list shows them; Previous and Next walk it */
  order: string[];
  /** the list's copy of this reel: its flags and hand tags are the live ones */
  summary?: ReelSummary;
  onOpen: (id: string) => void;
  onClose: () => void;
  onFlag: (id: string, flag: Flag, value: boolean) => Promise<unknown>;
  onTags: (id: string, tags: string[]) => void;
  onFilter?: (kind: FilterKind, value: string) => void;
  /** a cited passage of reel `id`: open on its tab and mark it */
  passage?: string;
}

export const typing = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

const DONE: Record<Flag, [string, string]> = { starred: ["Starred", "Star removed"], archived: ["Archived", "Moved out of the archive"], read: ["Marked as read", "Marked as unread"] };

function useCopy() {
  return useCallback(async (text: string, what: string) => {
    try { await navigator.clipboard.writeText(text); toast(`${what} copied`, { duration: 2000 }); }
    catch { toast(`${what} could not be copied. Select the text and copy it instead.`); }
  }, []);
}

export function ReelWindow(props: ReelWindowProps) {
  const { id, order, summary, onOpen, onClose, onFlag } = props;
  const i = order.indexOf(id);
  const prev = i > 0 ? order[i - 1] : undefined;
  const next = i >= 0 && i < order.length - 1 ? order[i + 1] : undefined;
  const { reel: detail, error, similar, retry } = useReelDetail(id, [prev, next]);
  const [tab, setTab] = useState<TabName>("Summary");
  // once, when the cited reel arrives: show the tab that holds the passage
  const cited = props.passage && detail?.id === id ? detail : undefined;
  useEffect(() => { if (cited) setTab(passageAt(cited, props.passage!).tab); }, [cited, props.passage]);
  // the list's flags win: they are the ones the grid and the board show
  const reel: ReelDetail | undefined = detail && (summary ? { ...detail, starred: summary.starred, read: summary.read, archived: summary.archived, hand_tags: summary.hand_tags } : detail);
  const heading = reel ? reel.title || "Untitled reel" : error ? "Reel could not be opened" : "Loading reel";

  const flip = useCallback(async (flag: Flag) => {
    if (!reel) return;
    const value = !reel[flag];
    try {
      await onFlag(reel.id, flag, value);
      toast(DONE[flag][value ? 0 : 1], { action: { label: "Undo", onClick: () => void onFlag(reel.id, flag, !value).catch(() => toast("Could not undo. Try again.")) } });
    } catch { toast("Not saved. Nothing changed."); }
  }, [reel, onFlag]);

  const keys = useRef({ prev, next, flip, onOpen });
  keys.current = { prev, next, flip, onOpen };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      const el = e.target as HTMLElement;
      const k = keys.current;
      const arrows = el.getAttribute?.("role") !== "tab" && !(el instanceof HTMLVideoElement);
      if ((e.key === "ArrowLeft" && arrows) || e.key === "k") { if (k.prev) k.onOpen(k.prev); }
      else if ((e.key === "ArrowRight" && arrows) || e.key === "j") { if (k.next) k.onOpen(k.next); }
      else if (e.key === "s") void k.flip("starred");
      else if (TAB_NAMES[Number(e.key) - 1]) setTab(TAB_NAMES[Number(e.key) - 1]);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Dialog label={heading} onClose={onClose} focusPanel
      className="fixed inset-0 z-50 bg-crust/70 md:flex md:items-center md:justify-center md:p-6"
      panelClassName="flex h-full w-full flex-col overflow-hidden bg-base text-text md:h-[min(860px,calc(100vh-48px))] md:max-w-[1300px] md:rounded-2xl md:border md:border-surface0 md:shadow-2xl">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-surface0 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <IconButton variant="plain" label="Previous reel" shortcut="←" disabled={!prev} onClick={() => prev && onOpen(prev)}><ChevronLeft size={20} aria-hidden /></IconButton>
          <IconButton variant="plain" label="Next reel" shortcut="→" disabled={!next} onClick={() => next && onOpen(next)}><ChevronRight size={20} aria-hidden /></IconButton>
          {i >= 0 && <span className="ml-1 text-sm tabular-nums text-subtext">{i + 1} of {order.length}</span>}
        </div>
        {reel && <div className="order-last flex w-full flex-wrap items-center gap-2 md:order-none md:ml-auto md:w-auto"><Actions reel={reel} flip={flip} /></div>}
        <IconButton variant="plain" label="Close" shortcut="Esc" onClick={onClose}><X size={20} aria-hidden /></IconButton>
      </header>
      {reel ? <Body key={reel.id} {...props} reel={reel} similar={similar} tab={tab} onTab={setTab} />
        : error ? <div className="p-6"><EmptyState kind="error" title="This reel could not be opened" actions={<>
            <Button variant="main" onClick={retry}>Try again</Button>{next && <Button variant="plain" onClick={() => onOpen(next)}>Next reel</Button>}</>}>
            Nothing was lost. {error}</EmptyState></div>
        : <div role="status" aria-label="Loading reel" className="flex flex-1 gap-6 p-6"><Skeleton className="hidden w-72 md:block" /><div className="flex-1 space-y-4"><Skeleton className="h-9 w-2/3" /><Skeleton className="h-24" /><Skeleton className="h-5 w-4/5" /></div></div>}
    </Dialog>
  );
}

function Actions({ reel, flip }: { reel: ReelDetail; flip: (f: Flag) => void }) {
  const copy = useCopy();
  const link = safeUrl(reel.url);
  const a = "inline-flex min-h-11 items-center gap-2 rounded-lg border px-3.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return <>
    <IconButton label={reel.starred ? "Remove star" : "Star"} shortcut="S" aria-pressed={reel.starred} variant={reel.starred ? "on" : "plain"} onClick={() => flip("starred")}><Star size={18} aria-hidden fill={reel.starred ? "currentColor" : "none"} /></IconButton>
    <IconButton label={reel.archived ? "Move out of archive" : "Archive"} aria-pressed={reel.archived} variant={reel.archived ? "on" : "plain"} onClick={() => flip("archived")}>{reel.archived ? <ArchiveRestore size={18} aria-hidden /> : <Archive size={18} aria-hidden />}</IconButton>
    <Button variant="plain" onClick={() => flip("read")}>{reel.read ? "Mark unread" : "Mark read"}</Button>
    <Button variant="plain" onClick={() => copy(toMarkdown(reel, reel.annotation?.note ?? ""), "Reel")} aria-label="Copy all"><Copy size={16} aria-hidden /><span className="hidden sm:inline">Copy all</span></Button>
    {reel.has_pdf && <a href={api.media(reel.id, "pdf")} target="_blank" rel="noreferrer" className={`${a} border-surface1 bg-mantle text-text hover:bg-surface0`}><FileText size={16} aria-hidden />PDF</a>}
    {link && <a href={link} target="_blank" rel="noopener noreferrer" className={`${a} whitespace-nowrap border-accent bg-accent text-crust hover:bg-accent/90`}><ExternalLink size={16} aria-hidden />Open original</a>}
  </>;
}

function Body({ reel, similar, tab, onTab, onOpen, onTags, onFilter, passage, id }: ReelWindowProps & { reel: ReelDetail; similar: SearchHit[]; tab: TabName; onTab: (t: TabName) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const copy = useCopy();
  const save = useCallback((rid: string, text: string) => api.annotate(rid, { note: text }).then((r) => { forgetReel(rid); return r; }), []);
  const note = useNote(reel.id, reel.annotation?.note ?? "", save, (text) =>
    toast(`Your note for "${reel.title || reel.id}" was not saved.`, { duration: Infinity, action: { label: "Copy note", onClick: () => void copy(text, "Note") } }));
  const playable = !!reel.video_path && !videoFailed;
  const link = safeUrl(reel.url);
  const seek = (seconds: number) => {
    if (!video.current) return;
    video.current.currentTime = seconds;
    void video.current.play()?.catch(() => undefined);
  };
  const facts = [day(reel.timestamp) && `Posted ${day(reel.timestamp)}`, clock(reel.duration) && `${clock(reel.duration)} long`].filter(Boolean).join(", ");
  const unprocessed = !reel.backend && !reel.summary && reel.facts.length === 0;
  const aiActions = <>
    <RerunButton id={reel.id} backend={reel.tokens?.backend ?? reel.backend} onDone={() => { forgetReel(reel.id); toast("Run again finished. The new version is kept as a variant."); }} />
    <Link to="/settings/ai/compare" className="inline-flex min-h-11 items-center rounded-lg border border-surface1 px-3.5 text-sm font-semibold text-text hover:bg-surface0">Compare models</Link>
  </>;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto md:flex md:overflow-hidden">
      <section aria-label="Video" className="shrink-0 space-y-4 bg-mantle p-4 md:w-[300px] md:overflow-y-auto md:p-5 lg:w-[340px]">
        {playable ? <video ref={video} src={api.media(reel.id, "video")} poster={api.media(reel.id, "thumbnail")} controls playsInline preload="metadata" onError={() => setVideoFailed(true)} className="mx-auto max-h-[46vh] w-full rounded-xl bg-crust object-contain md:aspect-[9/16] md:max-h-[560px]" />
          : <EmptyState title="No video saved" actions={link && <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-surface1 px-3.5 text-sm font-semibold text-text hover:bg-surface0"><ExternalLink size={16} aria-hidden />Open original</a>}>
              The text is still here. You can watch it on Instagram.</EmptyState>}
        <div className="space-y-1 text-sm text-subtext">
          {reel.author && <p className="font-semibold text-text">@{reel.author}</p>}
          {facts && <p>{facts}</p>}
          <p className="flex gap-4">{reel.likes !== null && <span className="inline-flex items-center gap-1.5"><Heart size={14} aria-hidden />{reel.likes.toLocaleString()}<span className="sr-only"> likes</span></span>}
            {reel.comments !== null && <span className="inline-flex items-center gap-1.5"><MessageCircle size={14} aria-hidden />{reel.comments.toLocaleString()}<span className="sr-only"> comments</span></span>}</p>
        </div>
      </section>
      <div className="min-w-0 flex-1 md:overflow-y-auto min-[1100px]:flex min-[1100px]:overflow-hidden">
        <section aria-label="Content" className="min-w-0 flex-1 space-y-4 p-4 md:p-6 min-[1100px]:overflow-y-auto">
          <div>{reel.genre && <span className="rounded-md bg-surface0 px-2 py-1 text-sm font-semibold text-text">{reel.genre}</span>}
            <h2 className="mt-2 text-2xl font-bold leading-tight tracking-tight text-text [overflow-wrap:anywhere]">{reel.title || "Untitled reel"}</h2></div>
          {unprocessed && <EmptyState title="Not processed yet" actions={<Button variant="plain" onClick={() => toast("Process now is coming soon: there is no request for one reel yet. Run a sync from Sources.")}>Process now (coming soon)</Button>}>
            No model has read this reel yet.</EmptyState>}
          <ReelTabs reel={reel} tab={tab} onTab={onTab} onSeek={playable ? seek : undefined} onCopy={copy} aiActions={aiActions} passage={reel.id === id ? passage : undefined} />
        </section>
        <aside aria-label="Your notes and tags" className="border-t border-surface0 p-4 md:p-6 min-[1100px]:w-[300px] min-[1100px]:shrink-0 min-[1100px]:overflow-y-auto min-[1100px]:border-l min-[1100px]:border-t-0">
          <ReelSidePanel reel={reel} similar={similar} note={note} onOpen={onOpen} onFilter={onFilter} onTags={(tags) => onTags(reel.id, tags)} />
        </aside>
      </div>
    </div>
  );
}
