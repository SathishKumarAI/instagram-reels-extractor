import { render, screen } from "@testing-library/react";
import { Hash } from "lucide-react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "../components/ui/empty-state";
import { PageHeader } from "../components/ui/page-header";
import { Select } from "../components/ui/select";
import { StatTile } from "../components/ui/stat-tile";

describe("page primitives", () => {
  it("PageHeader shows subtitle and actions but never a heading, so the shell h1 stays the only title", () => {
    const { container } = render(<PageHeader subtitle="Context line" actions={<button>Go</button>} />);
    expect(screen.getByText("Context line")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Go" })).toBeTruthy();
    expect(container.querySelector("h1,h2,h3")).toBeNull();
  });

  it("Select keeps its padding when a caller passes layout classes", () => {
    render(<Select aria-label="Sort" className="flex-1"><option>a</option></Select>);
    const cls = screen.getByRole("combobox", { name: "Sort" }).className;
    expect(cls).toContain("px-2");
    expect(cls).toContain("py-1.5");
    expect(cls).toContain("flex-1");
  });

  it("EmptyState announces loading as status and an error as alert, and a plain empty as neither", () => {
    const { rerender } = render(<EmptyState kind="loading">Loading…</EmptyState>);
    expect(screen.getByRole("status").textContent).toBe("Loading…");
    rerender(<EmptyState kind="error">Broke</EmptyState>);
    expect(screen.getByRole("alert").className).toContain("text-red");
    rerender(<EmptyState>Nothing yet</EmptyState>);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("StatTile shows label, value and the line under it", () => {
    render(<StatTile icon={Hash} label="Top tag" value="ai" sub="12 reels" />);
    expect(screen.getByText("Top tag")).toBeTruthy();
    expect(screen.getByText("ai")).toBeTruthy();
    expect(screen.getByText("12 reels")).toBeTruthy();
  });
});
