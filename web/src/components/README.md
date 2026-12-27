# components

Parts shared by several pages. The folders have their own tables: `ui/` (the kit's base
parts), `shell/` (menu, header, routes map), `reel/` (the reel window), `library/` (filter bar,
palette, search hits).

| Change | File |
|---|---|
| Reels a sync could not ingest: the list, Retry, Dismiss | `DeadLetterList.tsx` |
| The owner's own tags on a reel (dashed, apart from AI tags) | `HandTags.tsx` |
| Which model made a record; the model picker | `ModelBadge.tsx`, `ModelSelect.tsx` |
| Thin, ok or rich, with the reason | `QualityBadge.tsx` |
| Tag and collection chips in the collection's colour | `TagChip.tsx` |
| Re-run on the other model, Use this version | `VariantActions.tsx` |
| The version chip and its What's new dialog | `WhatsNew.tsx` |
