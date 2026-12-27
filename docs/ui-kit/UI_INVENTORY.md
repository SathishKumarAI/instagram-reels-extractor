# Screen inventory

Made from the mockups. It lists every part, button, field and link in each picture. Tick a line only when the control works in the app and its row in `UI_SPEC.md` is met.
Example names, dates and numbers are invented. Repeated controls are listed once.

## State in this repo, 2026-12-28

Added to the kit text. A line is ticked only after the control was tried in the browser in sample
mode (U2, 2026-12-28: Home, Library views, reel window, phone Library; 172 lines. U3.1: Ask,
Compare, Build, Knowledge, the Ask messages, phone Ask; 35 lines. U3.2: Discover, phone
Discover; 6 lines. U4.1: AI settings, Appearance; 8 lines. U4.2: Usage, one reel, Dialogs; 20 lines. U5: every line tried again, 35 more ticked; 276 of
481 now, the other 205 counted by reason in UI_REPORT.md). The unticked
lines of those sections and why are in [UI_REPORT.md](UI_REPORT.md). Pictures are in
`docs/archive/ui_0.1/mockups/` (local only, not in git).
What the app has today for each section, after PLAN-2027-02 U1 to U4 and U8:

| Inventory section | Closest thing today | Kit prompt |
|---|---|---|
| Home | Overview: stat tiles, cost per model, categories, recently added, Surprise me (`web/src/views/HomePage.tsx`) | U2 |
| Library, all views | Reels, Table, Board, Reader as 4 separate pages; one `Select` style since U4 | U2 |
| Ask, Compare, Build, Knowledge, Things mentioned | Ask (`ResearchChat.tsx`), Knowledge; Research Compare, Build, Things mentioned do not exist | U3 |
| Discover, Try it list | Discover with Save, No, Later; no Try it list | U3 |
| Settings, Import and Sync | Sources and Sync pages, with the dead-letter list | U4 |
| AI settings, Rules, Storage, Privacy, Usage, one reel usage | None as pages; model choice per run in Sources; Compare models is its own page | U4 |
| Settings, Appearance | Theme select in the header bar, five choices | U4 |
| Account and plan | Out of scope: this repo is local only | none |
| Dialogs | One `Dialog` (U3), `TextDialog` and `ConfirmDialog` (U8) in `web/src/components/ui/` | U1, U4 |
| Messages and empty screens | One `EmptyState` with empty, loading and error kinds (U4) | U1, U5 |
| Phone screens | Shell works from 390 px with a menu drawer (U2); no bottom bar | U2 |
| Reel window and its tabs | Today's drawer, a modal since U3 (`web/src/views/ReelDrawer.tsx`) | U2, or C1 in `UI_COMPONENTS.md` |

The kit changes the 4-group menu to 5 items, adds a new palette and the Figtree font, and adds a
sample mode. See the matching section in [UI_CHANGES.md](UI_CHANGES.md).

## Home
Picture: `docs/archive/ui_0.1/mockups/after-home.png`

**Cards and sections:** What are you looking for?; Continue; Recently added; Collections; Saved searches; Your library; 2 reels need attention

**Buttons**
- [x] Surprise me
- [x] Hide thumbnails
- [x] Add a reel
- [ ] New collection
- [x] Review them

**Fields and switches**
- [x] Search your library

**Links:** Starting tomatoes indoors; Lighting a small desk; No-knead bread; Fixing a slipped bike chain; Keyboard shortcuts worth learning; Reading a floor plan; Watercolour hills; Repotting a houseplant; Gardening; Home office; Cooking; Repairs; Best recipes; Starred this month

## Home, dark
Picture: `docs/archive/ui_0.1/mockups/after-home-dark.png`

**Cards and sections:** What are you looking for?; Continue; Recently added; Collections; Saved searches; Your library; 2 reels need attention

**Buttons**
- [x] Surprise me
- [x] Hide thumbnails
- [x] Add a reel
- [ ] New collection
- [x] Review them

**Fields and switches**
- [x] Search your library

**Links:** Starting tomatoes indoors; Lighting a small desk; No-knead bread; Fixing a slipped bike chain; Keyboard shortcuts worth learning; Reading a floor plan; Watercolour hills; Repotting a houseplant; Gardening; Home office; Cooking; Repairs; Best recipes; Starred this month

## Library
Picture: `docs/archive/ui_0.1/mockups/after-library.png`

**Cards and sections:** Library; Starting tomatoes indoors; Summary; Key points; Transcript; Related reels

