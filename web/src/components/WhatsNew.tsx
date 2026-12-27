/** The header's version chip and its "What's new" dialog.
 *  Owns drawing one CHANGELOG.md section. The parsing is `src/reels_scrap/changelog.py`,
 *  served by `GET /api/version`; the changelog is the only source, so they cannot drift. */
import { useEffect, useState } from "react";
import { api, type VersionInfo } from "@/lib/api";
import { Dialog } from "@/components/ui/dialog";
import { Sparkles, X } from "lucide-react";

export function WhatsNew() {
  const [info, setInfo] = useState<VersionInfo | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => { api.version().then(setInfo).catch(() => setInfo(null)); }, []);

  if (!info) return null;
  const log = info.changelog;
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={!log}
        className="inline-flex shrink-0 items-center gap-1 rounded-md bg-surface0 px-1.5 py-0.5 text-sm text-subtext hover:text-text disabled:cursor-default"
        aria-label={`Version ${info.version}${log ? ", what's new" : ""}`}
      >
        <Sparkles size={11} /> v{info.version}
      </button>
      {open && log && (
        <Dialog labelledBy="whatsnew-title" onClose={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-crust/60 p-4"
          panelClassName="my-8 w-full max-w-2xl rounded-xl border border-surface0 bg-base p-5 shadow-xl">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h2 id="whatsnew-title" className="text-lg font-semibold text-text">What's new in v{log.version}</h2>
                {log.date && <div className="text-sm text-muted">{log.date}</div>}
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close"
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
                        <td className="w-1/4 py-1.5 pr-3 text-sm font-medium text-subtext">{r[0]}</td>
                        <td className="py-1.5 text-sm text-text">{r.slice(1).join(" · ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {s.text.map((p, i) => <p key={i} className="mt-1 text-sm text-muted">{p}</p>)}
              </section>
            ))}
            <p className="mt-4 text-sm text-muted">From CHANGELOG.md in the repo.</p>
        </Dialog>
      )}
    </>
  );
}
