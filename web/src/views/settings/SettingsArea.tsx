/** The Settings area: one tab per address, `/settings/<tab>` (`tabs.ts`). Loaded on
 *  first visit (React.lazy in `App.tsx`). `/settings` itself is the Classic pages list
 *  (`../SettingsPage.tsx`) with the same tab row. The classic Sources, Sync and Compare
 *  pages stay at their addresses; Import and AI show the same parts. */
import { Navigate, useParams } from "react-router-dom";
import { AreaTabs } from "@/components/shell/AreaTabs";
import { settingsLinks, type SettingsTab } from "./tabs";
import ImportTab from "./ImportTab";
import AiTab from "./AiTab";
import RulesTab from "./RulesTab";
import StorageTab from "./StorageTab";
import PrivacyTab from "./PrivacyTab";
import AppearanceTab from "./AppearanceTab";

const TABS: Record<SettingsTab, () => JSX.Element> = {
  import: ImportTab, ai: AiTab, rules: RulesTab, storage: StorageTab, privacy: PrivacyTab, appearance: AppearanceTab,
};

export default function SettingsArea() {
  const tab = useParams().tab as SettingsTab;
  if (!(tab in TABS)) return <Navigate to="/settings/import" replace />;
  const View = TABS[tab];
  return (
    <div className="mx-auto max-w-[1400px] space-y-6 p-4 md:p-8 lg:px-10">
      <AreaTabs label="Settings" tabs={settingsLinks} />
      <View key={tab} />
    </div>
  );
}
