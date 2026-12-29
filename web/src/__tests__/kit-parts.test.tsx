// The UI kit's base parts (U1.4): each test is named for the failure it catches.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";
import { Button, IconButton } from "@/components/ui/button";
import { Choice } from "@/components/ui/choice";
import { EmptyState } from "@/components/ui/empty-state";
import { Kbd } from "@/components/ui/kbd";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/toaster";

beforeAll(() => {
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
  Element.prototype.scrollIntoView = vi.fn();
  window.matchMedia ??= (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

describe("kit parts", () => {
  it("kit button looks are 44 px high; the old looks keep their height", () => {
    render(<><Button variant="main">Save</Button><Button>Old</Button></>);
    expect(screen.getByRole("button", { name: "Save" }).className).toContain("min-h-11");
    expect(screen.getByRole("button", { name: "Old" }).className).toContain("h-9");
    expect(screen.getByRole("button", { name: "Old" }).className).not.toContain("min-h-11");
  });

  it("an icon button is named by its label and is not a submit button", () => {
    const onClick = vi.fn();
    render(<form onSubmit={() => { throw new Error("submitted"); }}><IconButton label="Star" shortcut="S" onClick={onClick}>*</IconButton></form>);
    const b = screen.getByRole("button", { name: "Star" });
    expect(b.getAttribute("type")).toBe("button");
    fireEvent.click(b);
    expect(onClick).toHaveBeenCalled();
  });

  it("a choice picks an option, then Show all clears it", () => {
    const onChange = vi.fn();
    const { rerender } = render(<Choice label="Category" value="" onChange={onChange} options={[{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Category" }));
    fireEvent.click(screen.getByRole("option", { name: "Beta" }));
    expect(onChange).toHaveBeenLastCalledWith("b");
    rerender(<Choice label="Category" value="b" onChange={onChange} options={[{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Category: Beta" }));
    fireEvent.click(screen.getByRole("option", { name: "Show all" }));
    expect(onChange).toHaveBeenLastCalledWith("");
  });

  it("tabs show only the chosen panel", () => {
    render(<Tabs defaultValue="a"><TabsList><TabsTrigger value="a">One</TabsTrigger><TabsTrigger value="b">Two</TabsTrigger></TabsList><TabsContent value="a">first</TabsContent><TabsContent value="b">second</TabsContent></Tabs>);
    expect(screen.getByText("first")).toBeTruthy();
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Two" }), { button: 0 });
    expect(screen.getByText("second")).toBeTruthy();
    expect(screen.queryByText("first")).toBeNull();
  });

  it("an empty state with a title draws the card and its next step; an error is an alert", () => {
    render(<EmptyState kind="error" title="Could not load" actions={<Button variant="plain">Try again</Button>}>The server did not answer.</EmptyState>);
    expect(screen.getByRole("alert").textContent).toContain("Could not load");
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  });

  it("a skeleton is hidden from screen readers and a key cap shows its key", () => {
    const { container } = render(<><Skeleton className="h-4" /><Kbd>Esc</Kbd></>);
    expect(container.querySelector("[aria-hidden='true']")).toBeTruthy();
    expect(screen.getByText("Esc").tagName).toBe("KBD");
  });

  it("the toaster shows a message sent with toast()", async () => {
    render(<Toaster />);
    await act(async () => { toast("Saved"); });
    expect(await screen.findByText("Saved")).toBeTruthy();
  });
});
