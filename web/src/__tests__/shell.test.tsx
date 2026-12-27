import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { ARCHIVED, NAV, redirectFor, titleFor } from "../components/shell/nav";

// each archived page draws a marker, so the test sees which component a route mounted.
// [old address, archived name, component, new place (UI_PLAN Q4)]
const OLD: [string, string, string, string][] = [
  ["/home", "home", "HomePage", "/"], ["/reels", "reels", "ReelsPage", "/library"],
  ["/table", "table", "TablePage", "/library?view=table"], ["/board", "board", "KanbanPage", "/library?view=board"],
  ["/reader", "reader", "ReaderPage", "/library?view=reader"], ["/tags", "tags", "TagsPage", "/library?manage=tags"],
  ["/search", "search", "SearchPage", "/library?in=text"], ["/research", "research", "ResearchChat", "/research/ask"],
  ["/knowledge", "knowledge", "KnowledgePage", "/research/knowledge"], ["/discover", "discover", "DiscoverPage", "/discover/for-you"],
  ["/sources", "sources", "SourcesPage", "/settings/import"], ["/sync", "sync", "SyncPage", "/settings/import"],
  ["/compare", "compare", "ComparePage", "/settings/ai/compare"],
];
// a new place that shows an archived page itself or its parts (Manage tags, Settings > Import, AI)
const EMBEDS: Record<string, string[]> = { "/library?manage=tags": ["TagsPage"], "/settings/import": ["SourcesPage", "SyncPage"], "/settings/ai/compare": ["ComparePage"] };
const marker = (name: string) => () => <p>old page {name}</p>;
vi.mock("../views/archive/HomePage", () => ({ default: marker("HomePage") }));
vi.mock("../views/archive/ReelsPage", () => ({ default: marker("ReelsPage") }));
vi.mock("../views/archive/TablePage", () => ({ default: marker("TablePage") }));
vi.mock("../views/archive/KanbanPage", () => ({ default: marker("KanbanPage") }));
vi.mock("../views/archive/ReaderPage", () => ({ default: marker("ReaderPage"), Paper: () => null }));
vi.mock("../views/archive/TagsPage", () => ({ default: marker("TagsPage") }));
vi.mock("../views/archive/SearchPage", () => ({ default: marker("SearchPage") }));
vi.mock("../views/archive/ResearchChat", () => ({ default: marker("ResearchChat") }));
vi.mock("../views/archive/KnowledgePage", () => ({ default: marker("KnowledgePage") }));
vi.mock("../views/archive/DiscoverPage", () => ({ default: marker("DiscoverPage") }));
vi.mock("../views/archive/SourcesPage", () => ({ default: marker("SourcesPage"), ImportExport: () => null, QuickAddReel: () => null }));
vi.mock("../views/archive/SyncPage", () => ({ default: marker("SyncPage") }));
vi.mock("../views/archive/ComparePage", () => ({ default: marker("ComparePage") }));

let where = "";
function Probe() { const l = useLocation(); where = l.pathname + l.search; return null; }

beforeEach(() => {
  // /api/knowledge answers an object; "[]" for it crashed KnowledgeView once the lazy page loaded (CI, 2026-12-27)
  vi.stubGlobal("fetch", vi.fn(async (url: RequestInfo | URL) => new Response(
    String(url).includes("/api/knowledge") ? '{"total_reels":0,"topics":[]}' : "[]",
    { headers: { "Content-Type": "application/json" } })));
  Element.prototype.scrollIntoView ??= vi.fn(); // jsdom has neither; Settings > AI uses both
  globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
});
afterEach(() => vi.unstubAllGlobals());

