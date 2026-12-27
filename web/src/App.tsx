/** The app shell and the route table. Sidebar, header and the one scroll
 *  container (`main`) are here; the shell parts live in `components/shell/`.
 *  Add a page: a `<Route>` below and an entry in `components/shell/nav.ts`. */
import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Header } from "@/components/shell/Header";
import { Sidebar } from "@/components/shell/Sidebar";
import HomePage from "./views/HomePage";
import KanbanPage from "./views/KanbanPage";
import KnowledgePage from "./views/KnowledgePage";
import ReaderPage from "./views/ReaderPage";
import ReelsPage from "./views/ReelsPage";
import ResearchChat from "./views/ResearchChat";
import SearchPage from "./views/SearchPage";
import SourcesPage from "./views/SourcesPage";
import ComparePage from "./views/ComparePage";
import DiscoverPage from "./views/DiscoverPage";
import SyncPage from "./views/SyncPage";
import TablePage from "./views/TablePage";
import TagsPage from "./views/TagsPage";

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
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<HomePage />} />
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
          </Routes>
        </main>
      </div>
    </div>
  );
}
