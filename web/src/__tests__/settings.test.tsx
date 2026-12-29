// Settings: Import holds every control of the classic Sources and Sync pages (plan rows
// 152 to 167), AI holds Compare models (168 to 172), a saved list's own Sync uses the
// chosen model and not always claude-cli (COD-748), the theme choice survives a reload,
// and no privacy setting is drawn as a switch the server does not enforce.
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answer } from "@/lib/sample/shim";
import { deadLetter } from "@/lib/sample/reels";
import SettingsArea from "@/views/settings/SettingsArea";

const settle = () => act(async () => { for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, 0)); });
let calls: { method: string; path: string; body: any }[] = [];
beforeEach(() => {
  calls = [];
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn((input: string, init?: RequestInit) => {
    const url = new URL(input, "http://localhost");
    const method = (init?.method ?? "GET").toUpperCase();
    calls.push({ method, path: url.pathname, body: typeof init?.body === "string" ? JSON.parse(init.body) : null });
    return answer(method, url, init?.body);
  }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const open = async (tab: string) => {
  render(<MemoryRouter initialEntries={[`/settings/${tab}`]}><Routes><Route path="/settings/:tab" element={<SettingsArea />} /></Routes></MemoryRouter>);
  await settle();
};

describe("Settings > Import keeps the classic Sources and Sync pages", () => {
  it("has every control of plan rows 152 to 167", async () => {
    await open("import");
    const has = (name: string | RegExp, role = "button") => expect(screen.getAllByRole(role, { name }).length).toBeGreaterThan(0);
    has(/^Sync now$/);                                                            // 152, 161
    expect(screen.getAllByRole("combobox").length).toBeGreaterThanOrEqual(2);     // 152, 161 model selects; 155 type
    expect(screen.getByPlaceholderText(/instagram\.com\/reel/)).toBeTruthy();     // 153
    has("Add");                                                                    // 153
    expect(screen.getByLabelText("Instagram data export file")).toBeTruthy();     // 154
    expect(screen.getByPlaceholderText(/saved\/<name>/)).toBeTruthy();            // 155
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(expect.arrayContaining(["collection (reel)", "saved (reel)", "urls file (reel)", "rss / atom (text)", "arxiv (text)", "github releases (text)"]));
    has("Save");                                                                   // 155
    has("Reload sources");                                                         // 156
    for (const n of ["saved-all", "kitchen", "papers"]) expect(screen.getAllByText(n).length).toBeGreaterThan(0); // 157
    expect(screen.getAllByRole("button", { name: /^Sync$/ })).toHaveLength(3);    // 158
    has("Enabled"); has("Disabled");                                               // 159
    expect(screen.getByText("idle")).toBeTruthy();                                 // 160
    expect(screen.getByText(/ingested · .* dead-lettered/)).toBeTruthy();          // 162
    expect(screen.getAllByText("vision").length).toBeGreaterThan(0);               // 163
    expect(screen.getByText("sample mode: no sync has run")).toBeTruthy();        // 164
    expect(screen.getByText(/Per source/)).toBeTruthy();                           // 165
    expect(screen.getByText(/^vision: \d+ ok/)).toBeTruthy();                      // 166
    has(new RegExp(`^Retry ${deadLetter[0].id}`)); has(new RegExp(`^Dismiss ${deadLetter[0].id}`)); // 167
  });

  it("a saved list's own Sync uses the model chosen for Sync now (COD-748)", async () => {
    await open("import");
    const sync = screen.getAllByRole("button", { name: /^Sync now$/ })[0].closest("div")!.parentElement!;
    fireEvent.change(within(sync).getByRole("combobox"), { target: { value: "local" } });
    fireEvent.click(screen.getAllByRole("button", { name: /^Sync$/ })[0]);
    await settle();
    const sent = calls.filter((c) => c.method === "POST" && c.path === "/api/sync");
    expect(sent).toHaveLength(1);
    expect(sent[0].body).toEqual({ backend: "local", only: ["saved-all"] });
  });
});

describe("Settings > AI keeps Compare models", () => {
  it("has every control of plan rows 168 to 172", async () => {
    await open("ai");
    expect(screen.getByRole("button", { name: /Compare this reel/ })).toBeTruthy();  // 168
    expect(screen.getByLabelText("Reels to compare")).toBeTruthy();                 // 171
    expect(screen.getByRole("button", { name: /Batch compare/ })).toBeTruthy();     // 171
    expect(screen.getByRole("columnheader", { name: "$/reel" })).toBeTruthy();      // 172
    expect(screen.getAllByText("claude-haiku-5-5").length).toBeGreaterThan(0);      // 172 scoreboard row
    // none of the three "where AI runs" choices is drawn as chosen: the server decides per run
    for (const r of screen.getAllByRole("radio")) expect((r as HTMLInputElement).checked).toBe(false);
  });
});

describe("Settings > Appearance and Privacy", () => {
  it("the theme choice is applied at once and survives a reload", async () => {
    await open("appearance");
    expect(screen.getAllByRole("radio", { name: /Light|Dark|Catppuccin|Databricks|Same as/ }).length).toBeGreaterThanOrEqual(7);
    fireEvent.click(screen.getByRole("radio", { name: /Databricks dark/ }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("databricks-dark");
    expect(localStorage.getItem("reels-theme")).toBe("databricks-dark");
    document.body.innerHTML = "";
    await open("appearance");
    expect((screen.getByRole("radio", { name: /Databricks dark/ }) as HTMLInputElement).checked).toBe(true);
  });

  it("no privacy setting is drawn as a switch, on or off: the server enforces none yet (G29)", async () => {
    await open("privacy");
    expect(screen.queryAllByRole("switch")).toHaveLength(0);
    expect(screen.getAllByText("Coming soon.").length).toBeGreaterThanOrEqual(4);
  });
});
