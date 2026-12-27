/** The Discover area: tabs For you, Try it list and From Instagram at `/discover/<tab>`
 *  (Q6: the harvest is its own tab because it makes Instagram requests). Loaded on first
 *  visit (React.lazy in `App.tsx`). From Instagram is the archived Discover page itself
 *  (`../archive/DiscoverPage.tsx`), so the harvest behaves exactly as it did. */
import { Navigate, useParams } from "react-router-dom";
import { AreaTabs } from "@/components/shell/AreaTabs";
import DiscoverPage from "../archive/DiscoverPage";
import ForYou from "./ForYou";
import TryIt from "./TryIt";

const TABS = { "for-you": ["For you", ForYou], "try-it": ["Try it list", TryIt], instagram: ["From Instagram", DiscoverPage] } as const;
type Tab = keyof typeof TABS;

export default function DiscoverArea() {
  const tab = useParams().tab as Tab;
  if (!(tab in TABS)) return <Navigate to="/discover/for-you" replace />;
  const View = TABS[tab][1];
  return (
    <div className="mx-auto max-w-[1400px] space-y-6 p-4 md:p-8 lg:px-10">
      <AreaTabs label="Discover" tabs={(Object.keys(TABS) as Tab[]).map((t) => ({ to: `/discover/${t}`, label: TABS[t][0] }))} />
      <View key={tab} />
    </div>
  );
}