**Buttons**
- [x] Manage tags
- [x] Hide thumbnails
- [x] Add a reel
- [x] Category
- [x] Tags
- [ ] Date added
- [x] Status
- [x] Starred
- [x] Save search
- [x] Sort: newest first
- [x] Star this reel
- [x] Close
- [x] Edit tags
- [ ] Add to collection
- [ ] Transcript line, such as 0:12
- [x] Open original
- [x] Export
- [ ] Delete

**Fields and switches**
- [x] Search your library
- [ ] Select this reel
- [x] My note

**Links:** Grid; Table; Board; Reader; Starting tomatoes indoors; Lighting a small desk; No-knead bread; Fixing a slipped bike chain; Keyboard shortcuts worth learning; Reading a floor plan; Watercolour hills; Repotting a houseplant; How this was made; Planting out, step by step

## Library, Table view with bulk actions
Picture: `docs/archive/ui_0.1/mockups/after-table.png`

**Cards and sections:** Library

**Buttons**
- [x] Manage tags
- [x] Hide thumbnails
- [x] Add a reel
- [x] Category
- [x] Tags
- [ ] Date added
- [x] Status
- [x] Starred
- [x] Save search
- [ ] Add tags
- [ ] Add to collection
- [ ] Move to category
- [x] Star
- [ ] Run again
- [x] Export
- [ ] Delete
- [x] Clear
- [x] Reel
- [ ] Added
- [x] Length
- [ ] Star this reel
- [ ] Show more

**Fields and switches**
- [x] Search your library
- [x] Select all
- [x] Select this reel

**Links:** Grid; Table; Board; Reader; Starting tomatoes indoors; Lighting a small desk; No-knead bread; Fixing a slipped bike chain; Keyboard shortcuts worth learning; Reading a floor plan; Watercolour hills; Repotting a houseplant

## Library, Board view
Picture: `docs/archive/ui_0.1/mockups/after-board.png`

**Cards and sections:** Library; Gardening; Home office; Cooking; Repairs

**Buttons**
- [x] Manage tags
- [x] Hide thumbnails
- [x] Add a reel
- [x] Category
- [x] Tags
- [ ] Date added
- [x] Status
- [x] Starred
- [x] Save search
- [ ] New category
- [x] Move to

**Fields and switches**
- [x] Search your library

**Links:** Grid; Table; Board; Reader; Starting tomatoes indoors; Repotting a houseplant; Lighting a small desk; Keyboard shortcuts worth learning; No-knead bread; Fixing a slipped bike chain

## Library, Reader view
Picture: `docs/archive/ui_0.1/mockups/after-reader.png`

**Cards and sections:** Library; Starting tomatoes indoors

**Buttons**
- [x] Manage tags
- [x] Hide thumbnails
- [x] Add a reel
- [x] Category
- [x] Tags
- [ ] Date added
- [x] Status
- [x] Starred
- [x] Save search
- [x] Smaller text
- [x] Larger text
- [x] Previous
- [x] Next
- [x] Open original
- [ ] Add a note
- [x] Star
- [ ] Ask about this reel

**Fields and switches**
- [x] Search your library

**Links:** Grid; Table; Board; Reader; Starting tomatoes indoors; Lighting a small desk; No-knead bread; Fixing a slipped bike chain; Keyboard shortcuts worth learning; Reading a floor plan; Watercolour hills

## Library, dark
Picture: `docs/archive/ui_0.1/mockups/after-library-dark.png`

**Cards and sections:** Library; Starting tomatoes indoors; Summary; Key points; Transcript; Related reels

**Buttons**
- [x] Manage tags
- [x] Hide thumbnails
- [x] Add a reel
- [x] Category
- [x] Tags
- [ ] Date added
- [x] Status
- [x] Starred
- [x] Save search
- [x] Sort: newest first
- [x] Star this reel
- [x] Close
- [x] Edit tags
- [ ] Add to collection
- [ ] Transcript line, such as 0:12
- [x] Open original
- [x] Export
- [ ] Delete

**Fields and switches**
- [x] Search your library
- [ ] Select this reel
- [x] My note

**Links:** Grid; Table; Board; Reader; Starting tomatoes indoors; Lighting a small desk; No-knead bread; Fixing a slipped bike chain; Keyboard shortcuts worth learning; Reading a floor plan; Watercolour hills; Repotting a houseplant; How this was made; Planting out, step by step

