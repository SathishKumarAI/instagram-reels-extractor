# __tests__

Vitest and Testing Library, run with `npx vitest run`. One file per area; each test is
named for the failure it catches.

| Change | File |
|---|---|
| The menu, the redirects of the old addresses, the archived pages, titles | `shell.test.tsx` |
| Sample mode and the prod bundle | `sample.test.ts` |
| Themes; class names that are colours, not sizes | `theme.test.ts`, `class-names.test.ts` |
| UI parts (buttons, dialogs, empty states, kit parts) | `primitives.test.tsx`, `dialog.test.tsx`, `text-dialog.test.tsx`, `empty-state.test.tsx`, `kit-parts.test.tsx`, `kit-parts-2.test.tsx` |
| Home, Library views, the palette | `home.test.tsx`, `library.test.tsx`, `library-table.test.tsx`, `library-board-reader.test.tsx`, `palette.test.tsx` |
| Settings: Import, AI, Appearance, Privacy | `settings.test.tsx` |
| Usage, one reel's page, the Delete and Export dialogs | `usage.test.tsx` |
| The reel window, hand tags | `reel-window.test.tsx`, `handtags.test.tsx` |
| Re-run on the other model: a failed model in a 200 reply | `variant-actions.test.tsx` |
| Research: reply meaning, citation numbers, the passage, Stop, history | `research.test.tsx` |
| Discover: Surprise me, For you groups, Not interested, the harvest's routes | `discover.test.tsx` |
| The archived Ask page | `chat.test.tsx` |
