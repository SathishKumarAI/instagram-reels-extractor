import { useEffect, useRef, useState } from "react";
import { api, type Source } from "@/lib/api";
import { ModelSelect, useProfiles } from "@/components/ModelSelect";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { Download, Link2, Play, Plus, RefreshCw, Upload } from "lucide-react";

/** The classic Sources page. Settings > Import (`settings/ImportTab.tsx`) shows its
 *  QuickAddReel and ImportExport cards, and the page itself with `backend` set: then
 *  only the add form and the list, whose Sync uses that model. The model chosen in Sync
 *  now is also the model of each source's own Sync (COD-748). */
function SyncPanel({ backend, setBackend }: { backend: string; setBackend: (b: string) => void }) {
  const profiles = useProfiles();
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<string>("");
  const poll = useRef<ReturnType<typeof setInterval> | null>(null);

  // resume the status view if a sync is already running (e.g. after a refresh)
  useEffect(() => {
    api.syncStatus().then((s) => { if (s.running) { setRunning(true); watch(); } }).catch(() => {});
    return () => { if (poll.current) clearInterval(poll.current); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const watch = () => {
    if (poll.current) clearInterval(poll.current);
    poll.current = setInterval(async () => {
      try {
        const s = await api.syncStatus();
        if (!s.running) {
          clearInterval(poll.current!); poll.current = null; setRunning(false);
          setStatus(s.error ? `failed: ${s.error}` : `done — ${s.ingested} new reel(s) across ${s.sources} source(s)`);
        } else {
          setStatus(`syncing via ${s.backend}…`);
        }
      } catch { /* keep polling */ }
    }, 2000);
  };

  const start = async () => {
    setStatus(""); setRunning(true);
    try {
      await api.sync(backend);
      setStatus(`started via ${backend}…`);
      watch();
    } catch (e) {
      setRunning(false);
      setStatus(e instanceof Error ? e.message : "failed to start");
    }
  };


  return (
    <Card className="mb-4">
      <CardContent className="space-y-3 pt-5">
        <div className="flex items-center gap-2 text-sm font-medium text-text">
          <RefreshCw size={16} /> Sync now — pull latest reels
        </div>
        <div className="text-xs text-muted">Model for this run:</div>
        <ModelSelect value={backend} onChange={setBackend} profiles={profiles} disabled={running} />
        <div className="flex items-center gap-3">
          <Button onClick={start} disabled={running}>
            <Play size={14} /> {running ? "Syncing…" : "Sync now"}
          </Button>
          {status && <span className="text-xs text-muted">{status}</span>}
        </div>
      </CardContent>
    </Card>
  );
}

export function QuickAddReel() {
  const [url, setUrl] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState(false);
  const go = async () => {
    if (!url.trim()) return;
    setBusy(true); setMsg(""); setErr(false);
    try {
      const r = await api.ingestUrl(url.trim());
      setMsg(r.note); setUrl("");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "failed"); setErr(true);
    } finally { setBusy(false); }
  };
  return (
    <Card className="mb-4">
      <CardContent className="space-y-2 pt-5">
        <div className="flex items-center gap-2 text-sm font-medium text-text">
          <Download size={16} /> Quick-add one reel
        </div>
        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="https://www.instagram.com/reel/…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && go()}
            className="max-w-md"
          />
          <Button onClick={go} disabled={busy || !url.trim()}>{busy ? "Adding…" : "Add"}</Button>
        </div>
        {msg && <p role={err ? "alert" : undefined} className={`text-xs ${err ? "text-red" : "text-muted"}`}>{msg}</p>}
      </CardContent>
    </Card>
  );
}

export function ImportExport() {
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState(false);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true); setMsg(""); setErr(false);
    try {
      setMsg((await api.importExport(file)).note);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "failed"); setErr(true);
    } finally { setBusy(false); }
  };
  return (
    <Card className="mb-4">
      <CardContent className="space-y-2 pt-5">
        <div className="flex items-center gap-2 text-sm font-medium text-text">
          <Upload size={16} /> Import saved reels, no login
        </div>
        <p className="text-xs text-muted">
          In Instagram: Accounts Centre, Your information and permissions, Download your
          information. Pick Saved, format JSON. Upload the ZIP you get by email.
        </p>
        <label className="inline-block">
          <input
            type="file"
            accept=".zip,.json,application/zip,application/json"
            disabled={busy}
            onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }}
            className="text-xs text-muted file:mr-3 file:rounded-md file:border-0 file:bg-surface0 file:px-3 file:py-1.5 file:text-text"
            aria-label="Instagram data export file"
          />
        </label>
        {busy && <p className="text-xs text-muted">Reading export…</p>}
        {msg && <p role={err ? "alert" : undefined} className={`text-xs ${err ? "text-red" : "text-muted"}`}>{msg}</p>}
      </CardContent>
    </Card>
  );
}

