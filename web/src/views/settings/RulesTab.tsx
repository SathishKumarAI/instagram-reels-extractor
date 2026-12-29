/** Settings > Rules (after-rules): "Coming soon". No request stores, previews or runs
 *  a rule (G31), so the tab says so and points to what tags reels by hand today. */
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/ui/empty-state";
import { Section, SoonButton } from "./parts";

export default function RulesTab() {
  return (
    <div className="space-y-6">
      <Section title="Your rules" text="Rules such as: when a caption has the words seed or sow, add the reel to Gardening.">
        <EmptyState title="Coming soon" actions={<Link to="/library?manage=tags" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">Open Manage tags</Link>}>
          No request stores, previews or runs a rule yet (G31), and the app has no collections of its own (G1). Today you tag reels by hand in the reel window, and rename or merge tags in Manage tags.
        </EmptyState>
      </Section>
      <Section title="New rule">
        <div className="flex flex-wrap gap-2">
          <SoonButton label="Preview matches" why="no request previews a rule (G31)." />
          <SoonButton label="Save rule" why="no request stores a rule (G31)." variant="main" />
        </div>
      </Section>
    </div>
  );
}
