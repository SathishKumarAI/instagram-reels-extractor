// Board: every reel in exactly one column (COD-747: a read reel vanished), on the new
// Library Board and the classic Board. Reader: keeps Details, Links, model diff, promote.
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { answer } from "@/lib/sample/shim";
import { reels } from "@/lib/sample/reels";
import LibraryPage from "@/views/library/LibraryPage";
import KanbanPage from "@/views/archive/KanbanPage";
import { COLUMNS, columnOf, flagsFor } from "@/views/library/board";

let where = "";
function Probe() { const l = useLocation(); where = l.search; return null; }
const settle = () => act(async () => { for (let i = 0; i < 8; i++) await new Promise((r) => setTimeout(r, 0)); });
beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn((input: string, init?: RequestInit) => answer((init?.method ?? "GET").toUpperCase(), new URL(input, "http://localhost"), init?.body)));
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const laneCounts = () => COLUMNS.map((c) => within(screen.getByRole("region", { name: c.label })).queryAllByRole("article").length);

describe("board", () => {
  it("puts each of the 8 flag mixes in exactly one column", () => {
    for (const archived of [false, true]) for (const starred of [false, true]) for (const read of [false, true]) {
      const r = { archived, starred, read };
      expect(COLUMNS.filter((c) => c.key === columnOf(r))).toHaveLength(1);
      expect(columnOf({ ...r, ...flagsFor(columnOf(r)) })).toBe(columnOf(r)); // moving to its own column changes nothing
    }
    for (const c of COLUMNS) expect(columnOf({ archived: false, starred: false, read: false, ...flagsFor(c.key) })).toBe(c.key);
  });

  it("the Library Board shows every sample reel once, read ones included", async () => {
    render(<MemoryRouter initialEntries={["/library?view=board"]}><LibraryPage /></MemoryRouter>);
    await settle();
    const counts = laneCounts();
    expect(counts.reduce((a, b) => a + b, 0)).toBe(reels.length);
    expect(counts[1]).toBe(reels.filter((r) => r.read && !r.starred && !r.archived).length);
    expect(counts[1]).toBeGreaterThan(0);
  });

  it("the classic Board shows every sample reel once too", async () => {
    render(<MemoryRouter><KanbanPage /></MemoryRouter>);
    await settle();
    const titles = screen.getAllByRole("button").filter((b) => b.className.includes("line-clamp-2"));
    expect(titles).toHaveLength(reels.length);
  });

  it("Move to Read writes read and clears star and archive", async () => {
    const annotate = vi.spyOn(api, "annotate");
    render(<MemoryRouter initialEntries={["/library?view=board"]}><LibraryPage /></MemoryRouter>);
    await settle();
    const r = reels.find((x) => x.starred && !x.archived)!;
    fireEvent.change(screen.getByLabelText(`Move ${r.title || r.id} to`), { target: { value: "read" } });
    expect(annotate).toHaveBeenCalledWith(r.id, { read: true, starred: false, archived: false });
  });

  it("by category draws one column per category and no moves", async () => {
    render(<MemoryRouter initialEntries={["/library?view=board&board=category"]}><LibraryPage /></MemoryRouter>);
    await settle();
    const genres = new Set(reels.map((r) => r.genre || "uncategorized"));
    for (const g of genres) expect(screen.getByRole("region", { name: g })).toBeDefined();
    expect(screen.queryByLabelText(/^Move .* to$/)).toBeNull();
  });
});

describe("reader", () => {
  it("keeps Details, Links, model diff and promote, and walks the list", async () => {
    render(<MemoryRouter initialEntries={["/library?view=reader"]}><LibraryPage /><Probe /></MemoryRouter>);
    await settle();
    const first = new URLSearchParams(where).get("reel");
    expect(first).toBeTruthy();
    for (const t of ["Details", "Links", "Model diff"]) expect(screen.getByText(t)).toBeDefined();
    expect(screen.getAllByRole("button", { name: /Use the .* version/ })).toHaveLength(2);
    expect(screen.getByRole("button", { name: /Re-run on/ })).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await settle();
    expect(new URLSearchParams(where).get("reel")).not.toBe(first);
    expect(screen.getByText(/^2 of /)).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Larger text" }));
    expect(localStorage.getItem("reels-reader-size")).toBe("1.1");
  });
});
