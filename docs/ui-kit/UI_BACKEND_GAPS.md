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
