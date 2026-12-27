import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HandTags } from "../components/HandTags";

describe("HandTags", () => {
  it("draws a hand tag as an outline, never as a filled model-tag chip", () => {
    render(<HandTags id="AAA" initial={["buy"]} />);
    const chip = screen.getByText("buy").parentElement!;
    expect(chip.className).toContain("border-dashed");
    expect(chip.className).not.toContain("bg-surface0");
    expect(screen.getByLabelText("remove buy")).toBeDefined();
  });
});
