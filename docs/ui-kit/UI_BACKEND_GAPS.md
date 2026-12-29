# UI backend gaps

Each control the new design draws that has no backend request yet. The control shows
"Coming soon" with a reason (kit rule 3 in [UI_CHANGES.md](UI_CHANGES.md)); it never fakes a
result. Gap numbers G1 to G31 are from [UI_PLAN.md](UI_PLAN.md) section 3. Started in U2.2,
2026-12-28; each increment adds its rows.

| Control | Where | Request needed | Data needed | Gap | Added in |
|---|---|---|---|---|---|
| Add to collection | Reel window, right side | `GET/POST /api/collections`, `PUT /api/reels/{id}/collections` | Collections the app owns, apart from Instagram's | G1 | U2.2 |
| Process now | Reel window, "Not processed yet" message | `POST /api/reels/{id}/process` (one reel through the pipeline) | Queue position for "It is 4th in line" | none in G1 to G31 | U2.2 |
| Open as full page | Reel window top bar (not drawn) | none: a client address `/reel/{id}` | none | client only | U2.2 |
| Note conflict ("changed elsewhere") | Reel window, My note | version on `POST /api/reels/{id}/annotate` | Note version | G9 | U2.2 |
| Date added filter and column | Library filter bar, Table | `added_at` on `ReelSummary` | Ingest time; "Date posted" is shown now (Q9) | G4 | U2.3 |
| Delete reel | Library (not drawn) | `DELETE /api/reels/{id}`, a trash | Trash store with 30 days | G6 | U2.3 |
| Bulk Add tags, Add to collection, Move to category, Run again, Delete | Table bulk bar | `POST /api/reels/bulk` | Per-item result; Star and Archive send one request per reel today | G8 | U2.4 |
| Move to category; New category | Board by category | `POST /api/reels/{id}/annotate` with `genre`, or a category route | Owner override of the model's genre | G5 | U2.5 |
| Ask about this reel | Reader toolbar | scope on `POST /api/chat` | Reel id filter | G11 | U2.5 |
| Continue (last 3 opened) | Home | `opened_at` in annotations | Open time per reel | G2 | U2.6 |
| New collection | Home, Collections | `POST /api/collections` | Collections the app owns | G1 | U2.6 |
| Review them: reels with no transcript | Home, needs attention | `GET /api/reels?needs_attention=1` | Today the card counts the dead-letter list and links the classic Sync page | none in G1 to G31 | U2.6 |
| Streamed answer; Stop ends the run on the server | Research Ask | streamed `POST /api/chat`, `POST /api/research/{id}/cancel` | Run id. Today the reply comes whole: Stop ends the wait in the browser, and "writing" shows the received reply word by word | G10 | U3.1 |
| Search in: a collection or chosen reels | Research Ask, question box | a scope on `POST /api/chat` | Reel id filter; today every question searches the whole library | G11 | U3.1 |
| Open at 0:41 for a transcript passage | Research Ask, Sources | a time per citation for transcript rows | Fact citations have a time and open the window on the fact; transcript rows have none, so they say "Open passage" | G12 | U3.1 |
| Helpful, Wrong | Research Ask | `POST /api/research/{id}/rating` | Rating store, answer id | G13 | U3.1 |
| Save as note; Answers, Guides, Notes in Knowledge | Research Ask, Knowledge | `POST/GET /api/knowledge/items` | Saved items. Export in Ask writes the answer and sources to a Markdown file meanwhile | G14 | U3.1 |
| "Answered on this computer. Nothing was sent out." | Research Ask, under an answer (not drawn) | `backend` and `model` on the `/api/chat` reply | Which text model answered; the screen does not guess | none in G1 to G31 | U3.1 |
| "Not in your library" as a server verdict | Research Ask | a `covered` flag on the `/api/chat` reply | Today an answer that cites none of its sources counts as not covered (`views/research/ask.ts`) | none in G1 to G31 | U3.1 |
| 80% and 100% of the monthly limit, Change limit, Use local AI | Research Ask messages | `PATCH /api/settings/budget`, a limit note on `/api/chat`, `PATCH /api/settings/ai` | Spend per month. The messages are built and read a note no server sends yet; sample mode causes them | G30, G28 | U3.1 |
| Try sample reels | Research Ask, "Save your first reel" | `POST /api/library/sample` | A removable sample library | G31 | U3.1 |
| Compare the table, Suggest columns, cell sources, Try a row again, Save to Knowledge, Copy, Export | Research Compare | `POST /api/research/{columns,compare}`, `GET /api/research/{id}/export` | All. Choosing reels and columns works; no result is ever drawn | G16 | U3.1 |
| New outline, Write the rest, Read, Stop | Research Build | `POST /api/research/{outline,build}`, cancel | All. The kind, the reels and the outline edits work; Preview and Export Markdown give the outline only | G17 | U3.1 |
| Rename topics | Research Knowledge | `PATCH /api/topics` | Topic overrides; topic names come from the reels' categories | G18 | U3.1 |
| Things mentioned: list, Show reels, Merge, Fix | Research Knowledge | `GET/PATCH /api/things` | Entity extraction | G19 | U3.1 |
| For you groups on the server; Not interested on every device | Discover For you | `GET /api/discover/library`, `POST /api/discover/hide` | Hidden list. Today the groups are worked out in the browser and Not interested is kept on this device (`views/discover/groups.ts`) | G20 | U3.2 |
| "Not opened for 5 months" | Discover For you, Forgotten | `opened_at` in annotations | Open time per reel; the post date stands in ("Posted 9 months ago, still unread") | G2 | U3.2 |
| "You saved 11 cooking reels this month and wrote no notes" | Discover For you, Needs a note | `has_note` on `ReelSummary`, `added_at` (G4) | The list carries no note; Write a note reads the 10 newest reels one by one to find one without | G4 | U3.2 |
| Try it list: Add from a reel, Done, Set date, Change date, Write result, Read result, Try again, Remove | Discover Try it list | `/api/tasks` CRUD | Tasks; the list is empty and says "Coming soon" | G21 | U3.2 |
| Upload files, Set up phone sharing | Settings > Import, Your own files | `POST /api/imports/preview` for own video files; a sharing address | The server takes Instagram links and the Instagram export only | G26 | U4.1 |
| Ready to import (count and list first), History with Pause, Resume, Retry, Cancel, Details | Settings > Import | `POST /api/imports/preview`, `GET/POST /api/imports` | Import jobs. Today a pasted link and an export are added at once; each sync's result is in Sync details | G26 | U4.1 |
| Paste several links, Check links | Settings > Import, Paste links | `POST /api/imports/preview` with a list | `POST /api/ingest` takes one URL, so the card takes one link | G26 | U4.1 |
| Automatic sync switch, Sync settings | Settings > Import | `PATCH /api/settings/sync` and a scheduler | A schedule. The switch is drawn off and cannot be turned on: no sync runs by itself today | none in G1 to G31 | U4.1 |
| Review duplicates, Review links | Settings > Import, Clean up | `GET /api/library/cleanup` | Duplicate and dead-link finder | G27 | U4.1 |
| Where AI runs: On this computer, Outside AI service, No AI | Settings > AI | `GET/PATCH /api/settings/ai` | Written by the server to config. No choice is drawn as chosen: each sync picks its model, Ask follows `extract.text_backend` | G28 | U4.1 |
| Model for each job (answers, summaries and tags, related reels), Test with a sample question, Get another model | Settings > AI | `PATCH /api/settings/ai`, `POST /api/ai/{test,models}` | The model list (`GET /api/profiles`) and the local AI check (`GET /api/health`) are real | G28 | U4.1 |
| Work hours, When another program needs the card | Settings > AI | `PATCH /api/settings/ai`, `POST /api/jobs/pause` | Job control. A local sync already stops on a busy card (`GpuContended`) | G25 | U4.1 |
| Service and key, Monthly limit | Settings > AI, outside service | `PATCH /api/settings/ai`, `PATCH /api/settings/budget` | Set in config.yaml and the environment; the app never shows a key | G28, G30 | U4.1 |
| Your rules, New rule, Preview matches, Save rule | Settings > Rules | `/api/rules` CRUD, `POST /api/rules/preview` | Rules store and runner | G31 | U4.1 |
| Library size, Remove videos, Manage models, Open trash | Settings > Storage | `GET /api/storage`, `/api/storage/videos`, `GET /api/ai/models`, `/api/trash` | Sizes per part. Free disk space is real (`GET /api/health` disk) | G31, G6, G28 | U4.1 |
| Backup status, Back up now, Restore a backup | Settings > Storage | `GET/POST /api/backups`, `POST /api/backups/{id}/restore` | `reels-scrap backup --list` lists snapshots on the command line only | G31 | U4.1 |
| Hide thumbnails when the app opens, Lock after 10 minutes | Settings > Privacy | `PATCH /api/settings/privacy`, `POST /api/session/unlock` | Server-enforced flags. Not drawn as a switch: the server enforces neither. Hide thumbnails per device works on Home, Library and Discover | G29 | U4.1 |
| Use an outside AI service, Allow video frames | Settings > Privacy | `PATCH /api/settings/ai` that the server enforces on every call | Not drawn as a switch: the model chosen for each run decides today, as the tab says | G29 | U4.1 |
| Today, This month, Cost by day, Cost by task, Export usage | Settings > Usage | `GET /api/usage/{summary,export}` | Dated cost records. `/api/stats` gives all-time totals only, so All time is the one period shown | G22 | U4.2 |
| Cost of each sync run and of Ask answers | Settings > Usage | per-run cost records | `/api/compare/scoreboard` gives the Compare models runs per model; nothing else records a run | G22 | U4.2 |
| Graphics card now, Pause background work | Settings > Usage | `GET /api/ai/hardware`, `POST /api/jobs/pause` | `nvidia-smi` and `ollama ps` readings; job control | G24, G25 | U4.2 |
| Most expensive first; Cost and Time per reel | Settings > Usage, Each reel; one reel page | a `cost_usd` and an elapsed time on each record | Tokens per reel are served, so the list sorts by tokens ("Most tokens first"); time and cost show only when a stored version of the same backend has them | G23 | U4.2 |
| What happened (each step's time and cost), Correct text, text versions | One reel page | `GET /api/usage/items/{id}`, `POST /api/reels/{id}/text-versions` | Per-step timings | G23 | U4.2 |
| Run again: Start from a later step | Run again dialog | a `from_step` on `POST /api/reels/{id}/compare` | The server runs a reel from the start; the dialog offers only that | G23 | U4.2 |
| Export everything with notes and own tags | Privacy > Your data, Export dialog | notes and `hand_tags` in `/api/export.{csv,md,xlsx}` | The export has title, author, category, AI tags, summary (CSV adds the transcript); the dialog says what is missing | none in G1 to G31 | U4.2 |
| Delete library | Delete everything? dialog | `POST /api/library/delete` | The button works only with DELETE typed, then says Coming soon; nothing is deleted | G31 | U4.2 |
