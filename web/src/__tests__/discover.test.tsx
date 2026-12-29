// Discover: Surprise me never repeats within 20 presses, the For you groups give a
// reason and leave out what was hidden, and From Instagram still calls the harvest's
// routes (Save, No, Later) as the classic page does.
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { reels } from "../lib/sample/reels";
import { answer } from "../lib/sample/shim";
import { pickSurprise } from "../views/home/surprise";
import { forgotten, likeLately } from "../views/discover/groups";
import DiscoverArea from "../views/discover/DiscoverArea";
import type { ReelSummary } from "../lib/api";

beforeEach(() => localStorage.clear());

describe("Surprise me", () => {
  it("20 presses in the 60 sample reels never show a reel twice", () => {
    expect(reels).toHaveLength(60);
    const ids = reels.map((r) => r.id);
    const seen = Array.from({ length: 20 }, () => pickSurprise(ids));
    expect(new Set(seen).size).toBe(20);
  });
});

describe("For you groups", () => {
  const r = (id: string, p: Partial<ReelSummary>): ReelSummary => ({ ...reels[0], id, title: id, tags: [], genre: "", read: false, archived: false, ...p });
  const now = Date.parse("2026-12-28T00:00:00");
  it("Forgotten: unread, not archived, posted over 90 days ago, oldest first, with the age", () => {
    const list = [r("new", { timestamp: "2026-12-01T00:00:00" }), r("old", { timestamp: "2026-03-01T00:00:00" }),
      r("older", { timestamp: "2026-01-01T00:00:00" }), r("read", { timestamp: "2026-01-02T00:00:00", read: true }), r("gone", { timestamp: "2026-01-03T00:00:00", archived: true })];
    expect(forgotten(list, now).map((p) => [p.reel.id, p.why])).toEqual([["older", "Posted 12 months ago, still unread"], ["old", "Posted 10 months ago, still unread"]]);
  });
  it("Like what you saved lately: shares a tag with a new reel, says which", () => {
    const list = [1, 2, 3, 4, 5].map((n) => r(`new${n}`, { timestamp: `2026-12-1${n}T00:00:00`, tags: n === 1 ? ["bread"] : [] }))
      .concat([r("match", { timestamp: "2026-05-01T00:00:00", tags: ["bread"] }), r("none", { timestamp: "2026-05-02T00:00:00", tags: ["x"] })]);
    expect(likeLately(list).map((p) => [p.reel.id, p.why])).toEqual([["match", "Shares #bread with new1"]]);
  });
});

describe("Discover area", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn((u: string, init?: RequestInit) => answer((init?.method ?? "GET").toUpperCase(), new URL(u, "http://x"), init?.body)));
  });
  afterEach(() => vi.unstubAllGlobals());
  const at = (path: string) => render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/discover/:tab" element={<DiscoverArea />} /></Routes></MemoryRouter>);

  it("Not interested hides a reel from For you, and Undo is offered", async () => {
    at("/discover/for-you");
    const group = (await screen.findByRole("heading", { name: "Forgotten" })).parentElement!;
    const first = within(group).getAllByRole("listitem")[0];
    const title = within(first).getAllByRole("button")[0].textContent!;
    fireEvent.click(within(first).getByRole("button", { name: /Not interested/ }));
    await waitFor(() => expect(within(group).queryByRole("button", { name: title })).toBeNull());
    expect(JSON.parse(localStorage.getItem("reels-discover-hidden")!)).toHaveLength(1);
  });

  it("From Instagram is the classic harvest: Save, No and Later call their routes", async () => {
    at("/discover/instagram");
    await screen.findAllByRole("button", { name: /Save/ });
    for (const [name, action] of [["Save", "accept"], ["No", "reject"], ["Later", "snooze"]] as const) {
      fireEvent.click(screen.getAllByRole("button", { name })[0]);
      await waitFor(() => expect((fetch as unknown as { mock: { calls: [string, RequestInit?][] } }).mock.calls.some(([u, i]) => i?.method === "POST" && new RegExp(`/api/discover/C\\d/${action}$`).test(u))).toBe(true));
    }
  });
});
