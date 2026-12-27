/** Settings until U4 builds its 7 tabs. Its first section is "Classic pages": every
 *  old page at its old address (`nav.ts` CLASSIC; owner decision 2026-12-28, old pages
 *  stay for good next to the new design), with its new place when there is one. Also
 *  the not-found page. Owns no setting itself. */
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/ui/page-header";
import { CLASSIC } from "@/components/shell/nav";

const LINK = "flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-semibold text-text hover:bg-surface0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl p-4 md:p-10">
      <PageHeader subtitle="The theme is in the bar at the top. Import, AI, Usage and Appearance come as Settings tabs in U4; until then the classic Sources, Sync and Compare pages do that work." />
      <section aria-labelledby="classic">
        <h2 id="classic" className="mb-2 text-lg font-semibold text-text">Classic pages</h2>
        <p className="mb-3 text-sm text-subtext">Every page of the earlier design, at its old address. They stay next to the new design.</p>
        <ul className="divide-y divide-surface0 rounded-xl border border-surface0 bg-mantle">
          {CLASSIC.map(({ to, label, icon: Icon, next }) => (
            <li key={to} className="flex flex-wrap items-center gap-x-3 p-1">
              <Link to={to} className={`${LINK} flex-1`}>
                <Icon size={18} aria-hidden className="shrink-0" />
                {label}
                <span className="text-sm font-normal text-subtext">{to}</span>
              </Link>
              {next && <Link to={next.to} className="min-h-11 px-3 py-3 text-sm font-semibold text-accent underline underline-offset-4">New: {next.label}</Link>}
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
