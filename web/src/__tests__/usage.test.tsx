// Usage (U4.2): every number the classic Overview shows appears on the new Home or on
// Settings > Usage, now that cost has left Home; the one-reel page reads the reel; the
// dialogs behave (Delete library works only with DELETE typed and still deletes nothing).
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answer } from "@/lib/sample/shim";
import { reels } from "@/lib/sample/reels";
import HomePage from "@/views/archive/HomePage";
import HomeView from "@/views/home/HomeView";
import SettingsArea from "@/views/settings/SettingsArea";

const settle = () => act(async () => { for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, 0)); });
let calls: string[] = [];
beforeEach(() => {
  calls = [];
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn((input: string, init?: RequestInit) => {
    const method = (init?.method ?? "GET").toUpperCase();
    const url = new URL(input, "http://localhost");
    calls.push(`${method} ${url.pathname}`);
    return answer(method, url, init?.body);
  }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

// one innermost element at a time: the root's textContent glues neighbours ("60" + "14"
// reads "6014"), and a single text node splits "$" from "0.25" as JSX writes them
const numbers = (root: Element) => {
  const out = new Set<string>();
  for (const el of [root, ...root.querySelectorAll("*")]) {
    if (el.children.length) continue;
    for (const m of el.textContent!.match(/\$?\d+(?:\.\d+)?k?/g) ?? []) out.add(m);
  }
  return out;
};
const area = (path: string) => render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/settings/:tab" element={<SettingsArea />} /><Route path="/settings/:tab/:id" element={<SettingsArea />} /></Routes></MemoryRouter>);

describe("no number of the classic Overview is lost", () => {
  it("each one is on the new Home or on Usage", async () => {
    const old = render(<MemoryRouter><HomePage /></MemoryRouter>);
    await settle();
    const before = numbers(old.container);
    old.unmount();
    const home = render(<MemoryRouter><HomeView /></MemoryRouter>);
    await settle();
    expect(home.container.textContent).not.toMatch(/\$\d/); // cost left the new Home
    const after = numbers(home.container);
    home.unmount();
    const usage = area("/settings/usage");
    await settle();
    for (const n of numbers(usage.container)) after.add(n);
    fireEvent.click(screen.getByRole("button", { name: "Show as tables" })); // the exact cells as well as the bars
    for (const n of numbers(usage.container)) after.add(n);
    // the Overview's Tags tile is "N+", N = the capped top_tags list ("at least N"); Home
    // shows the full count, which must be at least N
    const capped = (await (await answer("GET", new URL("http://localhost/api/stats"), null)).json()).top_tags.length;
    expect(new Set(reels.flatMap((r) => r.tags)).size).toBeGreaterThanOrEqual(capped);
    const missing = [...before].filter((n) => !after.has(n) && n !== String(capped));
    expect(before.size).toBeGreaterThan(15);
    expect(missing).toEqual([]);
  });
});

describe("one reel's page and the dialogs", () => {
  it("shows the reel's tokens and texts, and Run again stores a version through /compare", async () => {
    const r = reels[0];
    area(`/settings/usage/${r.id}`);
    await settle();
    expect(screen.getByRole("heading", { name: r.title })).toBeTruthy();
    expect(screen.getByText(`${r.tokens_in.toLocaleString()} sent`)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Summary" }));
    expect(screen.getByText(r.summary)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Run again" }));
    const dlg = screen.getByRole("dialog", { name: "Run again" });
    fireEvent.click(within(dlg).getByRole("button", { name: "Run again" }));
    await settle();
    expect(calls).toContain(`POST /api/reels/${r.id}/compare`);
    expect(within(dlg).getByRole("alert").textContent).toMatch(/Sample mode/); // the shim's answer, shown, never a fake success
  });

  it("Compare versions keeps version 2 through /promote", async () => {
    area(`/settings/usage/${reels[1].id}`);
    await settle();
    fireEvent.click(screen.getByRole("button", { name: "Compare versions" }));
    await settle();
    fireEvent.click(screen.getByRole("button", { name: "Keep version 2" }));
    await settle();
    expect(calls).toContain(`POST /api/reels/${reels[1].id}/promote`);
  });

  it("Delete library stays off until DELETE is typed, and then sends no request", async () => {
    area("/settings/privacy");
    await settle();
    fireEvent.click(screen.getByRole("button", { name: "Delete library" }));
    const dlg = screen.getByRole("dialog", { name: "Delete everything?" });
    const del = within(dlg).getByRole("button", { name: "Delete library" }) as HTMLButtonElement;
    expect(del.disabled).toBe(true);
    fireEvent.change(within(dlg).getByLabelText("Type DELETE to confirm"), { target: { value: "delete" } });
    expect(del.disabled).toBe(true);
    fireEvent.change(within(dlg).getByLabelText("Type DELETE to confirm"), { target: { value: "DELETE" } });
    expect(del.disabled).toBe(false);
    const n = calls.length;
    fireEvent.click(del);
    expect(calls.slice(n).filter((c) => c.startsWith("POST"))).toEqual([]);
  });

  it("Export points at the export route for the chosen format", async () => {
    area("/settings/privacy");
    await settle();
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    const dlg = screen.getByRole("dialog", { name: "Export" });
    fireEvent.change(within(dlg).getByLabelText("Format"), { target: { value: "csv" } });
    expect(within(dlg).getByRole("link", { name: "Export" }).getAttribute("href")).toBe("/api/export.csv");
  });
});
