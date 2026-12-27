# M8, M10, M11, M12: library leftovers from Epic M

**Status:** planned. **Plane:** COD-731 to COD-734. **Branch:** `feat/library-leftovers`.
Epic M was parked by the owner on 2026-08-04; M1 to M7 shipped by 2026-08-20
(`BACKLOG-120.md`). These four were picked on 2026-12-27. M12 lands after J6 because it rewrites records.

## M8 manual tags

| Fact | Where |
|---|---|
| `Reel.tags` is model-generated; re-extraction overwrites it | `models.py:67` |
| `annotations.json` holds `{starred, read, archived, note}` per reel; `annotate` merges only those | `userstate.py:15,30-41` |

**Behaviour.** Add and remove your own tags on a reel in the drawer and the reader.
They render with a distinct outline style, never the model-tag accent. The Reels grid
filters on them, and the filter is kept in saved views.

**Design.** `annotations[id].tags: list[str]`, each trimmed, lowercased, at most 40
characters, at most 20 per reel. Stored in `annotations.json`, so re-extraction never touches them.

## M10 cost per model

| Fact | Where |
|---|---|
| `tokens` carries `{input, cache_read, output, cost_usd, backend, model}` | `models.py:70-71` |
| `/api/stats` sums totals and per genre; no per-model rollup | `api/routes/exports.py:49-89` |

**Behaviour.** The Overview page shows one row per model under the Vision tokens tile:
model, reels, tokens, cost. Local models show $0.

**Design.** `Stats.by_model: list[{model, backend, reels, tokens_in, tokens_out, cost_usd}]`,
cost from real `cost_usd`, else the same estimate `/api/stats` uses today. Records with no
`tokens.model` group as `(no provenance)`, matching M3.

## M11 quality badge

| Fact | Where |
|---|---|
| A record has `summary`, `key_points`, `facts`, `structured` | `models.py:63-69` |

**Behaviour.** Cards and the reader show `thin`, `ok` or `rich`, with the counts on hover.

**Design.** Score from facts count, summary present, and how many `structured` keys are
filled. The thresholds are set from the measured distribution over the live records and
written into the spec in the PR, not guessed here.

## M12 re-run and promote

| Fact | Where |
|---|---|
| `POST /api/reels/{id}/compare` runs 1 or 2 backends and writes only to `reel.variants` | `api/routes/compare.py:71-86`, `compare.py:154-157` |
| Nothing promotes a variant to the primary record | `compare.py` |

**Behaviour.** The reader shows "Re-run on <other model>". When it finishes, the
variant diff shows both. "Use this version" promotes the variant: its fields become the
primary record and the old primary is kept as a variant, so nothing is lost.

**Design.** `POST /api/reels/{id}/promote {variant}` swaps fields listed in one
constant (summary, key_points, facts, structured, tags, genre, tokens). A local run
respects the GPU guard (`modelreg.gpu_blockers`).

## Verification (all four)

- One test per behaviour, named for the failure it catches.
- `tsc -b` exit 0; each feature seen in the running app with a screenshot.
- M12: promote then promote back gives the original record, field for field.
