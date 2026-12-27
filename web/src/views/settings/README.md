# views/settings

The Settings area of the UI kit, one tab per address (`/settings/<tab>`), loaded on first
visit. `/settings` itself is `../SettingsPage.tsx`: the same tab row and the Classic pages.

| Change | File |
|---|---|
| Add, rename or reorder a tab | `tabs.ts`, then its view in `SettingsArea.tsx` TABS |
| A section card, a setting row, the "Coming soon" mark and button | `parts.tsx` |
| Import: paste a link, Instagram export, saved lists, Sync details | `ImportTab.tsx` (the parts are `../SourcesPage.tsx` and `../SyncPage.tsx`) |
| AI: model list, the local AI check, Compare models | `AiTab.tsx` (Compare models is `../ComparePage.tsx`) |
| Rules, Storage, Privacy | `RulesTab.tsx`, `StorageTab.tsx`, `PrivacyTab.tsx` |
| Themes, Card details, Reader text size | `AppearanceTab.tsx` (keys in `../../lib/theme.ts`, `../../lib/device.ts`) |
| Usage: totals, per model, per category, Compare runs, each reel | `UsageTab.tsx` |
| One reel's page `/settings/usage/<id>`: tokens, texts, Run again, Compare versions | `ReelUsage.tsx` |
| Run again, Compare versions, Export, Delete everything dialogs | `dialogs.tsx` (frame: `../../components/ui/text-dialog.tsx` Shell) |

Rules:

- Import and AI reuse the classic pages' own parts, so a fix in one place fixes both.
  The classic `/sources`, `/sync` and `/compare` stay at their addresses (owner, 2026-12-28).
- A privacy setting the server does not enforce shows `Soon`, never a switch, on or off.
  Each "Coming soon" reason has a row in `docs/ui-kit/UI_BACKEND_GAPS.md`.
- Never call `/api/health?deep=true` from here: it makes an Instagram request.