## Ask your library
Picture: `docs/archive/ui_0.1/mockups/after-ask.png`

**Cards and sections:** Research; When can I move tomato seedlings outside?; Sources

**Buttons**
- [x] Open source 1
- [ ] Save as note
- [x] Copy with sources
- [x] Export
- [ ] Helpful
- [ ] Wrong
- [ ] Search in
- [x] Ask
- [x] Open at 0:41

**Fields and switches**
- [x] Ask another question

**Links:** Ask; Compare; Build; Knowledge

## Research, Compare
Picture: `docs/archive/ui_0.1/mockups/after-compare.png`

**Cards and sections:** Research; Reels to compare; What to compare; Result

**Buttons**
- [x] Remove
- [x] Choose reels
- [x] Add column
- [ ] Suggest columns
- [ ] Compare 3 reels
- [ ] Export CSV
- [ ] Export Markdown
- [ ] When to sow
- [ ] Column heading, such as When to sow
- [ ] Open source 1
- [ ] Try a row again
- [ ] Save to Knowledge
- [ ] Copy with sources

**Links:** Ask; Compare; Build; Knowledge

## Research, Build
Picture: `docs/archive/ui_0.1/mockups/after-build.png`

**Cards and sections:** Research; From these reels; Outline

**Buttons**
- [x] Collection: Gardening
- [x] Choose reels
- [ ] Read
- [x] Move down
- [x] Remove
- [ ] Stop
- [x] Move up
- [x] Add section
- [ ] New outline
- [x] Preview
- [ ] Export Markdown
- [ ] Write the rest

**Fields and switches**
- [x] Guide
- [x] Checklist
- [x] Brief
- [x] Section title

**Links:** Ask; Compare; Build; Knowledge

## Research, Knowledge
Picture: `docs/archive/ui_0.1/mockups/after-knowledge.png`

**Cards and sections:** Research; Topics; When can I move tomato seedlings outside?; Tomatoes from seed to garden; Bread that fits a workday; Three ways to harden off seedlings

**Buttons**
- [ ] Rename topics
- [x] Open

**Fields and switches**
- [x] Search saved answers, guides and notes

**Links:** Ask; Compare; Build; Knowledge; All; Answers; Guides; Notes; Things mentioned; All topics; Gardening; Cooking; Home office; Repairs

## Research, Things mentioned
Picture: `docs/archive/ui_0.1/mockups/after-things.png`

**Cards and sections:** Research

**Buttons**
- [ ] Tools
- [ ] Places
- [ ] Products
- [ ] Recipes
- [ ] Links box
- [ ] Show reels
- [ ] Merge
- [ ] Fix

**Fields and switches**
- [ ] Search tools, places, products and links

**Links:** Ask; Compare; Build; Knowledge; All; Answers; Guides; Notes; Things mentioned

## Discover
Picture: `docs/archive/ui_0.1/mockups/after-discover.png`

**Cards and sections:** Discover; Forgotten; Like what you saved lately; Needs a note

**Buttons**
- [x] Hide thumbnails
- [x] Surprise me
- [x] Not interested
- [x] Write a note

**Links:** For you; Try it list; Watercolour hills; Reading a floor plan; Lighting a small desk; Fixing a slipped bike chain; Repotting a houseplant; Starting tomatoes indoors; Keyboard shortcuts worth learning; No-knead bread

## Discover, Try it list
Picture: `docs/archive/ui_0.1/mockups/after-try-it.png`

**Cards and sections:** Discover; To try; Done

**Buttons**
- [ ] Add from a reel
- [ ] Change date
- [ ] Write result
- [ ] Remove
- [ ] Set date
- [ ] Read result
- [ ] Try again

**Fields and switches**
- [ ] Done checkbox

**Links:** For you; Try it list

## Settings, Import and Sync
Picture: `docs/archive/ui_0.1/mockups/after-import.png`

**Cards and sections:** Settings; Paste links; Instagram export; Your own files; Ready to import; History; Automatic sync; Clean up

**Buttons**
- [ ] Check links
- [ ] Upload export
- [ ] How to get it
- [ ] Upload files
- [ ] Set up phone sharing
- [ ] Review list
- [ ] Cancel
- [ ] Import 32 reels
- [ ] Pause
- [ ] Retry 2
- [ ] Details
- [ ] Automatic sync
- [ ] Sync settings
- [ ] Review duplicates
- [ ] Review links

**Fields and switches**
- [ ] Links box

**Links:** Import; AI; Rules; Storage; Privacy; Usage; Appearance

