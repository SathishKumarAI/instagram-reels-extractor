# Screen and button guide

What every control does, what it calls and what happens when it fails. Pictures are in `docs/archive/ui_0.1/mockups`.
API addresses are proposals. Prompt U0 matches them to the real code. When code and this file differ, fix one in the same commit.

> **In this repo, 2026-12-28.** None of the proposed addresses below exists. Every real route
> starts with `/api/`; the table of route groups is in
> [`src/reels_scrap/api/README.md`](../../src/reels_scrap/api/README.md). The closest real routes:
>
> | Proposal | Real route today |
> |---|---|
> | `GET /items`, `GET /items/{id}` | `GET /api/reels`, `GET /api/reels/{id}` (filtering and sorting are in the browser) |
> | `PATCH /items/{id}`, `PATCH /items/{id}/note`, `PUT /items/{id}/tags` | `POST /api/reels/{id}/annotate` (flags, note and hand tags in one patch) |
> | `GET /search` | `GET /api/search` |
> | `POST /tags/merge` | `POST /api/tags/rename` (an existing name merges, an empty name deletes) |
> | `POST /saved-searches`, `GET /saved-searches` | `POST /api/views`, `GET /api/views`, `POST /api/views/{name}/delete` |
> | `POST /imports` | `POST /api/ingest` (one URL), `POST /api/import-export` (data export file) |
> | `POST /exports` | `GET /api/export.csv`, `.md`, `.xlsx` |
> | `GET /knowledge` | `GET /api/knowledge`, `POST /api/knowledge/rebuild` |
> | `POST /items/{id}/reprocess` | `POST /api/reels/{id}/compare` (stores a variant), `POST /api/reels/{id}/promote` |
> | `GET /library/summary`, usage | `GET /api/stats` |
>
> The rest (collections, random, bulk, rules, storage, settings, tasks, things, usage per reel,
> research compare and export, session unlock) have no route. U0 lists them as gaps.

## Rules for every control

- A button says what it does: "Delete 3 reels", not "OK".
- On press: respond within 100 ms, prevent double sending, and show progress after 400 ms.
- On failure: keep what the user typed, say what happened and offer the next action.
- Success messages use the same verb as the button: "Export" then "Exported".
- Anything reversible happens at once with Undo. Anything permanent asks first and names what will be lost.
- Every control works by keyboard, has a visible focus and a name for screen readers, and is at least 44 px on touch screens.
- Disabled controls explain why.

## Shared: menu and top bar

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Home, Library, Research, Discover, Settings | Opens the page; marks the current one | None | Page error with Try again |
| Hide thumbnails / Show thumbnails | Hides all pictures at once and stops loading them | Saved on this device; default in `PATCH /settings` | Stays hidden if saving fails |
| Add a reel | Opens a dialog: paste links, upload export, upload file | `POST /imports` | Marks bad links and keeps the good ones |
| Ctrl/Cmd+K | Opens search from anywhere | `GET /search` | Word search if meaning search is down |

## Home (`after-home.png`, `after-phone-home.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Search box | Enter opens Library with results | `GET /search` | Shows closest matches and a clear-filters action |
| Surprise me | Opens one random reel, avoiding the last 20 shown | `GET /items/random` | With no reels, invites adding one |
| Continue cards | Reopens the last 3 reels where the user stopped | `GET /items?view=recent` | Section hidden when empty |
| Recently added cards | Opens the reel panel | `GET /items?sort=added` | First-run guide when empty |
| Collection row | Opens Library filtered to it | `GET /collections` | Offers to create one |
| New collection | Names and creates a collection | `POST /collections` | Keeps the name; says if it is already used |
| Saved search row | Opens Library with that search and its filters | `GET /saved-searches` | Section hidden when there are none |
| Your library numbers | Reels, starred, categories, tags and top tag. Each opens the matching list | `GET /library/summary` | Shows the last known numbers |
| Review them | Lists reels with failed or missing processing | `GET /items?needs_attention=1` | Section hidden when there are none |

