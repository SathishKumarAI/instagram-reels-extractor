/** The Research area: tabs Ask, Compare, Build, Knowledge at `/research/<tab>`. Loaded
 *  on first visit (React.lazy in `App.tsx`). The classic Ask and Knowledge pages stay
 *  at `/research` and `/knowledge`; the header links each to its tab (`nav.ts`). */
import { Navigate, useParams } from "react-router-dom";
import { AreaTabs } from "@/components/shell/AreaTabs";
import AskView from "./AskView";
import BuildView from "./BuildView";
import CompareView from "./CompareView";
import KnowledgeView from "./KnowledgeView";

const TABS = { ask: ["Ask", AskView], compare: ["Compare", CompareView], build: ["Build", BuildView], knowledge: ["Knowledge", KnowledgeView] } as const;
type Tab = keyof typeof TABS;

export default function ResearchPage() {
  const tab = useParams().tab as Tab;
  if (!(tab in TABS)) return <Navigate to="/research/ask" replace />;
  const View = TABS[tab][1];
  return (
    <div className="mx-auto max-w-[1400px] space-y-6 p-4 md:p-8 lg:px-10">
      <AreaTabs label="Research" tabs={(Object.keys(TABS) as Tab[]).map((t) => ({ to: `/research/${t}`, label: TABS[t][0] }))} />
      <View key={tab} />
    </div>
  );
}
