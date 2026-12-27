# Prompts: one per work package

Each file is the brief one build agent gets for one package in
[../PLAN-2027-02.md](../PLAN-2027-02.md). The shape follows the `ste-karpathy` skill:
role, context in tags, ordered tasks with a check, rules, output format.

| Package | Prompt | Status |
|---|---|---|
| U1 | [U1-contrast-type-floor.md](U1-contrast-type-floor.md) | merged (wave 1) |
| B1 | [B1-races-and-atomic-state.md](B1-races-and-atomic-state.md) | merged (wave 1) |
| B2 | [B2-request-caching.md](B2-request-caching.md) | merged (wave 1) |
| M1 | [M1-text-backend-and-grounding.md](M1-text-backend-and-grounding.md) | merged (wave 1) |
| U2 | [U2-responsive-shell.md](U2-responsive-shell.md) | merged #40 |
| B3 | [B3-fresh-knowledge-fail-fast-timings.md](B3-fresh-knowledge-fail-fast-timings.md) | merged #36 |
| B4 | [B4-september-leftovers.md](B4-september-leftovers.md) | merged #37 |
| U3 | [U3-names-and-dialogs.md](U3-names-and-dialogs.md) | merged #43 |
| B5 | [B5-split-sources.md](B5-split-sources.md) | merged #42 |
| U4 | [U4-shared-primitives.md](U4-shared-primitives.md) | merged #44 |
| M3 | [M3-index-gaps.md](M3-index-gaps.md) | merged #45 (rejected, measured) |
| U8 | [U8-dialogs-replace-prompt.md](U8-dialogs-replace-prompt.md) | merged #47 |

U5, U6, U7 and U9 are superseded by the UI kit's U0 to U5: see [../ui-kit/README.md](../ui-kit/README.md).

The prompt for a later package is written when the package before it merges, so it
starts from the code as it then is.

## Rules for every agent (each prompt refers here)

| Rule | Why |
|---|---|
| Work in your own git worktree. Start with `git fetch` and `git switch -c <branch> origin/main` | Two agents in one checkout overwrite each other |
| Run Python with the main repo's venv and `PYTHONPATH="$PWD/src" PYTHONUTF8=1` | The venv has the package installed from the main repo; without `PYTHONPATH` you test the wrong code |
| Check once: `python -c "import reels_scrap;print(reels_scrap.__file__)"` prints a path in your worktree | Same reason |
| Run tests with `pytest tests -p no:warnings -o addopts=""` | The default `-q` config hides the summary line |
| For web work, link `web/node_modules` with `cmd //c mklink /J web\\node_modules <main repo>\\web\\node_modules`. Never commit it. Before you remove the worktree, delete the junction with `cmd //c rmdir web\\node_modules` | Removing a worktree can follow the junction and delete the real folder |
| `npx tsc -b` rewrites `web/vite.config.d.ts` and `web/vite.config.js`. Restore them with `git checkout --`, except when you change `vite.config.ts`: then commit the new `vite.config.js` with it | They are tracked. Vite loads `vite.config.js` before `.ts`, so a stale `.js` is the config that runs (until U5 it proxied `/api` to 8000 even in sample mode) |
| Do not stop, start or restart anything on ports 8000 or 5173. Start your own server on another port with `--strictPort`, and stop it by its PID when done | The owner's servers run there |
| Do not run `sync`, make an Instagram request, start a model or GPU job, or call a paid API | Costs money, GPU time or rate limit; see `CLAUDE.md` |
| Do not write to the main repo's `data/` or `output/`. Reading them is allowed | The real library |
| Only one agent uses the browser at a time. The prompt says if you are that agent | Two agents in one Chrome tab group interfere |
| No em or en dash in any new text. Keep each file's line endings | Owner rule; CRLF churn |
| Commit with a conventional message whose body says why and what was measured, ending `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Do not push | The parent session reviews, pushes and opens the PR |