## AI settings
Picture: `docs/archive/ui_0.1/mockups/after-ai-settings.png`

**Cards and sections:** Settings; Your graphics card is ready; When background work runs

**Buttons**
- [x] Check again
- [ ] Test with a sample question
- [ ] Get another model

**Fields and switches**
- [ ] On this computer
- [ ] Outside AI service
- [ ] No AI
- [ ] Answers questions
- [ ] Summarizes and tags
- [ ] Finds related reels
- [ ] Work hours
- [ ] When another program needs the card

**Links:** Import; AI; Rules; Storage; Privacy; Usage; Appearance

## AI settings, outside service
Picture: `docs/archive/ui_0.1/mockups/after-ai-outside.png`

**Cards and sections:** Settings; Outside AI service

**Fields and switches**
- [ ] On this computer
- [ ] Outside AI service
- [ ] No AI
- [ ] Service
- [ ] Monthly limit

**Links:** Import; AI; Rules; Storage; Privacy; Usage; Appearance

## Settings, Smart rules
Picture: `docs/archive/ui_0.1/mockups/after-rules.png`

**Cards and sections:** Settings; Your rules; New rule

**Buttons**
- [ ] Edit
- [ ] Undo last run
- [ ] Rule switch
- [ ] Preview matches
- [ ] Save rule

**Fields and switches**
- [ ] When
- [ ] Then
- [ ] Words
- [ ] Collection

**Links:** Import; AI; Rules; Storage; Privacy; Usage; Appearance

## Settings, Storage
Picture: `docs/archive/ui_0.1/mockups/after-storage.png`

**Cards and sections:** Settings; 38.0 GB used on this computer; Remove videos, keep the text; Backups

**Buttons**
- [ ] Choose videos to remove
- [ ] Manage models
- [ ] Manage backups
- [ ] Open trash
- [ ] Empty trash
- [ ] Review videos
- [ ] Move videos to trash
- [ ] Back up now
- [ ] Restore a backup
- [ ] Change schedule

**Links:** Import; AI; Rules; Storage; Privacy; Usage; Appearance

## Privacy settings
Picture: `docs/archive/ui_0.1/mockups/after-privacy.png`

**Cards and sections:** Settings; What other people can see; What leaves this computer; Your data

**Buttons**
- [ ] Hide thumbnails when the app opens
- [ ] Lock after 10 minutes
- [ ] Use an outside AI service
- [ ] Allow video frames
- [ ] Export
- [ ] Delete library

**Links:** Import; AI; Rules; Storage; Privacy; Usage; Appearance

## Usage dashboard
Picture: `docs/archive/ui_0.1/mockups/after-usage.png`

**Cards and sections:** Settings; Cost by day; Cost by task; Cost of processing reels, by category; Graphics card now; Each reel

**Buttons**
- [ ] Today
- [ ] This month
- [x] All time
- [x] Show as tables
- [ ] Export usage
- [ ] Pause background work
- [ ] Most expensive first
- [x] Failed only

**Links:** Import; AI; Rules; Storage; Privacy; Usage; Appearance; Details

## one reel, tokens and text
Picture: `docs/archive/ui_0.1/mockups/after-reel-usage.png`

**Cards and sections:** Starting tomatoes indoors; What happened

**Buttons**
- [x] Compare versions
- [x] Run again
- [x] Transcript
- [x] Summary
- [x] Key points
- [x] Caption
- [x] Copy
- [ ] Correct text

**Links:** Usage

## Settings, Appearance
Picture: `docs/archive/ui_0.1/mockups/after-appearance.png`

**Cards and sections:** Settings

**Fields and switches**
- [x] Light
- [x] Dark
- [x] Same as this computer
- [x] Catppuccin light
- [x] Catppuccin dark
- [x] Databricks light
- [x] Databricks dark

**Links:** Import; AI; Rules; Storage; Privacy; Usage; Appearance

## Account and plan, hosted version only
Picture: `docs/archive/ui_0.1/mockups/after-account.png`

**Cards and sections:** Account; Plan; Sign-in and security; Use your own graphics card; Close account

**Buttons**
- [ ] Change plan
- [ ] Payment and invoices
- [ ] Cancel plan
- [ ] Change password
- [ ] Two-step settings
- [ ] Show devices
- [ ] Sign out everywhere
- [ ] Connect a computer
- [ ] Test connection
- [ ] Remove
- [ ] Export everything
- [ ] Close account