## Library, all views (`after-library.png`, `after-table.png`, `after-board.png`, `after-reader.png`, `after-phone-library.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Search library, Search your library | Filters as you type after a 250 ms pause; cancels older requests | `GET /items` | Keeps the last results and shows a notice |
| Category, Tags, Date added, Status, Starred | Adds filters; each shows its value and can be cleared | `GET /items` | "No reels match" with Clear filters |
| Save search | Names the current search and filters | `POST /saved-searches` | Keeps the name typed |
| Grid, Table, Board, Reader | Changes the view and keeps filters and selection | None | None |
| Card | Opens the panel; address changes so it can be reopened | `GET /items/{id}` | "This reel was deleted" with Back |
| Star, Star this reel | Stars at once, with Undo | `PATCH /items/{id}` | Returns to the earlier state and says so |
| Select this reel, Select all, then the bar: Add tags, Add to collection, Move to category, Star, Run again, Export, Delete, Clear | Tag, add to collection, export or delete many | `POST /items/bulk` | Reports how many worked and which did not |
| Table heading: Reel, Category, Tags, Added, Length, Status | Sorts; pressing again reverses | `GET /items` | Keeps the earlier order |
| Board card, Move to | Drag to another category; also "Move to" by keyboard | `PATCH /items/{id}` | Card returns to where it was |
| Manage tags: Find a tag, Rename, Merge, Delete | Rename, merge or delete, showing how many reels change | `POST /tags/merge` | No partial change |
| Sort: newest first | Newest, oldest, title or last opened | `GET /items` | Keeps the earlier order |
| Show more | Loads the next page and keeps the scroll position | `GET /items`, next cursor | Try again in place |
| New category | Adds a column | `POST /categories` | Says if the name is used |
| Previous, Next | Moves through the current list in Reader | `GET /items/{id}` | Off at the ends, with a reason |
| Smaller text, Larger text | Changes Reader text in four sizes | Saved on this device | None |
| Add a note | Opens the note box beside the text | `PATCH /items/{id}/note` | Keeps the text |
| Ask about this reel | Opens Ask limited to this reel | None | Explains when AI is off |
| Phone: Filters, Grid view, Select | Filters and views open from the bottom; Select turns on checkboxes | None | None |

## Reel panel (`after-library.png`, `after-phone-reel.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Close, Esc or Back | Closes and returns focus to the card | None | None |
| My note | Saves 800 ms after typing stops | `PATCH /items/{id}/note` with version | "Not saved", retries, keeps text; warns if changed elsewhere |
| Tag | Click filters; edit mode adds or removes | `PUT /items/{id}/tags` | Returns to earlier tags |
| Edit tags | Adds or removes tags, with suggestions from existing ones | `PUT /items/{id}/tags` | Returns to the earlier tags |
| Add to collection | Chooses one or more collections, or makes a new one | `PUT /items/{id}/collections` | No partial change |
| How this was made | Opens the page with text, tokens and cost for this reel | `GET /usage/items/{id}` | Says "Not recorded" for old reels |
| Transcript line, such as 0:12 | Jumps to that time when media is available | None | Shows text only |
| Open original | Opens the source in a new tab, sending no referrer | None | "Link no longer works" |
| Export | Markdown or JSON for this reel | `GET /items/{id}/export` | Try again |
| Related reels | Opens a similar reel | `GET /items/{id}/related` | Section hidden |
| Delete | Moves to trash with Undo; kept 30 days | `DELETE /items/{id}` | Reel stays |

## Reel window (`after-reel-window.png` and its tabs, `after-phone-reel-window.png`)

Replaces the reel panel above when a reel is opened from any page. Full instructions: `REEL_WINDOW.md`.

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
| Archive, Starred, Copy all, Original (phone bar) | Same actions as the top bar | Same as above |
| Next reel, in the "could not be opened" message | Skips to the next reel | None |

## Research: Ask (`after-ask.png`, `after-phone-ask.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Question box "Ask another question", Ask | Sends the question; Shift+Enter adds a line | `POST /research/ask`, streamed | Keeps the question; Try again |
| Stop | Ends the answer and keeps what arrived, marked incomplete | `POST /research/{id}/cancel` | Stops showing at once |
| Search in: Gardening; on phones In: Gardening | Whole library, a collection or selected reels | Sent with the question | Says how many reels are included |
| Numbered citation, Open source 1; on phones Show 2 sources | Highlights the matching source | None | Citation is not shown unless verified |
| Open at 0:41 | Opens the reel at that passage | `GET /items/{id}` | "This source was deleted" |
| Save as note | Saves answer and sources in Knowledge | `POST /knowledge` | Keeps the answer on screen |
| Copy with sources, Export | Copies or downloads with links | None / `GET /research/{id}/export` | Offers selectable text |
| Helpful, Wrong | Records a rating; Wrong asks which part | `POST /research/{id}/rating` | Can be sent again |

