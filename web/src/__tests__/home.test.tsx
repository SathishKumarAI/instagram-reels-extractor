// Home: every number opens a list whose count matches it; a category opens the Library
// filtered to it (COD-745, also on the classic Overview); Surprise me avoids the last 20.
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answer } from "@/lib/sample/shim";
import { deadLetter, reels } from "@/lib/sample/reels";
import HomeView from "@/views/home/HomeView";
import HomePage from "@/views/archive/HomePage";
import ReelsPage from "@/views/archive/ReelsPage";
import { pickSurprise } from "@/views/home/surprise";
import { applyFilters, readFilters } from "@/views/library/filters";

let where = "";
function Probe() { const l = useLocation(); where = l.pathname + l.search; return null; }
const settle = () => act(async () => { for (let i = 0; i < 8; i++) await new Promise((r) => setTimeout(r, 0)); });
beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn((input: string, init?: RequestInit) => answer((init?.method ?? "GET").toUpperCase(), new URL(input, "http://localhost"), init?.body)));
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

/** How many reels the Library shows at this address (the same filter it uses). */
const listed = (href: string) => {
  const p = new URL(href, "http://localhost").searchParams;
  return applyFilters(reels, readFilters(p)).length;
};

describe("home", () => {
  it("every library number links to a list with that many reels", async () => {
    render(<MemoryRouter><HomeView /></MemoryRouter>);
    await settle();
    const aside = screen.getByRole("complementary", { name: "Your library at a glance" });
    const links = within(aside).getAllByRole("link").filter((a) => a.getAttribute("href")!.startsWith("/library"));
    expect(links.length).toBeGreaterThan(10);
    let checked = 0;
    for (const a of links) {
      const href = a.getAttribute("href")!;
      const shown = a.textContent!.match(/(\d+)\)?(?:~\$[\d.]+)?$/)?.[1];
      if (href === "/library?manage=tags") {
        const tags = new Set(reels.flatMap((r) => r.tags)).size;
        expect(Number(shown)).toBe(tags); // the tag manager lists one row per tag
      } else if (href.includes("group=category")) {
        expect(Number(shown)).toBe(new Set(reels.map((r) => r.genre || "uncategorized")).size);
      } else {
        expect(Number(shown)).toBe(listed(href));
      }
      checked++;
    }
    expect(checked).toBe(links.length);
    expect(within(aside).getByText(`${deadLetter.length} reels need attention`)).toBeDefined();
    expect(within(aside).getByRole("link", { name: "Review them" }).getAttribute("href")).toBe("/settings/import");
  });

  it("a category opens the Library filtered to it (COD-745)", async () => {
    render(<MemoryRouter><HomeView /><Probe /></MemoryRouter>);
    await settle();
    const g = reels[0].genre;
    fireEvent.click(within(screen.getByRole("region", { name: "Categories" })).getByRole("link", { name: new RegExp(`^${g}`, "i") }));
    expect(where).toBe(`/library?genre=${g}`);
  });

  it("the classic Overview category row opens the classic Reels page filtered (COD-745)", async () => {
    render(<MemoryRouter><HomePage /><Probe /></MemoryRouter>);
    await settle();
    const g = reels[0].genre;
    fireEvent.click(screen.getAllByRole("button").find((b) => b.textContent?.startsWith(g))!);
    expect(where).toBe(`/reels?genre=${g}`);
    render(<MemoryRouter initialEntries={[`/reels?genre=${g}`]}><ReelsPage /></MemoryRouter>);
    await settle();
    expect(screen.getAllByDisplayValue(g).length).toBeGreaterThan(0);
  });

  it("search opens the Library inside the text", async () => {
    render(<MemoryRouter><HomeView /><Probe /></MemoryRouter>);
    await settle();
    fireEvent.change(screen.getByLabelText("What are you looking for?"), { target: { value: "bread" } });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(where).toBe("/library?in=text&q=bread");
  });

  it("Surprise me never repeats in 20 presses over 60 reels", () => {
    localStorage.clear();
    const ids = reels.map((r) => r.id);
    const seen = Array.from({ length: 20 }, () => pickSurprise(ids));
    expect(new Set(seen).size).toBe(20);
  });
});
