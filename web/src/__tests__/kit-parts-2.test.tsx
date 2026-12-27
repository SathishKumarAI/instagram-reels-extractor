// The UI kit's remaining parts (U1.5), each test named for the failure it catches.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Checkbox, RadioCard, Switch, ViewSwitch } from "@/components/ui/controls";
import { ChartBar, Meter, UndoBar } from "@/components/ui/feedback";
import { RemovableChip } from "@/components/ui/menu";
import { ListRow, ReelCard } from "@/components/ui/reel-card";
import { BottomSheet, SidePanel } from "@/components/ui/sheet";

afterEach(cleanup);

describe("kit parts 2", () => {
  it("a switch says on or off to a screen reader and flips on click", () => {
    const onChange = vi.fn();
    render(<Switch label="Hide thumbnails" checked={false} onChange={onChange} />);
    const s = screen.getByRole("switch", { name: "Hide thumbnails" });
    expect(s.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(s);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("a checkbox with an error is marked invalid and says why", () => {
    render(<Checkbox label="Accept" checked={false} onChange={() => {}} error="Tick this" />);
    expect(screen.getByRole("checkbox", { name: /Accept/ }).getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Tick this")).toBeTruthy();
  });

  it("a radio card picks its value; a disabled one cannot be picked", () => {
    const onChange = vi.fn();
    render(<><RadioCard name="t" value="a" checked={false} onChange={onChange} title="A" /><RadioCard name="t" value="b" checked={false} onChange={onChange} title="B" disabled /></>);
    fireEvent.click(screen.getByRole("radio", { name: /A/ }));
    expect(onChange).toHaveBeenCalledWith("a");
    expect((screen.getByRole("radio", { name: /B/ }) as HTMLInputElement).disabled).toBe(true);
  });

  it("the view switch marks the current view pressed", () => {
    const onChange = vi.fn();
    render(<ViewSwitch label="View" value="grid" onChange={onChange} views={[{ value: "grid", label: "Grid" }, { value: "table", label: "Table" }]} />);
    expect(screen.getByRole("button", { name: "Grid" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Table" }));
    expect(onChange).toHaveBeenCalledWith("table");
  });

  it("a removable chip's X is a named button", () => {
    const onRemove = vi.fn();
    render(<RemovableChip onRemove={onRemove}>cooking</RemovableChip>);
    fireEvent.click(screen.getByRole("button", { name: "Remove cooking" }));
    expect(onRemove).toHaveBeenCalled();
  });

  it("a meter never draws past its box, and the undo bar is announced", () => {
    const onUndo = vi.fn();
    const { container } = render(<><Meter label="Limit" value={15} max={10} /><ChartBar label="m" value={1} max={0} text="$0" /><UndoBar message="Merged" onUndo={onUndo} /></>);
    expect(screen.getByRole("meter", { name: "Limit" }).getAttribute("aria-valuenow")).toBe("15");
    expect((container.querySelector("[role=meter] > div") as HTMLElement).style.width).toBe("100%");
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toContain("Merged");
  });

  it("a reel card with no title or picture still opens and is named", () => {
    const onOpen = vi.fn();
    const { container } = render(<><ReelCard reel={{ id: "S9", title: "", meta: "m", thumb: null }} onOpen={onOpen} onStar={() => {}} /><ListRow reel={{ id: "S8", title: "Row", meta: "m" }} selected onOpen={onOpen} /></>);
    expect(container.querySelector("img")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^S9/ }));
    expect(onOpen).toHaveBeenCalledWith("S9");
    expect(screen.getByRole("button", { name: "Star S9" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Row/ }).getAttribute("aria-current")).toBe("true");
  });

  it("side panel and bottom sheet are named dialogs that close on Escape", () => {
    for (const Part of [SidePanel, BottomSheet]) {
      const onClose = vi.fn();
      render(<Part id="p" title="Filters" onClose={onClose}><p>x</p></Part>);
      expect(screen.getByRole("dialog", { name: "Filters" })).toBeTruthy();
      fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
      expect(onClose).toHaveBeenCalled();
      cleanup();
    }
  });
});
