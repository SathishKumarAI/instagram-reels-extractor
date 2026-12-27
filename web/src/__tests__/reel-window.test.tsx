import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, type ReelDetail } from "@/lib/api";
import { reels as sample } from "@/lib/sample/reels";
import { ReelWindow } from "@/components/reel/ReelWindow";
import { forgetReel } from "@/components/reel/useReelDetail";

const A = { ...sample[10], id: "A", title: "Reel A title", video_path: null } as ReelDetail;
const B = { ...sample[11], id: "B", title: "Reel B title" } as ReelDetail;
const C = { ...sample[12], id: "C", title: "Reel C title" } as ReelDetail;

function Host({ start = "A", onFlag = vi.fn(async () => {}) }: { start?: string; onFlag?: (...a: any[]) => Promise<unknown> }) {
  const [id, setId] = useState(start);
  return <MemoryRouter><ReelWindow id={id} order={["A", "B", "C"]} onOpen={setId} onClose={() => {}} onFlag={onFlag} onTags={() => {}} /></MemoryRouter>;
}

const flush = () => act(async () => { await Promise.resolve(); await Promise.resolve(); });

beforeEach(() => {
  for (const id of ["A", "B", "C"]) forgetReel(id);
  vi.spyOn(api, "similar").mockResolvedValue([]);
  vi.spyOn(api, "annotate").mockResolvedValue({});
});
afterEach(() => vi.restoreAllMocks());

describe("reel window", () => {
  it("saves the note for reel A before it moves to reel B", async () => {
    vi.spyOn(api, "reel").mockImplementation(async (id) => ({ A, B, C } as Record<string, ReelDetail>)[id]);
    render(<Host />);
    await flush();
    fireEvent.change(screen.getByLabelText("My note"), { target: { value: "remember the south window" } });
    expect(api.annotate).not.toHaveBeenCalled(); // waits 1 s after typing
    fireEvent.click(screen.getByRole("button", { name: "Next reel" }));
    expect(api.annotate).toHaveBeenCalledWith("A", { note: "remember the south window" });
    await flush();
    expect(screen.getByRole("heading", { level: 2, name: "Reel B title" })).toBeDefined();
  });

  it("never shows a late reply for reel A while reel B is open", async () => {
    const wait: Record<string, (r: ReelDetail) => void> = {};
    vi.spyOn(api, "reel").mockImplementation((id) => new Promise((res) => { wait[id] = res; }));
    render(<Host />);
    fireEvent.click(screen.getByRole("button", { name: "Next reel" })); // A is still loading
    await act(async () => { wait.B(B); });
    await act(async () => { wait.A(A); }); // A answers late
    expect(screen.getByRole("heading", { level: 2, name: "Reel B title" })).toBeDefined();
    expect(screen.queryByText("Reel A title")).toBeNull();
    expect(screen.getByText("2 of 3")).toBeDefined();
  });

  it("keys: J and K move, S stars, 1 to 5 change the tab, and nothing happens while typing", async () => {
    vi.spyOn(api, "reel").mockImplementation(async (id) => ({ A, B, C } as Record<string, ReelDetail>)[id]);
    const onFlag = vi.fn(async () => {});
    render(<Host onFlag={onFlag} />);
    await flush();
    fireEvent.keyDown(window, { key: "j" });
    await flush();
    expect(screen.getByText("2 of 3")).toBeDefined();
    fireEvent.keyDown(window, { key: "k" });
    await flush();
    expect(screen.getByText("1 of 3")).toBeDefined();
    fireEvent.keyDown(window, { key: "s" });
    expect(onFlag).toHaveBeenCalledWith("A", "starred", !A.starred);
    fireEvent.keyDown(window, { key: "3" });
    expect(screen.getByRole("tab", { name: "Key facts" }).getAttribute("aria-selected")).toBe("true");
    const note = screen.getByLabelText("My note");
    fireEvent.keyDown(note, { key: "j" });
    fireEvent.keyDown(note, { key: "s" });
    await flush();
    expect(screen.getByText("1 of 3")).toBeDefined();
    expect(onFlag).toHaveBeenCalledTimes(1);
  });

  it("keeps the note and says so when the save fails", async () => {
    vi.spyOn(api, "reel").mockImplementation(async (id) => ({ A, B, C } as Record<string, ReelDetail>)[id]);
    vi.spyOn(api, "annotate").mockRejectedValue(new Error("offline"));
    render(<Host />);
    await flush();
    const box = screen.getByLabelText("My note") as HTMLTextAreaElement;
    fireEvent.change(box, { target: { value: "keep me" } });
    fireEvent.blur(box);
    await flush();
    expect(screen.getByText("Not saved. Your text is still here.")).toBeDefined();
    expect(box.value).toBe("keep me");
    expect(screen.getByRole("button", { name: "Save now" })).toBeDefined();
  });

  it("draws the messages: no video, no speech, no facts, not processed, could not open", async () => {
    const bare = { ...A, transcript_text: "", facts: [], summary: "", backend: "", ocr_text: [], caption: "" } as ReelDetail;
    vi.spyOn(api, "reel").mockImplementation(async (id) => { if (id === "C") throw new Error("HTTP 500"); return bare; });
    render(<Host />);
    await flush();
    for (const t of ["No video saved", "Not processed yet", "No summary yet"]) expect(screen.getByText(t)).toBeDefined();
    fireEvent.keyDown(window, { key: "2" });
    expect(screen.getByText("No speech in this reel")).toBeDefined();
    expect(screen.getByRole("button", { name: "Show text and caption" })).toBeDefined();
    fireEvent.keyDown(window, { key: "3" });
    expect(screen.getByText("No key facts found")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Read summary" }));
    expect(screen.getByRole("tab", { name: "Summary" }).getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(window, { key: "4" });
    expect(screen.getByText("No text or caption")).toBeDefined();
    fireEvent.keyDown(window, { key: "j" });
    fireEvent.keyDown(window, { key: "j" });
    await flush();
    expect(screen.getByText("This reel could not be opened")).toBeDefined();
    expect(screen.getByRole("button", { name: "Try again" })).toBeDefined();
  });
});
