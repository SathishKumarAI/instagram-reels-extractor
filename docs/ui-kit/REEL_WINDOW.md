# New reel window

Replaces the side panel that opens when a reel is selected on `/reels`. It can be done by itself, before any other change.

**Pictures in `docs/archive/ui_0.1/mockups`:** `before-reel-window.png` (today, redrawn with invented content), `after-reel-window.png`, `after-reel-window-transcript.png`, `after-reel-window-facts.png`, `after-reel-window-text.png`, `after-reel-window-ai.png`, `after-reel-window-dark.png`, `after-reel-window-messages.png`, `after-phone-reel-window.png`

> **In this repo, 2026-12-28.** Pictures are in `docs/archive/ui_0.1/mockups/` (local only).
> Paths `src/...` were rewritten to `web/src/...`. Since PLAN-2027-02 U3 (#43) today's drawer is
> already a modal `Dialog` (focus stays inside, Escape closes, focus returns), so step 6 of the
> prompt in section 5 is partly done. The working code is in the kit zips in
> `docs/archive/ui_0.1/`, not in the repo.

**Working code is included.** Use prompt C1 in `UI_COMPONENTS.md`. The prompt in section 5 below is only for building it from nothing.

The included code differs from the drawings in five ways: transcripts have no time buttons, because the app stores them without times; key facts replace key points; tags are added in a small box; "Add to collection" and "Open as full page" are not included, because the app has no request or address for them yet; and the phone keeps its actions at the top.

## 1. Why it changes

| Today, in `web/src/views/ReelDrawer.tsx` | New |
|---|---|
| Narrow panel on the right; everything in one long column | Wide window in three parts: video, content, your notes |
| Video scrolls away while you read | Video stays in view |
| Summary, facts, transcript, on-screen text and caption stacked | Five tabs |
| Notes sit below the transcript | Note is always visible |
| Star and archive are only on the reel list | Also in the window |
| Close, find the next card, open it | Previous and Next |
| Related reels are plain links | Links with pictures |

## 2. Where everything goes. Nothing is removed

| Today | New place |
|---|---|
| Title, category | Top of the middle part |
| Copy all, PDF, link, Close | Top bar. PDF shows only when the reel has one |
| Author | Under the video |
| Model badge, tokens | AI details |
| Collections, tags | Right side |
| Your tags | Right side, with add and remove |
| Video | Left |
| Summary with Copy | Summary tab |
| Key facts with times and Copy | Key facts tab; the first four also under Summary |
| Transcript, language, translated mark, Copy | Transcript tab |
| On-screen text, caption, each with Copy | Text and caption tab |
| Notes that save by themselves | My note |
| More like this | Right side |

Added from data the reel list already has: likes, comments, date, length, quality and its reason, star, archive, read.

## 3. Controls

| Control | Does | If it fails or is empty |
|---|---|---|
| Previous reel, Next reel | Moves through the list with its current filters and sort. Keys: Left and Right | Off at the ends |
| Star, Archive, Mark unread | Saves, then shows Undo | Returns to the earlier state and says so |
| Copy all, Copy summary, Copy transcript, Copy facts, Copy on-screen text, Copy caption | Copies and shows "Copied" for 2 seconds | Offers selectable text |
| PDF | Opens the PDF | Hidden when there is none |
| Open original | Opens Instagram in a new tab | Hidden without a link |
| Open as full page | Same content at its own address | None |
| Close | Returns to the same scroll position and card. Key: Esc | None |
| Play, and time buttons such as Play from 0:12 | Plays, or jumps to that time and plays | Time is plain text when no video is saved |
| Summary, Transcript, Key facts, Text and caption, AI details | Changes the tab. Keys: 1 to 5. The last tab stays when moving to another reel | An empty tab says why |
| Find in transcript | Highlights matches and shows a count | "No matches" |
| My note | Saves 1 second after typing stops, when leaving the box and before moving to another reel | "Not saved"; text is kept |
| Add tag, Remove tag | Changes the user's own tags. AI tags are links only | Returns to the earlier tags |
| Add to collection | Uses the app's own collections. Never changes Instagram | "Coming soon" if the app cannot do this yet |
| Run again, Compare models | Opens the existing tools | "Coming soon" if there is no request for it |
| Show text and caption, Read summary, Process now, Try again | Next steps in messages | None |

Shortcuts do nothing while the user types in a field.

## 4. Size and behavior

- Width: up to 1300 px. Video part 300 to 340, content flexible, right part 270 to 320.
- Window height: at most the screen minus 48 px. The top bar and video stay; content and right side scroll separately.
- Under 1100 px: right side moves below the content. Under 768 px: full-screen phone layout with a bottom action bar.
- The video keeps its 9:16 shape and is never cropped. It does not play by itself.
- The open reel is in the address, so Back closes the window and a refresh reopens it.
- Load the next and previous reel's text early, but not their videos.
- Works in all current themes by using the app's existing theme colors. The green in the pictures is one theme, not a fixed color.

## 5. Prompt to build it from nothing

```text
Redesign the window that opens when a reel is selected. Read docs/ui-kit/REEL_WINDOW.md and open every picture it names.

Privacy: do not open my real library, print reel content or take pictures of it. Test with invented sample reels.

First, without changing code, read web/src/views/ReelDrawer.tsx, its use in web/src/views/ReelsPage.tsx and any other page, web/src/lib/api.ts, and the components it uses. Tell me:
- every item shown today and its new place, and anything section 2 misses;
- which data and requests exist for star, archive, read, tags, collections and similar reels;
- whether transcripts are stored with times;
- the files you will change.
Then wait for my yes.

After my yes:
1. Take "before" pictures with sample reels at 390 and 1440 px.
2. Split the window into small parts: ReelWindow, ReelTopBar, ReelVideo, ReelTabs, one part for each tab, ReelSidePanel. Keep data loading in one hook. Reuse HandTags, ModelBadge, QualityBadge, CollectionChip and the existing copy and note logic.
3. Use existing theme colors only, no fixed colors. Check all five themes.
4. If the transcript has no times, show it as readable paragraphs without time buttons. Never invent times. Facts already have times; use those. If a time cannot be read as minutes and seconds, show it as plain text.
5. If a request is missing, mark the control "Coming soon" and list it. Do not fake a result.
6. Keep focus inside the window, name the dialog by its title, and return focus to the card on close.
7. Save the note before moving to another reel. A slow reply for one reel must never appear in another.
8. Build every message in after-reel-window-messages.png.
9. Use the new window everywhere the old one opened. Keep ReelDrawer until I approve, then remove it.

Test: opening, tabs, next and previous with filters, star, archive, note saved before moving, fast switching, no video, no transcript, no facts, no PDF, very long title and transcript, non-English text, keyboard only, 390, 768, 1100 and 1440 px, and all themes.
Finish with "after" pictures at the same sizes, test results, and a list of differences from the mockups.
```
