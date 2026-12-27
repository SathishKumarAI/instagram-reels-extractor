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
import HomePage from "./views/HomePage";
import HomeView from "./views/home/HomeView";
import KanbanPage from "./views/KanbanPage";
import KnowledgePage from "./views/KnowledgePage";
import ReaderPage from "./views/ReaderPage";
import ReelsPage from "./views/ReelsPage";
import LibraryPage from "./views/library/LibraryPage";
import ResearchChat from "./views/ResearchChat";
import SearchPage from "./views/SearchPage";
import SourcesPage from "./views/SourcesPage";
import ComparePage from "./views/ComparePage";
import DiscoverPage from "./views/DiscoverPage";
import SettingsPage, { NotFound } from "./views/SettingsPage";
import SyncPage from "./views/SyncPage";
import TablePage from "./views/TablePage";
import TagsPage from "./views/TagsPage";

// the Research, Discover and Settings areas load on their first visit, so the first page stays small
const ResearchPage = lazy(() => import("./views/research/ResearchPage"));
const DiscoverArea = lazy(() => import("./views/discover/DiscoverArea"));
const SettingsArea = lazy(() => import("./views/settings/SettingsArea"));
const area = (el: JSX.Element) => <Suspense fallback={<p role="status" className="p-8 text-sm text-subtext">Loading</p>}>{el}</Suspense>;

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
          <Routes>
            {/* the new design */}
            <Route path="/" element={<HomeView />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/research/:tab" element={area(<ResearchPage />)} />
            <Route path="/discover/:tab" element={area(<DiscoverArea />)} />
            <Route path="/settings/:tab" element={area(<SettingsArea />)} />
            <Route path="/settings/:tab/:id" element={area(<SettingsArea />)} />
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
            {DevParts && <Route path="/dev/parts" element={<Suspense fallback={null}><DevParts /></Suspense>} />}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <BottomBar />
      </div>
      <Toaster />
      <CommandPalette />
    </div>
  );
}
