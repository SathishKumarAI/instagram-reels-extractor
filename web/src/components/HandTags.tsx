/**
 * The owner's hand tags: show, add, remove. Stored in annotations.json through
 * `api.annotate`, never on the record, because a re-extraction rewrites
 * `Reel.tags`. Drawn as a dashed outline so a hand tag never reads as a model
 * tag (those are filled `bg-surface0` chips).
 *
 * Does not own the grid filter; ReelsPage passes `onPick` for that.
 */
import { useState } from "react";
import { X } from "lucide-react";
import { api } from "@/lib/api";

export const handTagCls =
  "inline-flex items-center gap-1 rounded border border-dashed border-overlay0 bg-transparent text-text";

export function HandTagChip({ tag, onClick, size = "sm" }: { tag: string; onClick?: () => void; size?: "xs" | "sm" }) {
  const pad = size === "xs" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs";
  return (
    <button type="button" title="your tag" onClick={onClick} className={`${handTagCls} ${pad} hover:border-text`}>
      {tag}
    </button>
  );
}

/** Key it by reel id (`key={id}`): local state starts from `initial` once per reel. */
export function HandTags({ id, initial, onPick, onChange }: {
  id: string;
  initial: string[];
  onPick?: (t: string) => void;
  onChange?: (tags: string[]) => void;   // lets the grid behind the drawer stay current
}) {
  const [tags, setTags] = useState(initial);
  const [draft, setDraft] = useState("");

  // the server cleans (trim, lowercase, 40 chars, 20 max) and returns the stored list
  const save = (next: string[]) =>
    api.annotate(id, { tags: next })
      .then((a) => {
        const stored = (a as { tags?: string[] }).tags ?? next;
        setTags(stored);
        onChange?.(stored);
      })
      .catch(() => {});

  const add = () => {
    const t = draft.trim().toLowerCase();
    setDraft("");
    if (t && !tags.includes(t)) save([...tags, t]);
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 font-sans">
      {tags.map((t) => (
        <span key={t} className={`${handTagCls} px-2 py-0.5 text-xs`}>
          <button type="button" onClick={() => onPick?.(t)} title="your tag">{t}</button>
          <button type="button" aria-label={`remove ${t}`} onClick={() => save(tags.filter((x) => x !== t))}
            className="text-overlay0 hover:text-red">
            <X size={11} />
          </button>
        </span>
      ))}
      <input
        value={draft}
        maxLength={40}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") add(); }}
        onBlur={add}
        placeholder="+ your tag"
        aria-label="add your tag"
        className="w-24 rounded border border-dashed border-surface0 bg-transparent px-2 py-0.5 text-xs text-text outline-none placeholder:text-overlay0 focus:border-overlay0"
      />
    </div>
  );
}