describe("shell", () => {
  it.each(OLD)("old address %s redirects to its new place, not to the archived page", async (old, _name, _page, next) => {
    render(<MemoryRouter initialEntries={[old]}><App /><Probe /></MemoryRouter>);
    await waitFor(() => expect(where).toBe(next));
    await waitFor(() => expect(screen.queryByText("Loading", { exact: true })).toBeNull());
    for (const [, , page] of OLD) {
      if (!(EMBEDS[next] ?? []).includes(page)) expect(screen.queryByText(`old page ${page}`)).toBeNull();
    }
  });

  it("a redirect keeps the query and renames the old open-reel keys to reel", () => {
    expect(redirectFor("/reels", "?focus=A&genre=food")).toBe("/library?reel=A&genre=food");
    expect(redirectFor("/reader", "?r=B")).toBe("/library?view=reader&reel=B");
    expect(redirectFor("/table", "?r=C&view=grid")).toBe("/library?view=table&reel=C");
    expect(redirectFor("/search", "?q=bread")).toBe("/library?in=text&q=bread");
    expect(redirectFor("/home", "")).toBe("/");
  });

  it.each(OLD)("archived page for %s renders at /archive/%s", async (_old, name, page) => {
    render(<MemoryRouter initialEntries={[`/archive/${name}?x=1`]}><App /><Probe /></MemoryRouter>);
    expect(await screen.findByText(`old page ${page}`)).toBeDefined();
    expect(where).toBe(`/archive/${name}?x=1`);
  });

  it.each(OLD)("archived page for %s is 2 clicks away: Settings, then Archived pages", async (_old, name, page) => {
    render(<MemoryRouter initialEntries={["/discover/for-you"]}><App /><Probe /></MemoryRouter>);
    const bar = screen.getAllByRole("navigation", { name: "Main" })[1]; // the phone bottom bar
    fireEvent.click(within(bar).getByRole("link", { name: "Settings" }));
    const list = (await screen.findByRole("heading", { name: "Archived pages" })).parentElement!;
    fireEvent.click(within(list).getAllByRole("link").find((a) => a.getAttribute("href") === `/archive/${name}`)!);
    expect(await screen.findByText(`old page ${page}`)).toBeDefined();
    expect(where).toBe(`/archive/${name}`);
  });

  it("lists all 13 archived pages in Settings, each with its date and new place", async () => {
    expect(ARCHIVED.map((a) => a.old).sort()).toEqual(OLD.map(([p]) => p).sort());
    render(<MemoryRouter initialEntries={["/settings"]}><App /></MemoryRouter>);
    const list = (await screen.findByRole("heading", { name: "Archived pages" })).parentElement!;
    const links = within(list).getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(links.filter((h) => h!.startsWith("/archive/"))).toHaveLength(13);
    expect(within(list).getAllByText(/Archived 2026-12-28\. Use/)).toHaveLength(13);
  });

  it("has the 5 menu items in the sidebar and the bottom bar, marks the current one, and no old page", () => {
    render(<MemoryRouter initialEntries={["/discover/for-you"]}><App /></MemoryRouter>);
    const bars = screen.getAllByRole("navigation", { name: "Main" });
    expect(bars).toHaveLength(2);
    for (const bar of bars) {
      expect(within(bar).getAllByRole("link").map((a) => a.textContent)).toEqual(NAV.map((n) => n.label));
      expect(within(bar).getByRole("link", { current: "page" }).textContent).toBe("Discover");
    }
    expect(document.querySelectorAll('a[href^="/archive/"]')).toHaveLength(0);
  });

  it("titles a route by its menu item, an archived page as Archived, an unknown one as not found", () => {
    expect(titleFor("/")).toEqual({ label: "Home" });
    expect(titleFor("/library")).toEqual({ label: "Library" });
    expect(titleFor("/research/ask")).toEqual({ label: "Research" });
    expect(titleFor("/research/knowledge")).toEqual({ label: "Research" });
    expect(titleFor("/discover/instagram")).toEqual({ label: "Discover" });
    expect(titleFor("/archive/research")).toEqual({ group: "Archived", label: "Ask" });
    expect(titleFor("/archive/sync")).toEqual({ group: "Archived", label: "Sync" });
    expect(titleFor("/nope")).toEqual({ label: "Page not found" });
  });

  it("shows a not-found page with a way home for an unknown address", async () => {
    render(<MemoryRouter initialEntries={["/nope"]}><App /></MemoryRouter>);
    expect(await screen.findByText("There is no page at this address.")).toBeDefined();
    expect(screen.getByRole("link", { name: "Go to Home" }).getAttribute("href")).toBe("/");
  });
});