States: searching, answering, stopped, "Not in your library", AI off, model not running, over limit, failed.

## Research: Compare (`after-compare.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Choose reels, Remove on a reel | Picks 2 to 25 reels | `GET /items` | Explains the limit |
| Add column, Remove on a column | Up to 8 columns | None | Explains the limit |
| Suggest columns | Suggests columns; nothing runs until the user agrees | `POST /research/columns` | User types their own |
| Column heading, such as When to sow | Renames the column, then offers to fill it again | `POST /research/compare` | Keeps the earlier result |
| Compare 3 reels | Time and cost show beside it first, then it fills the table | `POST /research/compare` | Finished rows stay |
| Numbered source in a cell | Shows the exact words and time in the reel | None | "Not stated" when no proof exists |
| Try a row again | Reruns one chosen reel | `POST /research/compare` | Keeps the earlier row |
| Save to Knowledge | Saves the table with its sources | `POST /knowledge` | Table stays open |
| Copy with sources, Export CSV, Export Markdown | Copies or downloads | `GET /research/{id}/export` | Try again |

## Research: Build (`after-build.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Guide, Checklist, Brief | Chooses the kind of document | None | None |
| Collection: Gardening, Choose reels | Chooses the source reels | `GET /collections` | Says when there is too little to use |
| Section title | Renames a section before it is written | None | Keeps the text |
| Move up, Move down, Remove, Add section | Changes the outline. Remove has Undo | None | None |
| Read | Opens a finished section with its sources | `GET /research/{id}` | Try again |
| Stop | Stops the section being written and keeps finished ones | `POST /research/{id}/cancel` | Stops showing at once |
| New outline | Suggests another outline; asks first if text would be lost | `POST /research/outline` | Keeps the current one |
| Write the rest | Writes waiting sections one by one; likely cost shows beside it | `POST /research/build` | Finished sections stay |
| Preview, Export Markdown | Shows or downloads the document with sources | `GET /research/{id}/export` | Try again |

## Research: Knowledge and Things mentioned (`after-knowledge.png`, `after-things.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Search saved answers, guides and notes | Searches saved work only | `GET /knowledge` | Shows closest matches |
| All, Answers, Guides, Notes, Things mentioned | Filters by kind | `GET /knowledge` | Explains what will appear here |
| Topic, Rename topics | Filters by topic; renames or merges topics | `PATCH /topics` | Keeps the earlier names |
| Open | Opens the saved item to read, edit or export | `GET /knowledge/{id}` | "This was deleted" |
| Search tools, places, products and links | Searches names found in reels | `GET /things` | Shows closest matches |
| Tools, Places, Products, Recipes, Links | Filters by kind of thing | `GET /things` | Explains what will appear here |
| Show reels | Lists the reels and exact passages | `GET /things/{id}` | "No reels left" |
| Merge, Fix | Joins two names, or corrects a name or kind. Undo offered | `PATCH /things/{id}` | No partial change |

## Discover and Try it list (`after-discover.png`, `after-try-it.png`, `after-phone-discover.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Surprise me | Opens one random reel, avoiding the last 20 | `GET /items/random` | With no reels, invites adding one |
| Forgotten, Like what you saved lately, Needs a note | Groups of reels, each with a short reason | `GET /discover` | Empty groups are hidden |
| Not interested | Hides that reel here, with Undo | `POST /discover/hide` | Reel returns |
| Write a note | Opens the first reel without a note | None | None |
| For you, Try it list | Changes the page | None | None |
| Add from a reel | Chooses a reel and writes the task | `POST /tasks` | Keeps the text |
| Done checkbox | Marks as done, then offers Write result | `PATCH /tasks/{id}` | Returns to not done |
| Set date, Change date | Chooses a day. Sends no reminder unless the user turns one on | `PATCH /tasks/{id}` | Keeps the earlier date |
| Write result, Read result, Save result | Records how it went ("How did it go?") and "What would you change?" | `PATCH /tasks/{id}` | Keeps the text |
| Try again | Copies a finished task back to To try | `POST /tasks` | Try again |
| Remove | Removes the task, not the reel, with Undo | `DELETE /tasks/{id}` | Task stays |

