// The new Library: filters live in the address (a reload keeps each one), saved searches
// keep every field (COD-749) and can be deleted (COD-746), on the new page and the classic one.
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { answer } from "@/lib/sample/shim";
import { reels } from "@/lib/sample/reels";
import LibraryPage from "@/views/library/LibraryPage";
import ReelsPage from "@/views/archive/ReelsPage";
import { applyFilters, DEFAULTS, FIELDS, filtersToView, readFilters, viewToFilters, writeFilters, type LibFilters } from "@/views/library/filters";

let where = "";
function Probe() { const l = useLocation(); where = l.search; return null; }
const settle = () => act(async () => { for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0)); });

// one non-default value per field, each one a value the sample library has
const r0 = reels.find((r) => r.collections.length && r.hand_tags.length && r.model)!;
const ONE: LibFilters = {
  q: "idea", genre: r0.genre, tag: r0.tags[0], hand_tag: r0.hand_tags[0], collection: r0.collections[0],
  account: r0.author, model: r0.model, status: "everything", period: "365", sort: "likes", min_likes: "10",
};

beforeEach(() => {
  // the sample shim answers every /api/ call, so the page runs on the invented library
  vi.stubGlobal("fetch", vi.fn((input: string, init?: RequestInit) => answer((init?.method ?? "GET").toUpperCase(), new URL(input, "http://localhost"), init?.body)));
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("library filters in the address", () => {
  it.each(FIELDS)("a reload keeps the %s filter", (k) => {
    const address = writeFilters(new URLSearchParams(), { [k]: ONE[k] }).toString();
    expect(address).not.toBe("");
    expect(readFilters(new URLSearchParams(address))[k]).toBe(ONE[k]);   // a new page load reads it back
    expect(readFilters(new URLSearchParams(address))).toEqual({ ...DEFAULTS, [k]: ONE[k] });
  });

  it("a default value stays out of the address", () => {
    expect(writeFilters(new URLSearchParams("q=x"), { ...DEFAULTS }).toString()).toBe("");
  });

  it("mounting at an address shows that filtered list, with its count", async () => {
    const f = { ...DEFAULTS, genre: r0.genre };
    render(<MemoryRouter initialEntries={[`/library?genre=${encodeURIComponent(r0.genre)}`]}><LibraryPage /></MemoryRouter>);
    await settle();
    const n = applyFilters(reels, f).length;
    expect(n).toBeGreaterThan(0);
    expect(screen.getByText(`${n} of ${reels.length} reels`)).toBeDefined();
    expect(screen.getByRole("button", { name: `Remove filter Category: ${r0.genre}` })).toBeDefined();
  });

  it("a filter chosen on the page goes into the address", async () => {
    render(<MemoryRouter initialEntries={["/library"]}><LibraryPage /><Probe /></MemoryRouter>);
    await settle();
    fireEvent.click(screen.getByRole("button", { name: "Starred" }));
    expect(new URLSearchParams(where).get("status")).toBe("starred");
    fireEvent.change(screen.getByPlaceholderText(/Search title/), { target: { value: "bread" } });
    expect(new URLSearchParams(where).get("q")).toBe("bread");
  });
});

describe("saved searches (COD-749, COD-746)", () => {
  it("round-trips all 11 fields", () => {
    expect(viewToFilters({ name: "x", filters: filtersToView(ONE) })).toEqual(ONE);
  });

  it("an old view without a sort keeps newest first, not most liked", () => {
    expect(viewToFilters({ name: "old", filters: { genre: "cooking", status: "starred" } }).sort).toBe("newest");
  });

  it("applying a saved search on the page sets every field in the address", async () => {
    vi.spyOn(api, "views").mockResolvedValue([{ name: "Everything", filters: filtersToView(ONE) }]);
    render(<MemoryRouter initialEntries={["/library?q=zzz"]}><LibraryPage /><Probe /></MemoryRouter>);
    await settle();
    fireEvent.click(screen.getByRole("button", { name: "Everything" }));
    expect(readFilters(new URLSearchParams(where))).toEqual(ONE);
  });

  it("deletes a saved search after a confirm", async () => {
    vi.spyOn(api, "views").mockResolvedValue([{ name: "Old one", filters: {} }]);
    const del = vi.spyOn(api, "deleteView").mockResolvedValue([]);
    render(<MemoryRouter initialEntries={["/library"]}><LibraryPage /></MemoryRouter>);
    await settle();
    fireEvent.click(screen.getByRole("button", { name: "Delete saved search Old one" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: 'Delete "Old one"' }));
    expect(del).toHaveBeenCalledWith("Old one");
  });

  it("the classic Reels page saves the search and the date too, and can delete a view", async () => {
    const save = vi.spyOn(api, "saveView").mockResolvedValue([]);
    vi.spyOn(api, "views").mockResolvedValue([{ name: "Kept", filters: { genre: "cooking" } }]);
    const del = vi.spyOn(api, "deleteView").mockResolvedValue([]);
    render(<MemoryRouter initialEntries={["/reels"]}><ReelsPage /></MemoryRouter>);
    await settle();
    fireEvent.change(screen.getByPlaceholderText(/^Search title/), { target: { value: "bread" } });
    fireEvent.change(screen.getByTitle("Filter by date posted"), { target: { value: "30" } });
    fireEvent.click(screen.getByRole("button", { name: "+ Save view" }));
    fireEvent.change(screen.getByLabelText("Name for this filter"), { target: { value: "Bread" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(save.mock.calls[0][1]).toMatchObject({ q: "bread", period: "30", sort: "newest" });
    fireEvent.click(screen.getByRole("button", { name: "Delete view Kept" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: 'Delete "Kept"' }));
    expect(del).toHaveBeenCalledWith("Kept");
  });
});
