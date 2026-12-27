// The 11 pages that call EmptyState must render the same markup after the kit's
// title/actions props were added. The snapshot was written before that change.
// One row per call site: file, kind, className, text.
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "@/components/ui/empty-state";

type Kind = "empty" | "loading" | "error" | undefined;
const CALLERS: [string, Kind, string | undefined, string][] = [
  ["ComparePage.tsx:303", undefined, undefined, "No reel has been compared yet."],
  ["DiscoverPage.tsx:138", undefined, undefined, "No candidates yet."],
  ["KanbanPage.tsx:62", undefined, undefined, "Nothing here."],
  ["KnowledgePage.tsx:17", "error", undefined, "500: broke"],
  ["KnowledgePage.tsx:18", "loading", undefined, "Loading…"],
  ["ReaderPage.tsx:143", undefined, "p-6 text-center", "No reels match."],
  ["ReaderPage.tsx:150", undefined, "p-16 text-center", "Select a reel."],
  ["ReaderPage.tsx:167", "loading", "p-16 text-center", "Loading…"],
  ["ReelsPage.tsx:403", undefined, "py-16 text-center", "No reels match these filters."],
  ["SearchPage.tsx:42", "loading", undefined, "Searching…"],
  ["SearchPage.tsx:43", "error", undefined, "Search index not ready, run extraction first."],
  ["SearchPage.tsx:44", undefined, undefined, "No matches for “soil”."],
  ["SourcesPage.tsx:304", undefined, undefined, "No sources yet. Add a saved-collection URL above."],
  ["SyncPage.tsx:122", undefined, undefined, "No sync has run yet."],
  ["TablePage.tsx:197", undefined, "py-12 text-center", "No reels match these filters."],
  ["TagsPage.tsx:133", undefined, undefined, "No tags yet."],
];

describe("EmptyState callers", () => {
  it.each(CALLERS)("%s renders as before", (_where, kind, className, text) => {
    const { container } = render(<EmptyState kind={kind} className={className}>{text}</EmptyState>);
    expect(container.innerHTML).toMatchSnapshot();
  });
});
