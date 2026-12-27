/** The sidebar's version chip and its "What's new" dialog.
 *  Owns drawing one CHANGELOG.md section. The parsing is `src/reels_scrap/changelog.py`,
 *  served by `GET /api/version`; the changelog is the only source, so they cannot drift. */
import { useEffect, useRef, useState } from "react";
import { api, type VersionInfo } from "@/lib/api";
import { Sparkles, X } from "lucide-react";

export function WhatsNew() {
  const [info, setInfo] = useState<VersionInfo | null>(null);
  const [open, setOpen] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => { api.version().then(setInfo).catch(() => setInfo(null)); }, []);
  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!info) return null;
  const log = info.changelog;
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={!log}
        className="mt-1 inline-flex items-center gap-1 rounded-md bg-surface0 px-1.5 py-0.5 text-xs text-subtext hover:text-text disabled:cursor-default"
        aria-label={`Version ${info.version}${log ? ", what's new" : ""}`}
      >
        <Sparkles size={11} /> v{info.version}
      </button>
      {open && log && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-crust/60 p-4"
          onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="whatsnew-title"
            className="my-8 w-full max-w-2xl rounded-xl border border-surface0 bg-base p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h2 id="whatsnew-title" className="text-lg font-semibold text-text">What's new in v{log.version}</h2>
                {log.date && <div className="text-xs text-overlay0">{log.date}</div>}
              </div>
              <button ref={closeBtn} onClick={() => setOpen(false)} aria-label="Close"
                className="rounded-md p-1 text-subtext hover:bg-surface0 hover:text-text">
                <X size={16} />
              </button>
            </div>
            {log.intro.map((p, i) => <p key={i} className="mb-2 text-sm text-subtext">{p}</p>)}
            {log.sections.map((s) => (
              <section key={s.title} className="mt-4">
                <h3 className="mb-1 text-sm font-medium text-text">{s.title}</h3>
                <table className="w-full text-left text-sm">
                  <tbody>
                    {s.rows.map((r, i) => (
                      <tr key={i} className="border-t border-surface0 align-top">
                        <td className="w-1/4 py-1.5 pr-3 text-xs font-medium text-subtext">{r[0]}</td>
                        <td className="py-1.5 text-xs text-text">{r.slice(1).join(" · ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {s.text.map((p, i) => <p key={i} className="mt-1 text-xs text-overlay0">{p}</p>)}
              </section>
            ))}
            <p className="mt-4 text-xs text-overlay0">From CHANGELOG.md in the repo.</p>
          </div>
        </div>
      )}
    </>
  );
}
