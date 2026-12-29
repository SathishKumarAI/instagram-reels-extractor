/**
 * How much a record holds: thin | ok | rich. The level and the counts come from
 * the API (`api/deps.py:quality`); this file only draws them. `ok` is muted so
 * the eye goes to the thin and the rich ones.
 */

const STYLE: Record<string, { label: string; cls: string }> = {
  thin: { label: "thin", cls: "bg-red/15 text-red" },
  ok: { label: "ok", cls: "bg-surface0 text-muted" },
  rich: { label: "rich", cls: "bg-green/15 text-green" },
};

export function QualityBadge({ quality, why, size = "sm" }: { quality?: string; why?: string; size?: "xs" | "sm" }) {
  const s = STYLE[quality ?? ""];
  if (!s) return null;
  const pad = size === "xs" ? "px-1.5 py-0.5 text-sm" : "px-2 py-0.5 text-sm";
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded font-medium font-sans ${pad} ${s.cls}`}
      title={`${s.label} record: ${why ?? ""}`}>
      {s.label}
    </span>
  );
}
