/** Settings > Privacy (after-privacy). Owner rule: a privacy setting must be enforced
 *  by the server, and the server enforces none of these yet (G29), so each shows
 *  "Coming soon" with the reason and no switch: never drawn as on, never as off. What
 *  is enforced today is said in words: the server answers only this computer, and the
 *  model of each sync decides whether frames and text leave it. Your data: Export
 *  (real, `/api/export.*`) and Delete everything (the dialog; no delete request, G31). */
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { DeleteLibraryDialog, ExportDialog } from "./dialogs";
import { Row, Section, Soon } from "./parts";

export default function PrivacyTab() {
  const [dialog, setDialog] = useState<"" | "export" | "delete">("");
  const [reels, setReels] = useState(0);
  useEffect(() => { api.stats().then((s) => setReels(s.total_reels)).catch(() => setReels(0)); }, []);
  return (
    <div className="max-w-4xl space-y-6">
      <Section title="What other people can see">
        <Row title="Hide thumbnails when the app opens" text="Useful on a shared screen or in public.">
          <Soon why="the server does not keep this setting, so it cannot be enforced (G29). Hide thumbnails on Home, Library and Discover hides them on this device now." />
        </Row>
        <Row title="Lock after 10 minutes" text="Asks for your password when you come back.">
          <Soon why="the server has no lock or password (G29). It answers only this computer (127.0.0.1)." />
        </Row>
      </Section>

      <Section title="What leaves this computer"
        text="Today the model you pick decides this, for each run: a sync on a Claude model sends video frames, the caption and the transcript to Anthropic; a sync on a local model keeps them here. Ask follows extract.text_backend in config.yaml.">
        <Row title="Use an outside AI service" text="Sends the caption and transcript to the provider you choose.">
          <Soon why="the server cannot block outside AI yet (G29). Pick a local model in Import, Sync details, to keep a run here." />
        </Row>
        <Row title="Allow video frames" text="Sends still images only when the text is not enough. Costs more.">
          <Soon why="the server has no switch for frames (G29); the model of each run decides." />
        </Row>
      </Section>

      <Section title="Your data">
        <Row title="Export everything" text="The reels' text in one download: CSV, Markdown or Excel.">
          <Button variant="plain" onClick={() => setDialog("export")}>Export</Button>
        </Row>
        <Row title="Delete everything" text="Removes the library, media and search index. This cannot be undone.">
          <Button variant="danger" onClick={() => setDialog("delete")}>Delete library</Button>
        </Row>
      </Section>
      {dialog === "export" && <ExportDialog onClose={() => setDialog("")} />}
      {dialog === "delete" && <DeleteLibraryDialog reels={reels} onExport={() => setDialog("export")} onClose={() => setDialog("")} />}
    </div>
  );
}
