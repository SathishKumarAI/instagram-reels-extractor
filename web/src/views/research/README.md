# views/research

The Research area of the UI kit (U3.1): tabs Ask, Compare, Build, Knowledge at
`/research/<tab>`. The old Ask (`../archive/ResearchChat.tsx`) and Knowledge
(`../archive/KnowledgePage.tsx`) pages are archived under `views/archive/` (owner, 2026-12-28): the old address redirects here, and the page opens at `/archive/<name>` from Settings > Archived pages.

| Change | File |
|---|---|
| The tab row, which tab is which address, the page frame | `ResearchPage.tsx` |
| Ask: the thread, the question box, the Sources rail, Stop, Copy and Export | `AskView.tsx` |
| What a chat reply means (answer, not in library, AI off ...), citation numbers, the writing state's words | `ask.ts` |
| The wording and buttons of every Ask message (after-states.png) | `AskMessages.tsx` |
| Compare: reels and columns | `CompareView.tsx` |
| Build: kind, source reels, the outline | `BuildView.tsx` |
| Knowledge: kinds, topics, things mentioned | `KnowledgeView.tsx` |
| The Choose reels dialog (Compare and Build) | `ReelPicker.tsx` |

A source opens the reel window on its passage: `components/reel/ReelWindowHost.tsx`, and
`passageAt` in `components/reel/format.ts` picks the tab. In sample mode the words in an
Ask question cause each message: `SAMPLE_ASK` in `lib/sample/shim.ts`.
Controls with no backend call `lib/soon.ts`; each has a row in `docs/ui-kit/UI_BACKEND_GAPS.md`.
