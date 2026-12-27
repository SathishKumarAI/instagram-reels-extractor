/** Settings > Storage (after-storage). The free space on the library's disk is real
 *  (`GET /api/health` disk check). Backups are made by the command line
 *  (`reels-scrap backup`, docs/BACKUP.md) and no request lists them, so the backup
 *  status is "Coming soon"; so are removing videos, models and the trash (G31, G6). */
import { Section, Soon, SoonButton } from "./parts";
import { HealthChecks } from "./AiTab";

export default function StorageTab() {
  return (
    <div className="space-y-6">
      <Section title="Space on this computer" text="How much room the library's disk has left. The size of the library itself is not served yet (G31).">
        <HealthChecks only={["disk"]} />
      </Section>
      <Section title="Remove videos, keep the text" text="Text, notes and tags stay; the video and pictures go.">
        <div className="flex flex-wrap gap-2">
          <SoonButton label="Choose videos to remove" why="no request lists or removes videos (G31)." />
          <SoonButton label="Manage models" why="no request lists the local models' size and use (G28)." />
          <SoonButton label="Open trash" why="there is no trash yet; no request deletes a reel (G6)." />
        </div>
      </Section>
      <Section title="Backups">
        <Soon why="backups are made from the command line (reels-scrap backup, with --list to see them); the app has no request that lists, makes or restores one (G31)." />
        <div className="mt-3 flex flex-wrap gap-2">
          <SoonButton label="Back up now" why="no request makes a backup (G31). Run reels-scrap backup." />
          <SoonButton label="Restore a backup" why="no request restores a backup (G31)." />
        </div>
      </Section>
    </div>
  );
}
