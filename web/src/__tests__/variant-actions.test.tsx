// Re-run on the other model: a model that fails comes back as HTTP 200 with errors[model]
// (src/reels_scrap/compare.py), so the button must show it, not report success.
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RerunButton } from "../components/VariantActions";

const reply = (body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } }));
afterEach(() => vi.unstubAllGlobals());

describe("RerunButton", () => {
  it("shows the model's error from a 200 reply and does not call onDone", async () => {
    vi.stubGlobal("fetch", reply({ reel_id: "A", variants: {}, diff: {}, errors: { local: "the GPU is busy" } }));
    const done = vi.fn();
    render(<RerunButton id="A" backend="claude-cli" onDone={done} />);
    fireEvent.click(screen.getByRole("button", { name: "Re-run on local" }));
    expect(await screen.findByText("the GPU is busy")).toBeDefined();
    expect(done).not.toHaveBeenCalled();
  });

  it("calls onDone when the model ran", async () => {
    vi.stubGlobal("fetch", reply({ reel_id: "A", variants: { local: {} }, diff: {}, errors: {} }));
    const done = vi.fn();
    render(<RerunButton id="A" backend="claude-cli" onDone={done} />);
    fireEvent.click(screen.getByRole("button", { name: "Re-run on local" }));
    await vi.waitFor(() => expect(done).toHaveBeenCalledOnce());
  });
});
