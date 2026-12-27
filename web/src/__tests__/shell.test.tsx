import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { CLASSIC, NAV, titleFor } from "../components/shell/nav";

// each old page draws a marker, so the test sees which component the route mounted
const OLD: [string, string][] = [
  ["/home", "HomePage"], ["/reels", "ReelsPage"], ["/table", "TablePage"], ["/board", "KanbanPage"],
  ["/reader", "ReaderPage"], ["/tags", "TagsPage"], ["/search", "SearchPage"], ["/research", "ResearchChat"],
  ["/knowledge", "KnowledgePage"], ["/discover", "DiscoverPage"], ["/sources", "SourcesPage"],
  ["/sync", "SyncPage"], ["/compare", "ComparePage"],
];
vi.mock("../views/HomePage", () => ({ default: () => <p>old page HomePage</p> }));
vi.mock("../views/ReelsPage", () => ({ default: () => <p>old page ReelsPage</p> }));
vi.mock("../views/TablePage", () => ({ default: () => <p>old page TablePage</p> }));
vi.mock("../views/KanbanPage", () => ({ default: () => <p>old page KanbanPage</p> }));
vi.mock("../views/ReaderPage", () => ({ default: () => <p>old page ReaderPage</p> }));
vi.mock("../views/TagsPage", () => ({ default: () => <p>old page TagsPage</p> }));
vi.mock("../views/SearchPage", () => ({ default: () => <p>old page SearchPage</p> }));
vi.mock("../views/ResearchChat", () => ({ default: () => <p>old page ResearchChat</p> }));
vi.mock("../views/KnowledgePage", () => ({ default: () => <p>old page KnowledgePage</p> }));
vi.mock("../views/DiscoverPage", () => ({ default: () => <p>old page DiscoverPage</p> }));
vi.mock("../views/SourcesPage", () => ({ default: () => <p>old page SourcesPage</p> }));
vi.mock("../views/SyncPage", () => ({ default: () => <p>old page SyncPage</p> }));
vi.mock("../views/ComparePage", () => ({ default: () => <p>old page ComparePage</p> }));

let where = "";
function Probe() { const l = useLocation(); where = l.pathname + l.search; return null; }

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response("[]", { headers: { "Content-Type": "application/json" } })));
});
afterEach(() => vi.unstubAllGlobals());

describe("shell", () => {
  it.each(OLD)("old address %s still renders its old page %s, not redirected", async (path, page) => {
    render(<MemoryRouter initialEntries={[`${path}?x=1`]}><App /><Probe /></MemoryRouter>);
    expect(where).toBe(`${path}?x=1`);
    expect(await screen.findByText(`old page ${page}`)).toBeDefined();
  });

  it.each(OLD)("old page %s is 2 clicks away: Settings, then Classic pages", async (path, page) => {
    render(<MemoryRouter initialEntries={["/discover"]}><App /><Probe /></MemoryRouter>);
    const bar = screen.getAllByRole("navigation", { name: "Main" })[1]; // the phone bottom bar
    fireEvent.click(within(bar).getByRole("link", { name: "Settings" }));
    const list = (await screen.findByRole("heading", { name: "Classic pages" })).parentElement!;
    fireEvent.click(within(list).getAllByRole("link").find((a) => a.getAttribute("href") === path)!);
    expect(where).toBe(path);
    expect(await screen.findByText(`old page ${page}`)).toBeDefined();
  });

  it("lists all 13 old pages under Classic pages", () => {
    expect(CLASSIC.map((c) => c.to).sort()).toEqual(OLD.map(([p]) => p).sort());
  });

  it("has the 5 menu items in the sidebar and the bottom bar, and marks the current one", () => {
    render(<MemoryRouter initialEntries={["/discover/for-you"]}><App /></MemoryRouter>);
    const bars = screen.getAllByRole("navigation", { name: "Main" });
    expect(bars).toHaveLength(2);
    for (const bar of bars) {
      expect(within(bar).getAllByRole("link").map((a) => a.textContent)).toEqual(NAV.map((n) => n.label));
      expect(within(bar).getByRole("link", { current: "page" }).textContent).toBe("Discover");
    }
  });

  it("titles a route by its menu item, a classic page as Classic, an unknown one as not found", () => {
    expect(titleFor("/")).toEqual({ label: "Home" });
    expect(titleFor("/library")).toEqual({ label: "Library" });
    expect(titleFor("/research/ask")).toEqual({ label: "Research" });
    expect(titleFor("/research/knowledge")).toEqual({ label: "Research" });
    expect(titleFor("/discover/instagram")).toEqual({ label: "Discover" });
    // the bare old addresses are the classic pages, kept next to the new areas
    expect(titleFor("/research")).toEqual({ group: "Classic", label: "Ask" });
    expect(titleFor("/discover")).toEqual({ group: "Classic", label: "Discover" });
    expect(titleFor("/sync")).toEqual({ group: "Classic", label: "Sync" });
    expect(titleFor("/nope")).toEqual({ label: "Page not found" });
  });

  it("shows a not-found page with a way home for an unknown address", async () => {
    render(<MemoryRouter initialEntries={["/nope"]}><App /></MemoryRouter>);
    expect(await screen.findByText("There is no page at this address.")).toBeDefined();
    expect(screen.getByRole("link", { name: "Go to Home" }).getAttribute("href")).toBe("/");
  });
});
