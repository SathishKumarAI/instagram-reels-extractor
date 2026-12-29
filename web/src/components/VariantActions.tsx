/**
 * The reader's two write actions on a record's model arms:
 * - RerunButton: run the one other model over this reel (POST /compare). A busy
 *   GPU comes back as a 409 with the reason, shown inline.
 * - PromoteButton: make a stored variant the primary record (POST /promote).
 *   The old primary is kept as a variant, so this is reversible.
 * Both call `onDone` so the reader re-fetches. Owns no reel state itself.
 */
import { useState } from "react";
import { api } from "@/lib/api";

const btn = "rounded border border-surface0 px-2 py-0.5 font-sans text-sm text-subtext hover:border-mauve hover:text-accent disabled:opacity-50";

/** The arm to compare against: local records re-run on Claude, everything else on local. */
export const otherBackend = (backend: string) => (backend === "local" ? "claude-cli" : "local");

function useAction(run: () => Promise<unknown>, onDone: () => void) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const go = () => {
    setBusy(true); setErr("");
    run().then(onDone)
      .catch((e: Error) => setErr(e.message))
      .finally(() => setBusy(false));
  };
  return { busy, err, go };
}

export function RerunButton({ id, backend, onDone }: { id: string; backend: string; onDone: () => void }) {
  const other = otherBackend(backend);
  // a failed model comes back as HTTP 200 with `errors[model]` (compare.py), not as an HTTP error
  const a = useAction(() => api.compare(id, [other]).then((r) => { if (r.errors?.[other]) throw new Error(r.errors[other]); }), onDone);
  return (
    <span className="inline-flex items-center gap-2">
      <button className={btn} disabled={a.busy} onClick={a.go}
        title={`run ${other} over this reel and store it as a variant; the record itself does not change`}>
        {a.busy ? `Running ${other}...` : `Re-run on ${other}`}
      </button>
      {a.err && <span role="alert" className="font-sans text-sm text-red">{a.err}</span>}
    </span>
  );
}

export function PromoteButton({ id, variant, onDone }: { id: string; variant: string; onDone: () => void }) {
  const a = useAction(() => api.promote(id, variant), onDone);
  return (
    <span className="inline-flex items-center gap-2">
      <button className={btn} disabled={a.busy} onClick={a.go} aria-label={`Use the ${variant} version`}
        title={`make ${variant} the record; the current one is kept as a variant`}>
        Use this version
      </button>
      {a.err && <span role="alert" className="font-sans text-sm text-red">{a.err}</span>}
    </span>
  );
}
