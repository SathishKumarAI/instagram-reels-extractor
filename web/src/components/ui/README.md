# components/ui

The page primitives. A page composes these; it does not restyle them.

| Change | File |
|---|---|
| The top of a page: subtitle and actions (the title is `shell/Header.tsx`) | `page-header.tsx` |
| Every native select: padding, border, type size | `select.tsx` |
| The line shown for nothing, loading or an error; with `title`, the kit's card with next-step `actions` | `empty-state.tsx` |
| One headline number in a card | `stat-tile.tsx` |
| Modal behaviour: focus trap, Escape, focus return | `dialog.tsx` |
| Ask for a line of text, or a yes or no before an action that cannot be undone (never the browser prompt); `Shell`, the frame of any small form dialog | `text-dialog.tsx` |
| Card, badge, text input | `card.tsx`, `badge.tsx`, `input.tsx` |
| Every button: the old looks, the kit looks `main` `plain` `quiet` `on` `danger` (44 px), and `IconButton` | `button.tsx` |
| A hint on hover and focus (Radix Tooltip); `IconButton` uses it | `tooltip.tsx` |
| Tabs and their panels (Radix Tabs) | `tabs.tsx` |
| A filter button with a searchable list (Radix Popover, cmdk) | `choice.tsx` |
| A key cap, a loading block, the message area (sonner, mount once) | `kbd.tsx`, `skeleton.tsx`, `toaster.tsx` |
| Switch, checkbox, radio card, view switch | `controls.tsx` |
| An action menu behind one button; the removable chip of an active filter | `menu.tsx` |
| Side panel and phone bottom sheet (both on `dialog.tsx`) | `sheet.tsx` |
| Undo bar, meter (80% and 100% tones), one chart bar | `feedback.tsx` |
| The kit's reel card and list row | `reel-card.tsx` |
| See every part in every state (dev only, `/dev/parts`) | `../../views/DevParts.tsx` |

The kit parts come from the UI kit's `new-components/` (`docs/ui-kit/UI_COMPONENTS.md`),
ported onto our `Button` and tokens. There is one button file and one empty-state file:
extend them, do not add a second.

Rule: callers pass layout classes only (width, flex, spacing). Do not pass padding or
colour to `Select`: on 2026-12-28 every select on all 13 routes computed `6px 8px`
padding and 14 px type, and that is the measurement to keep.
