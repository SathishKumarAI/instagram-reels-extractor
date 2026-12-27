import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TextDialog } from "../components/ui/text-dialog";

const renameTag = vi.fn(async (_from: string, _to: string) => ({ reels_updated: 3 }));
vi.mock("../lib/api", () => ({
  api: {
    tags: async () => [
      { tag: "food", count: 3, collections: [] },
      { tag: "recipes", count: 5, collections: [] },
    ],
    renameTag: (from: string, to: string) => renameTag(from, to),
  },
}));
import TagsPage from "../views/archive/TagsPage";

describe("TextDialog", () => {
  const setup = () => {
    const onSave = vi.fn(), onCancel = vi.fn();
    render(<TextDialog title="Save view" label="Name" initial="a" onSave={onSave} onCancel={onCancel} />);
    return { onSave, onCancel, field: screen.getByLabelText("Name") };
  };

  it("is a named dialog that focuses its field and saves the typed value on Enter", () => {
    const { onSave, field } = setup();
    expect(screen.getByRole("dialog", { name: "Save view" })).toBeDefined();
    expect(document.activeElement).toBe(field);
    fireEvent.change(field, { target: { value: "cooking" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onSave).toHaveBeenCalledWith("cooking");
  });

  it("saves on the Save button and disables it while the field is blank", () => {
    const { onSave, field } = setup();
    fireEvent.change(field, { target: { value: "  " } });
    expect((screen.getByRole("button", { name: "Save" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: "x" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith("x");
  });

  it("cancels on the Cancel button without saving", () => {
    const { onSave, onCancel } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("cancels on Escape from inside the field without saving", () => {
    const { onSave, onCancel, field } = setup();
    act(() => { fireEvent.keyDown(field, { key: "Escape" }); });
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe("TagsPage rename", () => {
  beforeEach(() => renameTag.mockClear());

  const rename = async (tag: string, to: string) => {
    render(<MemoryRouter><TagsPage /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: "Edit tags" }));
    fireEvent.click(await screen.findByRole("button", { name: new RegExp(tag) }));
    const field = screen.getByLabelText(/New name/);
    fireEvent.change(field, { target: { value: to } });
    fireEvent.keyDown(field, { key: "Enter" });
  };

  it("does not send a delete until it is confirmed, and says how many reels it changes", async () => {
    await rename("food", "");
    const confirm = screen.getByRole("dialog", { name: "Delete #food?" });
    expect(confirm.textContent).toContain("This changes 3 reels.");
    expect(renameTag).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(renameTag).toHaveBeenCalledWith("food", ""));
  });

  it("does not send a merge into an existing tag until it is confirmed", async () => {
    await rename("food", " Recipes ");
    expect(screen.getByRole("dialog", { name: "Merge #food into #recipes?" })).toBeDefined();
    expect(renameTag).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Merge" }));
    await waitFor(() => expect(renameTag).toHaveBeenCalledWith("food", "recipes"));
  });

  it("sends nothing when the confirm step is cancelled", async () => {
    await rename("food", "");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(renameTag).not.toHaveBeenCalled();
  });

  it("sends a rename to a new name at once, with no confirm step", async () => {
    await rename("food", "meals");
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(renameTag).toHaveBeenCalledWith("food", "meals"));
  });
});
