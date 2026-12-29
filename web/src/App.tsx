/** The app shell and the route table. Sidebar, header, the one scroll container
 *  (`main`) and the phone bottom bar are here; the shell parts live in
 *  `components/shell/`. The 13 pages of the earlier design are archived (owner decision
 *  2026-12-28): each old address redirects to its new place, and the page itself opens
 *  at `/archive/<name>` from Settings > Archived pages (`nav.ts` ARCHIVED).
 *  Add a page: a `<Route>` below and an entry in `nav.ts`. */
import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Header } from "@/components/shell/Header";
import { ARCHIVED, redirectFor } from "@/components/shell/nav";
import { BottomBar, Sidebar } from "@/components/shell/Sidebar";
import { Toaster } from "@/components/ui/toaster";
import { CommandPalette } from "@/components/library/CommandPalette";
import { EmptyState } from "@/components/ui/empty-state";
// every page loads on its first visit, so the first page stays small (main chunk under
// 300 kB, U5). One Suspense around the routes shows the Loading line while a page loads.
const HomeView = lazy(() => import("./views/home/HomeView"));
const LibraryPage = lazy(() => import("./views/library/LibraryPage"));
const ResearchPage = lazy(() => import("./views/research/ResearchPage"));
const DiscoverArea = lazy(() => import("./views/discover/DiscoverArea"));
const SettingsArea = lazy(() => import("./views/settings/SettingsArea"));
const SettingsPage = lazy(() => import("./views/SettingsPage"));
const NotFound = lazy(() => import("./views/SettingsPage").then((m) => ({ default: m.NotFound })));
// the 13 archived pages (nav.ts ARCHIVED), each at /archive/<name>
const ARCHIVE: Record<string, ReturnType<typeof lazy>> = {
  home: lazy(() => import("./views/archive/HomePage")),
  reels: lazy(() => import("./views/archive/ReelsPage")),
  reader: lazy(() => import("./views/archive/ReaderPage")),
  tags: lazy(() => import("./views/archive/TagsPage")),
  table: lazy(() => import("./views/archive/TablePage")),
  board: lazy(() => import("./views/archive/KanbanPage")),
  search: lazy(() => import("./views/archive/SearchPage")),
  research: lazy(() => import("./views/archive/ResearchChat")),
  knowledge: lazy(() => import("./views/archive/KnowledgePage")),
  discover: lazy(() => import("./views/archive/DiscoverPage")),
  sources: lazy(() => import("./views/archive/SourcesPage")),
  sync: lazy(() => import("./views/archive/SyncPage")),
  compare: lazy(() => import("./views/archive/ComparePage")),
};
const loading = <EmptyState kind="loading" className="p-8">Loading</EmptyState>;

// dev only: the parts gallery. vite build sets DEV false, so the route and its chunk are dropped
const DevParts = import.meta.env.DEV ? lazy(() => import("./views/DevParts")) : null;

function Redirect({ from }: { from: string }) {
  const { search } = useLocation();
  return <Navigate to={redirectFor(from, search)} replace />;
}

export default function App() {
  return (
    <div className="flex h-full overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        {/* the only scroll container: pages must not scroll the document */}
        <main className="relative min-h-0 flex-1 overflow-y-auto">
          <Suspense fallback={loading}>
          <Routes>
            {/* the new design */}
            <Route path="/" element={<HomeView />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/research/:tab" element={<ResearchPage />} />
            <Route path="/discover/:tab" element={<DiscoverArea />} />
            <Route path="/settings/:tab" element={<SettingsArea />} />
            <Route path="/settings/:tab/:id" element={<SettingsArea />} />
            <Route path="/settings" element={<SettingsPage />} />
            {/* the old addresses redirect to the new places (nav.ts redirectFor, UI_PLAN Q4) */}
            {ARCHIVED.map((a) => <Route key={a.old} path={a.old} element={<Redirect from={a.old} />} />)}
            {/* the back door: Settings > Archived pages */}
            {ARCHIVED.map((a) => { const Page = ARCHIVE[a.name]; return <Route key={a.to} path={a.to} element={<Page />} />; })}
            {DevParts && <Route path="/dev/parts" element={<DevParts />} />}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </main>
        <BottomBar />
      </div>
      <Toaster />
      <CommandPalette />
    </div>
  );
}