## Dialogs
Picture: `docs/archive/ui_0.1/mockups/after-dialogs.png`

**Cards and sections:** Dialogs; Add a reel; Search everything; Save this search; Manage tags; Merge “tomato” into “tomatoes”?; New collection; Add to collection; Run again; Compare versions; Export; Delete everything?; Get another model; Trash; Write result; Connect a computer

**Buttons**
- [ ] Close
- [ ] Upload export
- [ ] Upload files
- [x] Cancel
- [ ] Check links
- [x] Save search
- [x] Rename
- [x] Merge
- [x] Delete
- [x] Done
- [x] Merge tags
- [ ] Create collection
- [ ] New collection
- [ ] Add 3 reels
- [x] Run again
- [x] Keep version 1
- [x] Keep version 2
- [x] Export
- [x] Export first
- [ ] Delete library
- [ ] Download 8 GB
- [ ] Delete now
- [ ] Restore
- [ ] Save result
- [ ] New code

**Fields and switches**
- [ ] Links box
- [x] Search or jump to
- [x] Name
- [ ] Find a tag
- [x] Model
- [ ] Start from
- [x] What
- [x] Format
- [x] Type DELETE to confirm
- [ ] How did it go?
- [ ] What would you change?

**Links:** Starting tomatoes indoors; Tomatoes from seed to garden; Gardening; Usage; Weekend projects; Recipes; Folding a fitted sheet; Cable ties under a desk

## Messages and empty screens
Picture: `docs/archive/ui_0.1/mockups/after-states.png`

**Cards and sections:** Messages and empty screens; Loading reels; Save your first reel; No reels match; Reels could not be loaded; You are offline; Reading 6 passages from 4 reels; Not in your library; The local AI is not running; The model is too big for your card; You have used 80% of your limit; Monthly limit reached; Note not saved; This note changed on another device; Locked; Sign in, hosted version only

**Buttons**
- [x] Add a reel
- [ ] Try sample reels
- [x] Clear filters
- [x] Try again
- [x] Show details
- [x] Undo
- [x] Stop
- [x] Open closest reel
- [x] Search all reels
- [x] Check again
- [x] Open AI settings
- [x] Choose a smaller model
- [ ] Change limit
- [ ] Use local AI
- [x] Save now
- [ ] Copy text
- [ ] Keep mine
- [ ] Keep the other
- [ ] Show both
- [ ] Unlock
- [ ] Sign in
- [ ] Forgot password

**Fields and switches**
- [ ] Password
- [ ] Email

## phone Home
Picture: `docs/archive/ui_0.1/mockups/after-phone-home.png`

**Cards and sections:** What are you looking for?; Continue; Recently added

**Buttons**
- [x] Hide thumbnails
- [x] Add a reel

**Fields and switches**
- [x] Search your library

**Links:** Starting tomatoes indoors; Lighting a small desk; No-knead bread; Fixing a slipped bike chain

## phone Library
Picture: `docs/archive/ui_0.1/mockups/after-phone-library.png`

**Cards and sections:** Library

**Buttons**
- [x] Hide thumbnails
- [x] Add a reel
- [x] Filters
- [x] Grid view
- [x] Select

**Fields and switches**
- [x] Search library

**Links:** Starting tomatoes indoors; Lighting a small desk; No-knead bread; Fixing a slipped bike chain; Keyboard shortcuts worth learning; Reading a floor plan; Watercolour hills; Repotting a houseplant

## phone item
Picture: `docs/archive/ui_0.1/mockups/after-phone-reel.png`

**Cards and sections:** Starting tomatoes indoors; Summary; Key points; Transcript; Related reels

**Buttons**
- [x] Star this reel
- [ ] Transcript line, such as 0:12
- [ ] Open original
- [ ] Export
- [ ] Delete

**Fields and switches**
- [x] My note

**Links:** Back; How this was made; Repotting a houseplant; Planting out, step by step

## phone Ask
Picture: `docs/archive/ui_0.1/mockups/after-phone-ask.png`

**Cards and sections:** Research; When can I move tomato seedlings outside?

**Buttons**
- [x] Open source 1
- [x] Show 2 sources
- [ ] Save as note
- [ ] Copy
- [ ] Helpful
- [ ] Wrong
- [ ] In: Gardening
- [x] Ask

**Fields and switches**
- [x] Ask another question

**Links:** Ask; Compare; Build; Knowledge

## phone Discover
Picture: `docs/archive/ui_0.1/mockups/after-phone-discover.png`

