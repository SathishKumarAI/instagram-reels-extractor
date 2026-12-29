/** The two small dialogs that replace the browser prompt and confirm boxes: one
 *  asks for a line of text, one asks yes or no. Both sit on `dialog.tsx`, which owns
 *  focus, Tab and Escape. These own the title, the field and the two buttons only.
 *  Used by ReelsPage (save view) and TagsPage (rename, merge or delete a tag). */
import { useState, type ReactNode } from "react";
import { Dialog } from "./dialog";
import { Button } from "./button";
import { Input } from "./input";

const BACKDROP = "fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-crust/60 p-4";
const PANEL = "my-24 w-full max-w-md rounded-xl border border-surface0 bg-base p-5 shadow-xl";

/** The frame of a small form dialog: title, body, Cancel and the caller's actions.
 *  Exported for the Settings dialogs (`views/settings/dialogs.tsx`). */
export function Shell({ id, title, onCancel, children, actions }: {
  id: string; title: string; onCancel: () => void; children: ReactNode; actions: ReactNode;
}) {
  return (
    <Dialog labelledBy={id} onClose={onCancel} className={BACKDROP} panelClassName={PANEL}>
      <h2 id={id} className="mb-3 text-lg font-semibold text-text">{title}</h2>
      {children}
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        {actions}
      </div>
    </Dialog>
  );
}

/** Enter in the field saves; Escape, Cancel or a backdrop click cancels. */
export function TextDialog({ title, label, initial = "", saveLabel = "Save", allowEmpty = false, hint, onSave, onCancel }: {
  title: string;
  label: string;
  initial?: string;
  saveLabel?: string;
  allowEmpty?: boolean;    // false: Save is disabled while the field is blank
  hint?: ReactNode;
  onSave: (value: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(initial);
  const blocked = !allowEmpty && !value.trim();
  const save = () => { if (!blocked) onSave(value); };
  return (
    <Shell id="text-dialog-title" title={title} onCancel={onCancel}
      actions={<Button type="button" onClick={save} disabled={blocked}>{saveLabel}</Button>}>
      <label className="mb-1 block text-sm text-subtext" htmlFor="text-dialog-field">{label}</label>
      <Input id="text-dialog-field" value={value} autoComplete="off"
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); save(); } }} />
      {hint && <p className="mt-2 text-sm text-subtext">{hint}</p>}
    </Shell>
  );
}

/** A yes-or-no step before something that cannot be undone. Focus starts on Cancel. */
export function ConfirmDialog({ title, children, confirmLabel, onConfirm, onCancel }: {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Shell id="confirm-dialog-title" title={title} onCancel={onCancel}
      actions={<Button type="button" variant="outline" onClick={onConfirm}>{confirmLabel}</Button>}>
      <div className="text-sm text-text">{children}</div>
    </Shell>
  );
}
