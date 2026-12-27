/** The Settings area: one tab per address, `/settings/<tab>` (`tabs.ts`). Loaded on
 *  first visit (React.lazy in `App.tsx`). `/settings` itself is the Archived pages list
 *  (`../SettingsPage.tsx`) with the same tab row. Import and AI show the archived
 *  Sources, Sync and Compare pages' own parts (`../archive/`); `/compare` redirects to
 *  `/settings/ai/compare`, the AI tab scrolled to Compare models. */
import { Navigate, useParams } from "react-router-dom";
import { AreaTabs } from "@/components/shell/AreaTabs";
import { settingsLinks, type SettingsTab } from "./tabs";
import ImportTab from "./ImportTab";
import AiTab from "./AiTab";
import RulesTab from "./RulesTab";
import StorageTab from "./StorageTab";
import PrivacyTab from "./PrivacyTab";
import AppearanceTab from "./AppearanceTab";
import UsageTab from "./UsageTab";
import ReelUsage from "./ReelUsage";

const TABS: Record<SettingsTab, () => JSX.Element> = {
  import: ImportTab, ai: AiTab, rules: RulesTab, storage: StorageTab, privacy: PrivacyTab, usage: UsageTab, appearance: AppearanceTab,
};

export default function SettingsArea() {
  const { tab, id } = useParams() as { tab: SettingsTab; id?: string };
  if (!(tab in TABS) || (id && tab !== "usage" && !(tab === "ai" && id === "compare"))) return <Navigate to="/settings/import" replace />;
  // `/settings/usage/<id>`: one reel's processing page, under the Usage tab
  const View = id && tab === "usage" ? ReelUsage : TABS[tab];
  return (
    <div className="mx-auto max-w-[1400px] space-y-6 p-4 md:p-8 lg:px-10">
      <AreaTabs label="Settings" tabs={settingsLinks} />
      <View key={tab + (id ?? "")} />
    </div>
  );
}
