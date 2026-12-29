import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { Dialog } from "../components/ui/dialog";

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>open</button>
      {open && (
        <Dialog label="Test" onClose={() => setOpen(false)} className="backdrop">
          <button>first</button>
          <input aria-label="field" />
          <button>last</button>
        </Dialog>
      )}
    </>
  );
}

const openIt = () => {
  render(<Harness />);
  const opener = screen.getByText("open");
  opener.focus();
  fireEvent.click(opener);
  return opener;
};

describe("Dialog", () => {
  it("renders into #root (the toasts' stacking context), so a caller's space-y margin cannot move the backdrop", () => {
    const root = document.body.appendChild(Object.assign(document.createElement("div"), { id: "root" }));
    render(<div className="space-y-5" data-testid="host"><p>before</p><Dialog label="Placed" onClose={() => {}} className="backdrop"><button>x</button></Dialog></div>);
    const backdrop = screen.getByRole("dialog", { name: "Placed" }).parentElement!;
    expect(backdrop.parentElement).toBe(root);
    expect(screen.getByTestId("host").contains(backdrop)).toBe(false);
    root.remove();
  });

  it("is a named modal dialog and moves focus to its first control", () => {
    openIt();
    const d = screen.getByRole("dialog", { name: "Test" });
    expect(d.getAttribute("aria-modal")).toBe("true");
    expect(document.activeElement).toBe(screen.getByText("first"));
  });

  it("wraps Tab from the last control to the first", () => {
    openIt();
    screen.getByText("last").focus();
    fireEvent.keyDown(document.activeElement!, { key: "Tab" });
    expect(document.activeElement).toBe(screen.getByText("first"));
  });

  it("wraps Shift+Tab from the first control to the last", () => {
    openIt();
    fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(screen.getByText("last"));
  });

  it("pulls focus back inside when Tab is pressed with focus outside", () => {
    openIt();
    (document.activeElement as HTMLElement).blur();
    fireEvent.keyDown(document.body, { key: "Tab" });
    expect(document.activeElement).toBe(screen.getByText("first"));
  });

  it("closes on Escape even while a text input has focus, and returns focus to the opener", () => {
    const opener = openIt();
    const field = screen.getByLabelText("field");
    field.focus();
    // an input that stops the event must not keep the dialog open
    field.addEventListener("keydown", (e) => e.stopPropagation());
    fireEvent.keyDown(field, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it("closes on a backdrop click but not on a click inside the panel", () => {
    openIt();
    fireEvent.click(screen.getByRole("dialog"));
    expect(screen.queryByRole("dialog")).not.toBeNull();
    fireEvent.click(document.querySelector(".backdrop")!);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
