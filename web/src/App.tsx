/** The app shell and the route table. Sidebar, header, the one scroll container
 *  (`main`) and the phone bottom bar are here; the shell parts live in
 *  `components/shell/`. The new design has new addresses; every old page keeps its
 *  old address and is never redirected (owner decision 2026-12-28; `nav.ts` CLASSIC).
 *  Add a page: a `<Route>` below and an entry in `nav.ts`. */
import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Header } from "@/components/shell/Header";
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
const HomePage = lazy(() => import("./views/HomePage"));
const SettingsPage = lazy(() => import("./views/SettingsPage"));
const NotFound = lazy(() => import("./views/SettingsPage").then((m) => ({ default: m.NotFound })));
const SearchPage = lazy(() => import("./views/SearchPage"));
const KnowledgePage = lazy(() => import("./views/KnowledgePage"));
const ReelsPage = lazy(() => import("./views/ReelsPage"));
const ReaderPage = lazy(() => import("./views/ReaderPage"));
const TablePage = lazy(() => import("./views/TablePage"));
const KanbanPage = lazy(() => import("./views/KanbanPage"));
const TagsPage = lazy(() => import("./views/TagsPage"));
const SourcesPage = lazy(() => import("./views/SourcesPage"));
const SyncPage = lazy(() => import("./views/SyncPage"));
const ComparePage = lazy(() => import("./views/ComparePage"));
const DiscoverPage = lazy(() => import("./views/DiscoverPage"));
const ResearchChat = lazy(() => import("./views/ResearchChat"));
const loading = <EmptyState kind="loading" className="p-8">Loading</EmptyState>;

// dev only: the parts gallery. vite build sets DEV false, so the route and its chunk are dropped
const DevParts = import.meta.env.DEV ? lazy(() => import("./views/DevParts")) : null;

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
            {/* classic pages: every old page at its old address, for good (nav.ts CLASSIC) */}
            <Route path="/home" element={<HomePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/knowledge" element={<KnowledgePage />} />
            <Route path="/reels" element={<ReelsPage />} />
            <Route path="/reader" element={<ReaderPage />} />
            <Route path="/table" element={<TablePage />} />
            <Route path="/board" element={<KanbanPage />} />
            <Route path="/tags" element={<TagsPage />} />
            <Route path="/sources" element={<SourcesPage />} />
            <Route path="/sync" element={<SyncPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/research" element={<ResearchChat />} />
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
