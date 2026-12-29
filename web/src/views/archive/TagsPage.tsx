import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, type TagRow } from "@/lib/api";
import { CollectionLegend, TagChip } from "@/components/TagChip";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { ConfirmDialog, TextDialog } from "@/components/ui/text-dialog";

type Sort = "count" | "alpha";

// `onPick`: what a tag click does outside edit mode; the classic page opens /reels?tag=
export default function TagsPage({ onPick }: { onPick?: (tag: string) => void } = {}) {
  const [tags, setTags] = useState<TagRow[]>([]);
  const [edit, setEdit] = useState(false);
  const [msg, setMsg] = useState("");
  const [filter, setFilter] = useState("");        // collection filter, "" = all
  const [sort, setSort] = useState<Sort>("count");
  const [editing, setEditing] = useState<string | null>(null);              // tag in the rename dialog
  const [pending, setPending] = useState<{ from: string; to: string } | null>(null); // awaits confirm
  const nav = useNavigate();

  const load = () => api.tags().then(setTags).catch(() => setTags([]));
  useEffect(() => { load(); }, []);

  // collections ordered by how many tags they own — the legend reads top-down
  const collections = useMemo(() => {
    const c: Record<string, number> = {};
    for (const t of tags) for (const col of t.collections) c[col.name] = (c[col.name] ?? 0) + 1;
    return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([n]) => n);
  }, [tags]);

  const shown = useMemo(() => {
    const rows = filter ? tags.filter((t) => t.collections.some((c) => c.name === filter)) : tags;
    return [...rows].sort((a, b) =>
      sort === "alpha" ? a.tag.localeCompare(b.tag) : b.count - a.count || a.tag.localeCompare(b.tag),
    );
  }, [tags, filter, sort]);

  const onTag = (t: string) => {
    if (!edit) { if (onPick) onPick(t); else nav(`/reels?tag=${encodeURIComponent(t)}`); return; }
    setEditing(t);
  };

  const send = async (from: string, to: string) => {
    setPending(null);
    const r = await api.renameTag(from, to).catch(() => null);
    if (r) { setMsg(`#${from} → ${to || "(deleted)"} · ${r.reels_updated} reels`); load(); }
  };

  // the API trims and lowercases too; doing it here lets us spot a merge before sending
  const onRename = (from: string, raw: string) => {
    setEditing(null);
    const to = raw.trim().toLowerCase();
    if (to === from) return;
    // a delete or a merge rewrites every reel that has the tag and cannot be undone: ask first
    if (!to || tags.some((x) => x.tag === to)) setPending({ from, to });
    else send(from, to);
  };
  const reelsWith = (t: string) => tags.find((x) => x.tag === t)?.count ?? 0;

  return (
    <div className="p-6">
      {editing && (
        <TextDialog
          title={`Rename #${editing}`}
          label="New name (an existing tag merges, empty deletes)"
          initial={editing}
          allowEmpty
          onSave={(v) => onRename(editing, v)}
          onCancel={() => setEditing(null)}
        />
      )}
      {pending && (
        <ConfirmDialog
          title={pending.to ? `Merge #${pending.from} into #${pending.to}?` : `Delete #${pending.from}?`}
          confirmLabel={pending.to ? "Merge" : "Delete"}
          onConfirm={() => send(pending.from, pending.to)}
          onCancel={() => setPending(null)}
        >
          This changes {reelsWith(pending.from)} reels.{" "}
          {pending.to
            ? `#${pending.from} is removed from each and #${pending.to} is added where it is missing.`
            : `#${pending.from} is removed from each of them.`}{" "}
          It cannot be undone.
        </ConfirmDialog>
      )}
      {/* orient */}
      <PageHeader
        subtitle={<>
          {shown.length} of {tags.length} tags ·{" "}
          {edit ? "click a tag to rename, merge or delete it across every reel." : "click to filter reels."}{" "}
          Colour = the collection a tag mostly lives in; a split rail means it spans two.
        </>}
        actions={
          <button
            onClick={() => setEdit((e) => !e)}
            className={`rounded-md px-3 py-1 text-sm ${
              edit ? "bg-accent text-crust" : "bg-surface0 text-subtext hover:text-text"
            }`}
          >
            {edit ? "Done" : "Edit tags"}
          </button>
        }
      />
      <div className="mb-4"><CollectionLegend names={collections} /></div>

      {/* act */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">all collections</option>
          {collections.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="count">most used</option>
          <option value="alpha">A→Z</option>
        </Select>
      </div>
      {msg && <p className="mb-3 text-sm text-green">{msg}</p>}

      {/* review */}
      <div className="flex flex-wrap gap-2">
        {shown.map((t) => (
          <TagChip
            key={t.tag}
            tag={t.tag}
            count={t.count}
            collections={t.collections}
            size="md"
            onClick={() => onTag(t.tag)}
          />
        ))}
        {shown.length === 0 && (
          <EmptyState>
            {tags.length ? "No tags in that collection." : "No tags yet — run a sync with vision on."}
          </EmptyState>
        )}
      </div>
    </div>
  );
}
