# components/ui

The page primitives. A page composes these; it does not restyle them.

| Change | File |
|---|---|
| The top of a page: subtitle and actions (the title is `shell/Header.tsx`) | `page-header.tsx` |
| Every native select: padding, border, type size | `select.tsx` |
| The line shown for nothing, loading or an error | `empty-state.tsx` |
| One headline number in a card | `stat-tile.tsx` |
| Modal behaviour: focus trap, Escape, focus return | `dialog.tsx` |
| Ask for a line of text, or a yes or no before an action that cannot be undone (never the browser prompt) | `text-dialog.tsx` |
| Card, badge, button, text input | `card.tsx`, `badge.tsx`, `button.tsx`, `input.tsx` |

Rule: callers pass layout classes only (width, flex, spacing). Do not pass padding or
colour to `Select`: on 2026-12-28 every select on all 13 routes computed `6px 8px`
padding and 14 px type, and that is the measurement to keep.