**Cards and sections:** Discover; Forgotten; Like what you saved lately

**Buttons**
- [x] Surprise me
- [x] Try it list
- [x] Not interested

**Links:** Watercolour hills; Reading a floor plan; Repotting a houseplant; No-knead bread

## phone Settings
Picture: `docs/archive/ui_0.1/mockups/after-phone-settings.png`

**Cards and sections:** Settings

**Links:** Import; AI; Rules; Storage; Privacy; Usage; Appearance

## reel window
Picture: `docs/archive/ui_0.1/mockups/after-reel-window.png`

**Buttons**
- [x] Previous reel
- [x] Next reel
- [x] Starred
- [x] Archive
- [x] Mark unread
- [x] Copy all
- [ ] PDF
- [x] Open original
- [ ] Open as full page
- [x] Close
- [ ] Play
- [x] Summary
- [x] Transcript
- [x] Key facts
- [x] Text and caption
- [x] AI details
- [ ] Play from 0:12
- [x] Copy summary
- [x] Remove tag
- [x] Add tag
- [ ] Add to collection

**Fields**
- [x] My note

## reel window, Transcript
Picture: `docs/archive/ui_0.1/mockups/after-reel-window-transcript.png`

**Buttons**
- [x] Previous reel
- [x] Next reel
- [x] Starred
- [x] Archive
- [x] Mark unread
- [x] Copy all
- [ ] PDF
- [x] Open original
- [ ] Open as full page
- [x] Close
- [ ] Play
- [x] Summary
- [x] Transcript
- [x] Key facts
- [x] Text and caption
- [x] AI details
- [x] Copy transcript
- [ ] Play from 0:12
- [x] Remove tag
- [x] Add tag
- [ ] Add to collection

**Fields**
- [x] Find in transcript
- [x] My note

## reel window, Key facts
Picture: `docs/archive/ui_0.1/mockups/after-reel-window-facts.png`

**Buttons**
- [x] Previous reel
- [x] Next reel
- [x] Starred
- [x] Archive
- [x] Mark unread
- [x] Copy all
- [ ] PDF
- [x] Open original
- [ ] Open as full page
- [x] Close
- [ ] Play
- [x] Summary
- [x] Transcript
- [x] Key facts
- [x] Text and caption
- [x] AI details
- [ ] Play from 0:12
- [x] Copy facts
- [x] Remove tag
- [x] Add tag
- [ ] Add to collection

**Fields**
- [x] My note

## reel window, Text and caption
Picture: `docs/archive/ui_0.1/mockups/after-reel-window-text.png`

**Buttons**
- [x] Previous reel
- [x] Next reel
- [x] Starred
- [x] Archive
- [x] Mark unread
- [x] Copy all
- [ ] PDF
- [x] Open original
- [ ] Open as full page
- [x] Close
- [ ] Play
- [x] Summary
- [x] Transcript
- [x] Key facts
- [x] Text and caption
- [x] AI details
- [x] Copy on-screen text
- [x] Copy caption
- [x] Remove tag
- [x] Add tag
- [ ] Add to collection

**Fields**
- [x] My note

## reel window, AI details
Picture: `docs/archive/ui_0.1/mockups/after-reel-window-ai.png`

**Buttons**
- [x] Previous reel
- [x] Next reel
- [x] Starred
- [x] Archive
- [x] Mark unread
- [x] Copy all
- [ ] PDF
- [x] Open original
- [ ] Open as full page
- [x] Close
- [ ] Play
- [x] Summary
- [x] Transcript
- [x] Key facts
- [x] Text and caption
- [x] AI details
- [x] Run again
- [x] Compare models
- [x] Remove tag
- [x] Add tag
- [ ] Add to collection

**Fields**
- [x] My note

## reel window messages
Picture: `docs/archive/ui_0.1/mockups/after-reel-window-messages.png`

**Buttons**
- [ ] Open original
- [x] Show text and caption
- [x] Run again
- [x] Read summary
- [ ] Process now
- [x] Try again
- [ ] Next reel

## phone reel window
Picture: `docs/archive/ui_0.1/mockups/after-phone-reel-window.png`

**Buttons**
- [ ] Play
- [x] Summary
- [x] Transcript
- [x] Key facts
- [x] Text and caption
- [x] AI details
- [ ] Play from 0:12
- [x] Copy summary
- [x] Remove tag
- [x] Add tag
- [ ] Add to collection

**Fields**
- [x] My note
