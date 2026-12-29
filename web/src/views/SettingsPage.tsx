/** `/settings`, the menu's Settings: the tab row of the Settings area (`settings/tabs.ts`;
 *  each tab is its own address, `settings/SettingsArea.tsx`), then "Archived pages", the
 *  back door to the 13 pages of the earlier design at `/archive/<name>` (`nav.ts` ARCHIVED;
 *  owner decision 2026-12-28), each with its new place and what it still does that the
 *  new place does not. Also the not-found page. Owns no setting itself. */
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/ui/page-header";
import { AreaTabs } from "@/components/shell/AreaTabs";
import { ARCHIVED, ARCHIVED_ON } from "@/components/shell/nav";
import { settingsLinks } from "./settings/tabs";

const LINK = "flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-semibold text-text hover:bg-surface0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";
const INLINE = "font-semibold text-accent underline underline-offset-4";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 md:p-10">
      <AreaTabs label="Settings" tabs={settingsLinks} />
      <PageHeader subtitle="Choose a tab above: Import and sync, AI, Rules, Storage, Privacy, Usage (tokens and cost) and Appearance (with the theme). Below are the archived pages of the earlier design." />
      <section aria-labelledby="archived">
        <h2 id="archived" className="mb-2 text-lg font-semibold text-text">Archived pages</h2>
        <p className="mb-3 text-sm text-subtext">The pages of the earlier design. Their old addresses now open the new places; the pages themselves stay here.</p>
        <ul className="divide-y divide-surface0 rounded-xl border border-surface0 bg-mantle">
          {ARCHIVED.map(({ to, label, icon: Icon, next, keeps }) => (
            <li key={to} className="p-1">
              <Link to={to} className={LINK}>
                <Icon size={18} aria-hidden className="shrink-0" />
                {label}
                <span className="text-sm font-normal text-subtext">{to}</span>
              </Link>
              <p className="px-3 pb-2 text-sm text-subtext">
                Archived {ARCHIVED_ON}. Use <Link to={next.to} className={INLINE}>{next.label}</Link> instead.
                {keeps && <> Still here only: {keeps}.</>}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="p-4 md:p-10">
      <p className="mb-3 text-text">There is no page at this address.</p>
      <Link to="/" className={`${LINK} inline-flex border border-surface1`}>Go to Home</Link>
    </div>
  );
}