## Settings: Usage (`after-usage.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Today, This month, All time | Changes the period for all totals and charts | `GET /usage/summary` | Keeps earlier numbers and marks them old |
| Show as tables | Replaces charts with the same numbers | None | None |
| Export usage | CSV for the chosen period | `GET /usage/export` | Try again |
| Day bar | Shows its date and cost on hover or keyboard focus | None | None |
| Pause background work | Finishes the current step, then waits; changes to Resume | `POST /jobs/pause` | Says that work is still running |
| Graphics card panel | Live readings for the whole card | `GET /ai/hardware`, streamed | "Not available" for each missing reading |
| Most expensive first, Failed only | Sorts or filters the reel list | `GET /usage/items` | "No failed reels" |
| Details | Opens the reel processing page | `GET /usage/items/{id}` | "This reel was deleted"; totals remain |

## One reel: text, tokens and cost (`after-reel-usage.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Transcript, Summary, Key points, Caption | Shows that text; adds On-screen text when found | None | Says why there is none |
| Copy | Copies the text shown | None | Offers selectable text |
| Correct text | Edits; shows which steps rerun and the cost first | `POST /items/{id}/text-versions` | Keeps the correction |
| Run again | Choose steps and model, see likely cost, confirm | `POST /items/{id}/reprocess` | Earlier version stays in use |
| Compare versions | Two versions side by side; choose which to keep | `GET /items/{id}/versions` | Hidden with only one version |

## Settings: Import, AI, Privacy, Appearance (`after-import.png`, `after-ai-settings.png`, `after-ai-outside.png`, `after-privacy.png`, `after-appearance.png`, `after-phone-settings.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Upload export | Shows a count and preview before importing | `POST /imports/preview` | Says which file was not accepted |
| Links box, Check links | Checks each link before adding anything | `POST /imports/preview` | Marks bad links and keeps the good ones |
| How to get it | Shows steps for the Instagram export | None | None |
| Upload files | Adds videos the user owns | `POST /imports/preview` | Says which file and why |
| Set up phone sharing | Shows steps for this phone | None | Says when the network does not allow it |
| Review list, Import 32 reels | Shows every item; then starts | `POST /imports` | Finished items stay |
| Review duplicates, Review links | Side by side or as a list; the user chooses | `GET /library/cleanup` | Nothing is deleted by itself |
| Pause, Resume, Retry 2, Cancel, Details | Controls the import | `POST /imports/{id}/...` | Finished items stay |
| Automatic sync switch, Sync settings | Private edition only; shows a warning first | `PATCH /settings/sync` | Stays off |
| Where AI runs: On this computer, Outside AI service, No AI | This computer, outside service or none | `PATCH /settings/ai` | Keeps the earlier choice |
| Check again | Finds the graphics card and models again | `POST /ai/detect` | Tells how to start the AI program |
| Model choices: Answers questions, Summarizes and tags, Finds related reels | Changes models; warns if the index must be rebuilt | `PATCH /settings/ai` | Old index keeps working |
| Test with a sample question | Uses invented text; shows time and success | `POST /ai/test` | Plain reason and next step |
| Get another model | Shows size, then asks before download | `POST /ai/models` | Can resume or remove |
| Work hours | When background work may run | `PATCH /settings/ai` | Keeps the earlier choice |
| When another program needs the card | Pause and continue later, or keep working | `PATCH /settings/ai` | Keeps the earlier choice |
| Service | Chooses the outside provider; asks for its key in a protected field | `PATCH /settings/ai` | Says that the key was not accepted, never shows it |
| Hide thumbnails when the app opens | Sets the default | `PATCH /settings/privacy` | Returns to earlier value |
| Lock after 10 minutes | Locks the server session, not just the screen | `PATCH /settings/privacy` | Stays unlocked and says so |
| Use an outside AI service | Allows or blocks all outside calls on the server | `PATCH /settings/ai` | Stays blocked |
| Allow video frames | Needs outside AI turned on | `PATCH /settings/ai` | Stays off |
| Export | Prepares one download; link expires | `POST /exports` | Try again |
| Delete library | Needs the word DELETE typed; offers export first | `POST /library/delete` | Reports what remains |
| Monthly limit | Stops AI work at this amount | `PATCH /settings/budget` | Keeps the earlier limit |
| Theme: Light, Dark, Same as this computer, Catppuccin light, Catppuccin dark, Databricks light, Databricks dark | Applies at once | Saved on this device | Uses System |

