# UI kit

> **In this repo, 2026-12-28: do not follow steps 1, 3 and 4 as written.** Step 1 is false here:
> `package.json` is in `web/`, not the repo root, and the zip also holds `.claude/skills/` files
> that would land in the repo. The kit stays zipped in `docs/archive/ui_0.1/`; its docs are
> already in `docs/ui-kit/`. The owner's order is U0, then U1 to U5 (step 5); C1 to C3 are a
> source of parts, not a first step. See [README.md](README.md).

1. Back up your project. Unzip this into its main folder, the one with `package.json`.
2. Look at the `working-` pictures in `docs/archive/ui_0.1/mockups`. They show tested code.
3. Open Claude Code and paste prompt **C1** from `docs/ui-kit/UI_COMPONENTS.md`. It adds the new reel window.
4. If you like it, paste C2 (Reels, Table, Reader, Board), then C3 (all other pages).
5. For the full redesign with the five-item menu, use prompts U0 to U5 in `docs/ui-kit/UI_CHANGES.md` afterwards.

| File | Use |
|---|---|
| `new-components/` | Tested code to add |
| `docs/ui-kit/UI_COMPONENTS.md` | How to add it, a plan for every page, prompts C1 to C3 |
| `docs/ui-kit/REEL_WINDOW.md` | The reel window in detail |
| `docs/ui-kit/UI_CHANGES.md` | Full redesign, colors, prompts U0 to U5 |
| `docs/ui-kit/UI_SPEC.md`, `docs/ui-kit/UI_INVENTORY.md` | What every control does, and a tick-off list |
| `docs/ui-kit/FEATURES.md` | Everything the app has today that must stay |

Claude Code must use invented reels, never your real library.
