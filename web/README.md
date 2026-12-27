# web

The research UI: Vite, React 18, Tailwind. The code is in `src/` (its folders have their own
change to file tables, start at `src/views/README.md`).

| Change | File |
|---|---|
| Dev server port, the `/api` proxy, sample mode, chunk split, test setup | `vite.config.ts`, then commit the `vite.config.js` that `npx tsc -b` writes |
| Colour tokens to Tailwind names, fonts, sizes | `tailwind.config.js` (tokens are in `src/index.css`) |
| Packages | `package.json` (ask the owner first) |
| Type, contrast, unnamed controls, sideways scroll on a page | `scripts/measure-ui.js` |
| The self-hosted Figtree font | `public/fonts/` |

Rules:

| Rule | Why |
|---|---|
| Vite loads `vite.config.js` before `vite.config.ts` | Until U5 the tracked `.js` was stale, so sample mode still proxied `/api` to 8000 |
| UI checks and pictures run with `VITE_SAMPLE=1` | Invented reels only; the library is private (`docs/PRIVACY.md`) |
| The entry chunk stays under 300 kB (`src/__tests__/sample.test.ts`) | Every page loads on first visit (`src/App.tsx`); it was 586 kB before U5 |
