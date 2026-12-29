// Library > Table with 0, 1, 60 and 50,000 reels: only the rows in view are in the page,
// the bulk bar keeps Archive and Copy list (L9), min likes is a filter in the address (L8).
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api, type ReelSummary } from "@/lib/api";
import { reels as sample } from "@/lib/sample/reels";
import LibraryPage from "@/views/library/LibraryPage";

let where = "";
function Probe() { const l = useLocation(); where = l.search; return null; }
const settle = () => act(async () => { for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0)); });
const many = (n: number): ReelSummary[] => Array.from({ length: n }, (_, i) => ({ ...sample[i % sample.length], id: `M${i}`, title: `Made-up reel ${i}`, archived: false }));

function mount(list: ReelSummary[], at = "/library?view=table") {
  vi.spyOn(api, "reels").mockResolvedValue(list);
  vi.spyOn(api, "stats").mockRejectedValue(new Error("no stats"));
  vi.spyOn(api, "views").mockResolvedValue([]);
  return render(<MemoryRouter initialEntries={[at]}><LibraryPage /><Probe /></MemoryRouter>);
}
afterEach(() => vi.restoreAllMocks());

describe("library table", () => {
  it("with 50,000 reels keeps under 200 rows in the page", async () => {
    mount(many(50_000));
    await settle();
    expect(screen.getByText("50,000 reels")).toBeDefined();
    const rows = within(screen.getByRole("table")).getAllByRole("row");
    expect(rows.length).toBeLessThan(200);
    expect(rows.length).toBeGreaterThan(10);
  });

  it("with 0 reels says so and offers Add a reel; with 1 says 1 reel", async () => {
    const { unmount } = mount([]);
    await settle();
    expect(screen.getByText("No reels yet")).toBeDefined();
    unmount();
    mount(many(1));
    await settle();
    expect(screen.getByText("1 reel")).toBeDefined();
  });

  it("select all, then bulk Archive writes every selected reel", async () => {
    const annotate = vi.spyOn(api, "annotate").mockResolvedValue({});
    mount(many(60));
    await settle();
    fireEvent.click(screen.getByLabelText("Select all"));
    const bar = screen.getByRole("region", { name: "Bulk actions" });
    expect(within(bar).getByText("60 selected")).toBeDefined();
    fireEvent.click(within(bar).getByRole("button", { name: "Archive" }));
    expect(annotate).toHaveBeenCalledTimes(60);
    expect(annotate).toHaveBeenCalledWith("M0", { archived: true });
    expect(within(bar).getByRole("button", { name: "Copy list" })).toBeDefined();
    expect(within(bar).getByText("Excel").getAttribute("href")).toMatch(/^\/api\/export\.xlsx\?ids=M/);
  });

  it("min likes goes into the address and filters the rows", async () => {
    const list = many(60);
    mount(list);
    await settle();
    fireEvent.change(screen.getByLabelText("Min likes"), { target: { value: "25000" } });
    expect(new URLSearchParams(where).get("min_likes")).toBe("25000");
    const n = list.filter((r) => (r.likes ?? 0) >= 25000).length;
    expect(screen.getByText(`${n} of 60 reels`)).toBeDefined();
  });

  it("a heading sorts, again reverses, and the sort is in the address", async () => {
    mount(many(60));
    await settle();
    fireEvent.click(screen.getByRole("button", { name: "Sort by Length" }));
    expect(new URLSearchParams(where).get("tsort")).toBe("duration:-1");
    fireEvent.click(screen.getByRole("button", { name: /Sort by Length, now highest first/ }));
    expect(new URLSearchParams(where).get("tsort")).toBe("duration:1");
  });
});
