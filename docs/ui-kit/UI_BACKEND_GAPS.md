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
