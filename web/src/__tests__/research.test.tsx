// Research: what a chat reply means, numbered citations that never point at a reel that
// is not a source, a source number that opens the exact passage, and Stop.
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Answer, Citation } from "../lib/api";
import { cited, firstWords, numbered, outcomeOf, wordCount } from "../views/research/ask";
import { passageAt } from "../components/reel/format";
import AskView from "../views/research/AskView";

const src = (id: string, snippet = `passage of ${id}`): Citation => ({ reel_id: id, title: `Reel ${id}`, url: `https://example.com/${id}`, score: 0.8, snippet, timestamp: 41, collections: [] });
const reply = (p: Partial<Answer>): Answer => ({ answer: "x [A]", citations: [src("A")], note: null, ...p });

describe("outcomeOf: every message comes from a reply the server can send", () => {
  it.each<[string, Partial<Answer>, string]>([
    ["a cited answer", {}, "answer"],
    ["an answer citing no source", { answer: "I do not know." }, "not-in-library"],
    ["no sources at all", { answer: "None.", citations: [] }, "not-in-library"],
    ["rag.py empty archive", { answer: null, citations: [], note: "archive is empty, run extraction first" }, "empty-library"],
    ["rag.py TEXT_OFF", { answer: null, note: "chat is off: this config is strict local" }, "ai-off"],
    ["rag.py LLMError", { answer: null, note: "synthesis unavailable: connection refused" }, "ai-down"],
    ["a GPU offload failure", { answer: null, note: "synthesis unavailable: offloaded to CPU, GPU busy" }, "slow-model"],
    ["the monthly limit", { answer: null, note: "Monthly limit reached: $10 of $10" }, "limit-reached"],
  ])("%s", (_name, p, want) => expect(outcomeOf(reply(p))).toBe(want));
});

describe("numbered citations", () => {
  const sources = [src("A"), src("B")];
  it("numbers each marker by its place in the sources and drops a marker for a reel that is not a source", () => {
    const parts = numbered("Wait for frost [B @ 0:41]. Harden off [A] [ZZZ].", sources);
    expect(parts).toEqual([{ text: "Wait for frost " }, { n: 2, id: "B" }, { text: ". Harden off " }, { n: 1, id: "A" }, { text: "." }]);
    expect([...cited("x [ZZZ] [A]", sources)]).toEqual(["A"]);
  });
  it("shows the first words while writing, with the citations in between", () => {
    const parts = numbered("one two [A] three four", sources);
    expect(wordCount(parts)).toBe(4);
    expect(firstWords(parts, 2)).toEqual([{ text: "one two " }, { n: 1, id: "A" }]);
  });
});

describe("passageAt: where the reel window opens", () => {
  const reel = { facts: [{ text: "Start slow.", timestamp: 3, frame: null }, { text: "Repeat daily.", timestamp: 9, frame: null }], summary: "A summary.", transcript_text: "and then you knead it for ten minutes", caption: "cap", ocr_text: [] };
  it("opens Key facts on the cited fact, Transcript on cited words, else Summary", () => {
    expect(passageAt(reel, "Repeat daily.")).toEqual({ tab: "Key facts", fact: 1 });
    expect(passageAt(reel, "knead it for ten")).toEqual({ tab: "Transcript", fact: -1 });
    expect(passageAt(reel, "A summary.")).toEqual({ tab: "Summary", fact: -1 });
  });
});

describe("AskView", () => {
  let resolve: (r: Response) => void;
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
      if (String(url).startsWith("/api/chat")) return new Promise<Response>((ok, fail) => {
        resolve = ok;
        init?.signal?.addEventListener("abort", () => fail(new DOMException("Stopped", "AbortError")));
      });
      return Promise.resolve(new Response("[]", { headers: { "Content-Type": "application/json" } }));
    }));
  });
  afterEach(() => vi.unstubAllGlobals());
  const ask = (q: string) => {
    fireEvent.change(screen.getByRole("textbox", { name: /^Ask (a|another) question$/ }), { target: { value: q } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
  };
  const json = (a: Answer) => new Response(JSON.stringify(a), { headers: { "Content-Type": "application/json" } });

  it("source number 2 marks source 2, whose card quotes the exact passage and opens at its time", async () => {
    render(<MemoryRouter><AskView /></MemoryRouter>);
    ask("When can I move seedlings outside?");
    expect(screen.getByText("Searching your reels")).toBeDefined();
    await act(async () => resolve(json({ answer: "After frost [A]. Then sun [B].", citations: [src("A", "after the last frost"), src("B", "morning sun on day one")], note: null })));
    const two = await screen.findByRole("button", { name: "Source 2" });
    fireEvent.click(two);
    const card = screen.getByRole("listitem", { name: /Source 2/ });
    expect(card.getAttribute("aria-current")).toBe("true");
    expect(within(card).getByText('"morning sun on day one"')).toBeDefined();
    expect(within(card).getByRole("button", { name: "Open at 0:41" })).toBeDefined();
  });

  it("with reduced motion the answer appears whole, not word by word", async () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduced-motion"), addEventListener() {}, removeEventListener() {} }));
    render(<MemoryRouter><AskView /></MemoryRouter>);
    ask("When can I move seedlings outside?");
    await act(async () => resolve(json({ answer: "After the frost [A]. Then morning sun [B].", citations: [src("A"), src("B")], note: null })));
    expect(screen.queryByText(/^Writing from/)).toBeNull();
    expect(screen.getByText(/Then morning sun/)).toBeDefined();
  });

  it("Stop while searching ends the wait and keeps the question", async () => {
    render(<MemoryRouter><AskView /></MemoryRouter>);
    ask("A slow question");
    fireEvent.click(screen.getByRole("button", { name: "Stop" }));
    await waitFor(() => expect(screen.getByText("Stopped before the answer arrived")).toBeDefined());
    expect(screen.getByRole("heading", { name: "A slow question" })).toBeDefined();
  });

  it("sends the earlier turns as history, as the classic Ask does", async () => {
    render(<MemoryRouter><AskView /></MemoryRouter>);
    ask("First?");
    await act(async () => resolve(json({ answer: null, citations: [src("A")], note: "chat is off: strict local" })));
    await screen.findByText("AI is off for questions");
    ask("Second?");
    const body = JSON.parse((fetch as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls.filter(([u]) => u === "/api/chat")[1][1].body as string);
    expect(body.history).toEqual([{ role: "user", content: "First?" }, { role: "assistant", content: "chat is off: strict local" }]);
  });
});
