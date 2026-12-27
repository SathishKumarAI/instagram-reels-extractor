# components/reel

The reel window (`docs/ui-kit/REEL_WINDOW.md`), ported from the UI kit onto our `Dialog`.

| Change | File |
|---|---|
| The top bar, the keys, the three parts, the video, the messages | `ReelWindow.tsx` |
| A tab, its Copy button or its empty message | `ReelTabs.tsx` |
| My note, your tags, AI tags, collections, More like this | `ReelSidePanel.tsx` |
| When the note saves (1 s after typing, on blur, before the next reel) | `useNote.ts` |
| Loading a reel, the neighbours' text early, dropping a late reply | `useReelDetail.ts` |
| Times, dates, safe links, the Copy all Markdown, find in transcript, where a cited passage is | `format.ts` |
| The window opened outside the Library (Research sources, Discover cards) | `ReelWindowHost.tsx` |

The caller owns the list order and the flags: it passes `order`, `summary` and `onFlag`.
The archived Reels page (`/archive/reels`) keeps the old drawer (`views/archive/ReelDrawer.tsx`).
