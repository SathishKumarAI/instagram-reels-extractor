# UI kit 0.1: the redesign brief

The owner's design kit for the web UI, received 2026-12-28: target screens, what every control
does, a tick-off list, and build prompts U0 to U5. This folder holds the kit's Markdown, checked
against the code of 2026-12-28. The pictures and the kit's code stay out of git.

## Read in this order

| Step | File | For |
|---|---|---|
| 1 | [FEATURES.md](FEATURES.md) | What the app has today and must keep; each row marked present, different or missing, with its file |
| 2 | [UI_CHANGES.md](UI_CHANGES.md) | What changes, the palette and sizes, the rules, and prompts U0 to U5. Its "State in this repo" section maps PLAN-2027-02 to the kit |
| 3 | [UI_SPEC.md](UI_SPEC.md) | What each control does and what happens when it fails; proposed routes mapped to the real `/api/` routes |
| 4 | [UI_INVENTORY.md](UI_INVENTORY.md) | Every card, button and field in each picture, to tick off |
| 5 | [REEL_WINDOW.md](REEL_WINDOW.md) | The new reel window in detail |
| 6 | [UI_COMPONENTS.md](UI_COMPONENTS.md) | The kit's ready-made components, a plan per page, and prompts C1 to C3 |
| | [MOCKUPS.md](MOCKUPS.md), [START_UI.md](START_UI.md) | The kit's notes on its pictures and its own start page, both annotated |
| | [UI_PLAN.md](UI_PLAN.md) | The plan for U1 to U5 and the owner's decisions (old pages archived, old addresses redirect, 2026-12-28) |
| | [UI_REPORT.md](UI_REPORT.md) | What each step built, where every archived page is, bugs, unticked lines |
| | [UI_BACKEND_GAPS.md](UI_BACKEND_GAPS.md) | Each "coming soon" control and the request it waits for |

## Order of use

1. **U0**: plan only, no code. It writes `docs/ui-kit/UI_PLAN.md` and stops for the owner.
2. **U1 to U5**, one at a time, each stopping for the owner's yes.
3. C1 to C3 in `UI_COMPONENTS.md` are a source of parts for U1 and U2, not a first step.

The kit's U0 to U5 supersede U5, U6, U7 and U9 in [../PLAN-2027-02.md](../PLAN-2027-02.md).
U1 to U4 and U8 of that plan are merged; the kit builds on them.

## Where the rest of the kit is

| Thing | Where | In git |
|---|---|---|
| 47 pictures (2 `before-`, 40 `after-`, 5 `working-`) | `docs/archive/ui_0.1/mockups/` | no, local only |
| The kit zips: `reels-ui-kit (1).zip` and `reels-build-kit (1).zip` (newest), two older copies, and `reels-build-kit (docs-root).zip` | `docs/archive/ui_0.1/` | no, local only |
| `new-components/` (ReelWindow, FilterBar, StatusBoard, CommandPalette, small `ui/` parts) | inside the zips | no. The U packages add the code they use |
| "Before" and "after" screenshots that the prompts take | `docs/archive/ui_0.1/screens/` | no, local only |

`docs/archive/` is gitignored: the repo is public and the pre-commit hook blocks media.

## Which kit version these files are

The ui kit and the build kit carry the same seven docs. Five are identical. `FEATURES.md` and
`UI_SPEC.md` differ only in step names: the ui kit says U0 and U5, the build kit says B1, B5 and
P0. Both zips have the same date, so these files are the **ui kit's** version, because its step
names match the prompts in `UI_CHANGES.md`. The build kit's SaaS, AWS, billing and container
parts are out of scope for this repo and were not copied.

## Corrections made to the kit text

Each file says what was changed in a note marked "In this repo, 2026-12-28".

| Kit said | Here |
|---|---|
| `docs/mockups`, `docs/UI_*.md`, `docs/screens/before` | `docs/archive/ui_0.1/mockups/`, `docs/ui-kit/UI_*.md`, `docs/archive/ui_0.1/screens/before` |
| `src/...` | `web/src/...` |
| Unzip into the folder with `package.json` | `package.json` is in `web/`; do not unzip the kit into the repo |
| Run `ui-check` | No such skill here; use the `ui-selfcheck` skill and `web/scripts/measure-ui.js` |
| Theme menu in the sidebar | In the header bar since U2 |
| Parts are `badge`, `button`, `card`, `dialog`, `input` | Also `empty-state`, `page-header`, `select`, `stat-tile`, `text-dialog`; the kit's `empty-state.tsx` clashes by name |
| Proposed routes such as `GET /items` | None exists; `UI_SPEC.md` maps each to the real `/api/` route |

## Kit rules this repo adopts

| Rule | Why |
|---|---|
| Invented sample data only, for all UI work, tests and pictures | The library is private (`docs/PRIVACY.md`); the repo is public |
| No old page is removed until its new place works and the owner says yes. On 2026-12-28 the owner said: archive all 13 under `/archive/`, redirect the old addresses | `FEATURES.md`: no feature may disappear without the owner's written yes |
| Ask the owner before downloading the Figtree font or adding a package | A download adds a dependency and a licence to a public repo |
| A control without a backend shows "Coming soon" with a reason, never a fake result | Kit rule 3 in `UI_CHANGES.md` |
| Never run the kit's scripts (`scripts/*.mjs`, `.claude/hooks/`) | They are the kit's tooling, not this repo's; read them as data |