export default function SourcesPage({ backend: chosen }: { backend?: string } = {}) {
  const [own, setOwn] = useState("claude-cli");
  const backend = chosen ?? own;
  const [sources, setSources] = useState<Source[]>([]);
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState("collection");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const load = () => api.sources().then(setSources).catch(() => setSources([]));
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!url.trim()) return;
    setBusy(true); setErr("");
    try {
      await api.addSource(url.trim(), name.trim(), type);
      setUrl(""); setName("");
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "failed to add");
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (s: Source) => {
    await api.toggleSource(s.name).catch(() => {});
    load();
  };

  const [syncing, setSyncing] = useState("");
  const [syncMsg, setSyncMsg] = useState<Record<string, string>>({});
  const syncOne = async (name: string) => {
    setSyncing(name);
    setSyncMsg((m) => ({ ...m, [name]: "starting…" }));
    try {
      await api.sync(backend, [name]);
      const poll = setInterval(async () => {
        try {
          const st = await api.syncStatus();
          if (!st.running) {
            clearInterval(poll);
            setSyncing("");
            setSyncMsg((m) => ({ ...m, [name]: st.error ? `failed: ${st.error}` : `+${st.ingested} new` }));
            load();
          }
        } catch { /* keep polling */ }
      }, 2000);
    } catch (e) {
      setSyncing("");
      setSyncMsg((m) => ({ ...m, [name]: e instanceof Error ? e.message : "failed" }));
    }
  };

  return (
    <div className={chosen ? "" : "p-6"}>
      {/* in Settings > Import (`chosen` set) these four live in their own cards */}
      {!chosen && <>
      <PageHeader subtitle={<>
        Instagram saved-collection URLs to pull from. Saved to{" "}
        <code className="rounded bg-surface0 px-1">sources.json</code> — every{" "}
        <code className="rounded bg-surface0 px-1">reels-scrap sync</code> fetches the latest
        reels from each enabled source, deduped.
      </>} />

      {/* sync now with backend choice */}
      <SyncPanel backend={own} setBackend={setOwn} />

      {/* quick-add single reel */}
      <QuickAddReel />
      <ImportExport />
      </>}

      {/* add form */}
      <Card className="mb-6">
        <CardContent className="space-y-3 pt-5">
          <div className="flex items-center gap-2 text-sm font-medium text-text">
            <Plus size={16} /> Add a source
          </div>
          <Input
            placeholder="https://www.instagram.com/<you>/saved/<name>/<id>/"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <div className="flex flex-wrap gap-2">
            <Input
              placeholder="name (optional — auto from URL)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="max-w-xs"
            />
            <Select
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="collection">collection (reel)</option>
              <option value="saved">saved (reel)</option>
              <option value="urls">urls file (reel)</option>
              <option value="rss">rss / atom (text)</option>
              <option value="arxiv">arxiv (text)</option>
              <option value="github">github releases (text)</option>
            </Select>
            <Button onClick={add} disabled={busy || !url.trim()}>
              {busy ? "Saving…" : "Save"}
            </Button>
          </div>
          {err && <p className="text-sm text-red">{err}</p>}
        </CardContent>
      </Card>

      {/* list */}
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm text-muted">{sources.length} registered</div>
        <Button variant="ghost" size="icon" onClick={load} aria-label="Reload sources"><RefreshCw size={16} /></Button>
      </div>
      <div className="space-y-2">
        {sources.map((s) => (
          <Card key={s.name}>
            <CardContent className="flex items-center gap-3 py-3">
              <Link2 size={16} className="shrink-0 text-muted" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-text">{s.name}</span>
                  <Badge variant="genre">{s.type}</Badge>
                  {s.reels != null && (
                    <span className="text-xs text-muted">{s.reels} reels</span>
                  )}
                  {s.last_run && (
                    <span className="text-xs text-muted">· synced {s.last_run}</span>
                  )}
                </div>
                <div className="truncate text-xs text-muted">{s.url}</div>
              </div>
              {syncMsg[s.name] && (
                <span className="shrink-0 text-xs text-muted">{syncMsg[s.name]}</span>
              )}
              <Button
                variant="ghost"
                size="sm"
                disabled={!!syncing}
                onClick={() => syncOne(s.name)}
                title="Sync just this source"
              >
                <Play size={13} /> {syncing === s.name ? "Syncing…" : "Sync"}
              </Button>
              <Button
                variant={s.enabled ? "default" : "ghost"}
                size="sm"
                onClick={() => toggle(s)}
              >
                {s.enabled ? "Enabled" : "Disabled"}
              </Button>
            </CardContent>
          </Card>
        ))}
        {sources.length === 0 && (
          <EmptyState>No sources yet. Add a saved-collection URL above.</EmptyState>
        )}
      </div>
    </div>
  );
}
