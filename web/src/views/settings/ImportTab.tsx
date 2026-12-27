/** Settings > Import (after-import): everything the classic Sources and Sync pages do,
 *  from their own parts, so the two places can never drift: Paste a link, Instagram
 *  export, saved lists (the Sources page with `backend` set: add, switch on or off,
 *  sync one), and Sync details (Sync now
 *  with the model, stages, live log, per-source table, needs attention with Retry and
 *  Dismiss). One model choice serves Sync now and each list's Sync (COD-748). Import
 *  preview, history, own files, automatic sync and clean up are "Coming soon". */
import { useState } from "react";
import { Link } from "react-router-dom";
import { Switch } from "@/components/ui/controls";
import SourcesPage, { ImportExport, QuickAddReel } from "../SourcesPage";
import SyncPage from "../SyncPage";
import { Row, Section, Soon, SoonButton } from "./parts";

const CLASSIC = "text-sm font-semibold text-accent underline underline-offset-4";

export default function ImportTab() {
  const model = useState("claude-cli");
  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-3 [&>*]:mb-0">
        <QuickAddReel />
        <ImportExport />
        <Section title="Your own files" text="Add videos you own or may use.">
          <div className="flex flex-wrap gap-2">
            <SoonButton label="Upload files" why="the server takes Instagram links and the Instagram export only (G26)." />
            <SoonButton label="Set up phone sharing" why="there is no sharing address for a phone yet (G26)." />
          </div>
        </Section>
      </div>

      <Section title="Ready to import and history" text="A count and a list before anything is added, and each import with Pause, Retry and Cancel.">
        <Soon why="the server adds a pasted link or an export at once and keeps no import jobs, so there is nothing to preview or list (G26). Each sync's result is in Sync details below." />
      </Section>

      <Section title="Saved lists" text={<>The Instagram collections and feeds each sync reads. A list's own Sync uses the model chosen in Sync details. Same as the <Link className={CLASSIC} to="/sources">classic Sources page</Link>.</>}>
        <SourcesPage backend={model[0]} />
      </Section>

      <Section title="Sync details" actions={<Link className={`${CLASSIC} inline-flex min-h-11 items-center`} to="/sync">Open the classic Sync page</Link>}>
        <SyncPage model={model} />
      </Section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Automatic sync" text="Instagram's terms may not allow this, and your account could be limited. Only on your own computer.">
          <Row title="Sync on a schedule">
            <Switch label="Automatic sync" checked={false} disabled onChange={() => {}} />
          </Row>
          <Soon why="the server has no schedule; a sync runs only when you press Sync now or run it from the command line." />
          <div className="mt-3"><SoonButton label="Sync settings" why="the server has no schedule to set." /></div>
        </Section>
        <Section title="Clean up" text="Nothing is deleted without your choice.">
          <div className="flex flex-wrap gap-2">
            <SoonButton label="Review duplicates" why="no request finds duplicate reels yet (G27)." />
            <SoonButton label="Review links" why="no request checks for links that no longer work (G27)." />
          </div>
        </Section>
      </div>
    </div>
  );
}