## Settings: Rules and Storage (`after-rules.png`, `after-storage.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Rule switch | Turns a rule on or off. Past changes stay | `PATCH /rules/{id}` | Returns to the earlier state |
| Edit | Opens the rule in the form | `GET /rules/{id}` | Try again |
| Undo last run | Reverses that run, except items the user changed since | `POST /rules/{id}/undo` | Reports how many were undone |
| When, Then, Words, Collection | Builds the rule; fields change with the choice | None | Marks the field to fix |
| Preview matches | Lists the reels that would change | `POST /rules/preview` | "No reels match yet" |
| Save rule | Saves; asks whether to run on existing reels | `POST /rules` | Keeps the form |
| Choose videos to remove, Review videos | Lists videos by size and last opened | `GET /storage/videos` | Try again |
| Move videos to trash | Removes videos, keeps text and notes | `POST /storage/videos/trash` | Reports what remains |
| Manage models | Shows size and use; removes a model not in use | `GET /ai/models` | Explains why one cannot be removed |
| Open trash, Restore, Delete now | Lists trash with days left; restores or removes for good | `GET /trash` | Item stays in trash |
| Empty trash | Asks first, naming how many and how much | `DELETE /trash` | Reports what remains |
| Back up now, Manage backups, Change schedule | Makes and checks a backup; lists them; sets the time | `POST /backups` | Says that the backup is not complete |
| Restore a backup | Shows its date and contents, backs up the current library, then restores | `POST /backups/{id}/restore` | Returns to the current library |

## Account, hosted version only (`after-account.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Change plan, Payment and invoices, Cancel plan | Opens the payment provider's own page | `POST /billing/portal` | Plan stays as it was |
| Change password, Two-step settings | Asks for the current password first | Sign-in service | Says what to correct |
| Show devices, Sign out everywhere | Lists sessions; ends all but this one | `DELETE /sessions` | Lists sessions still open |
| Connect a computer, New code | Shows a one-time code for 10 minutes | `POST /devices/pairing` | Offers a new code |
| Test connection, Remove | Runs an invented question; removes access at once | `DELETE /devices/{id}` | Says that access is still active |
| Export everything | Prepares one download | `POST /exports` | Try again |
| Close account | Offers export, then asks for the password | `DELETE /account` | Account stays open |

## Dialogs (`after-dialogs.png`)

Esc and Close cancel. Focus starts in the first field and returns to the button that opened the dialog. Typed text is kept until the page is left.

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Search or jump to | Finds reels, saved work, collections and pages; arrow keys and Enter | `GET /search` | Pages still work when search is down |
| Name, Save search | Saves search and filters together | `POST /saved-searches` | Keeps the name |
| Merge tags | Joins two tags with Undo | `POST /tags/merge` | No partial change |
| Create collection, Add 3 reels, Done | Finishes the dialog | `POST /collections` | Dialog stays open |
| Model, Start from, Run again | Chooses model and first step; later steps follow | `POST /items/{id}/reprocess` | Earlier version stays in use |
| Keep version 1, Keep version 2 | Chooses the version in use; the other is kept | `PATCH /items/{id}/version` | No change |
| What, Format, Export | Chooses reels and file type | `POST /exports` | Try again |
| Type DELETE to confirm, Export first, Delete library | Button works only when the word matches | `POST /library/delete` | Reports what remains |
| Download 8 GB | Starts the download with progress and Cancel | `POST /ai/models` | Can continue later |

## Messages and empty screens (`after-states.png`)

| Control | Does | Calls | If it fails or is empty |
|---|---|---|---|
| Add a reel, Try sample reels | First screen for a new library. Samples are marked and removable | `POST /library/sample` | Try again |
| Clear filters | Shows all reels again | None | None |
| Try again, Show details | Repeats the request; shows an error ID to copy | Same request | Message stays |
| Undo | Reverses the last action. Shown 10 seconds and reachable by keyboard | Matching request | Says what could not be undone |
| Stop | Ends the answer | `POST /research/{id}/cancel` | Stops showing at once |
| Open closest reel, Search all reels | Next steps when the library has no answer | None | None |
| Check again, Open AI settings, Choose a smaller model | Fixes local AI problems | `POST /ai/detect` | Message stays with the reason |
| Change limit, Use local AI | Next steps at 80% and 100% of the limit | `PATCH /settings/budget` | Limit stays |
| Save now, Copy text | Keeps an unsaved note safe | `PATCH /items/{id}/note` | Text stays on screen |
| Keep mine, Keep the other, Show both | Settles two versions of a note | `PATCH /items/{id}/note` | Both are kept |
| Password, Unlock | Opens a locked app | `POST /session/unlock` | Says that the password is wrong; slows repeated tries |
| Email, Password, Sign in, Forgot password | Hosted version only | Sign-in service | Does not reveal whether the email exists |
