// Ctrl/Cmd+K opens the palette on every route; plain keys (J, K, S, /) do nothing while
// typing in a field (the palette's own field included); a reel result opens the window.
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { answer } from "@/lib/sample/shim";
import { reels } from "@/lib/sample/reels";
import App from "../App";

let where = "";
function Probe() { const l = useLocation(); where = l.pathname + l.search; return null; }
const settle = () => act(async () => { for (let i = 0; i < 8; i++) await new Promise((r) => setTimeout(r, 0)); });
const ROUTES = ["/", "/library", "/library?view=table", "/library?view=board", "/library?view=reader", "/settings", "/nope",
  "/home", "/reels", "/table", "/board", "/reader", "/tags", "/search", "/research", "/knowledge", "/discover", "/sources", "/sync", "/compare"];

beforeEach(() => {
  // jsdom has neither; cmdk calls both
  globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
  Element.prototype.scrollIntoView ??= vi.fn();
  vi.stubGlobal("fetch", vi.fn((input: string, init?: RequestInit) => answer((init?.method ?? "GET").toUpperCase(), new URL(String(input), "http://localhost"), init?.body)));
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

// every page is lazy (App.tsx): each route must get past the shared Loading line
const LAZY = [...ROUTES, ...ROUTES.slice(7).map((p) => `/archive${p}`), "/research/ask", "/research/knowledge", "/discover/for-you", "/settings/usage", "/settings/appearance"];
describe("lazy routes", () => {
  it.each(LAZY)("%s loads its page, not stuck on Loading", async (path) => {
    render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
    await waitFor(() => expect(screen.queryByText("Loading", { exact: true })).toBeNull(), { timeout: 3000 });
    expect(document.querySelector("main")!.textContent!.length).toBeGreaterThan(20);
  });
});

describe("command palette", () => {
  it.each(ROUTES)("Ctrl+K opens it on %s, Escape closes it", async (path) => {
    render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
    await settle();
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(screen.getByRole("dialog", { name: "Search or jump to" })).toBeDefined();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Search or jump to" })).toBeNull();
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    expect(screen.getByRole("dialog", { name: "Search or jump to" })).toBeDefined();
  });

  it("a reel found by title opens the reel window in the Library", async () => {
    render(<MemoryRouter initialEntries={["/settings"]}><App /><Probe /></MemoryRouter>);
    await settle();
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    await settle();
    const r = reels.find((x) => x.title.startsWith("Cómo"))!;
    fireEvent.change(screen.getByPlaceholderText("Search or jump to"), { target: { value: "sin horno" } });
    fireEvent.click(screen.getByRole("option", { name: new RegExp(r.title) }));
    expect(where).toBe(`/library?reel=${r.id}`);
  });

  it("plain keys do nothing while typing: J, S in the palette field, / in the Library search", async () => {
    const annotate = vi.spyOn(api, "annotate");
    const id = reels[3].id;
    render(<MemoryRouter initialEntries={[`/library?reel=${id}`]}><App /><Probe /></MemoryRouter>);
    await settle();
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const field = screen.getByPlaceholderText("Search or jump to");
    fireEvent.keyDown(field, { key: "j" });
    fireEvent.keyDown(field, { key: "s" });
    expect(where).toBe(`/library?reel=${id}`);
    expect(annotate).not.toHaveBeenCalledWith(id, expect.objectContaining({ starred: expect.anything() }));
    fireEvent.keyDown(window, { key: "Escape" }); // closes the palette only
    expect(screen.getByRole("dialog", { name: reels[3].title })).toBeDefined();
    fireEvent.keyDown(window, { key: "Escape" });
    const search = screen.getByPlaceholderText(/Search title/);
    search.focus();
    fireEvent.keyDown(search, { key: "/" });
    fireEvent.keyDown(search, { key: "j" });
    expect(where).toBe("/library");
  });
});
