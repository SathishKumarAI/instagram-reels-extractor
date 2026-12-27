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
