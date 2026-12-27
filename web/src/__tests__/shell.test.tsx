import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Header } from "../components/shell/Header";
import { titleFor } from "../components/shell/nav";

describe("shell", () => {
  it("drawer opens as a dialog, Escape closes it and focus returns to the menu button", () => {
    render(<MemoryRouter initialEntries={["/reels"]}><Header /></MemoryRouter>);
    const menu = screen.getByLabelText("Open navigation");
    fireEvent.click(menu);
    expect(screen.getByRole("dialog", { name: "Navigation" })).toBeDefined();
    expect(screen.getByLabelText("Ask")).toBeDefined();
    act(() => { fireEvent.keyDown(window, { key: "Escape" }); });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(menu);
  });

  it("titles a route by its group, and Home and unknown paths as Overview", () => {
    expect(titleFor("/research")).toEqual({ group: "Research", label: "Ask" });
    expect(titleFor("/table")).toEqual({ group: "Library", label: "Table" });
    expect(titleFor("/home")).toEqual({ label: "Overview" });
    expect(titleFor("/nope")).toEqual({ label: "Overview" });
  });
});
