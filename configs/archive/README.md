# Archived config modes

These three configs are no longer active. They were archived on 2026-12-28 by the
owner's decision: `claude-haiku-5-5` is the one Claude model, and only two configs
stay active at the repo root.

| Active config | For |
|---|---|
| `config.yaml` | Claude vision (`claude-haiku-5-5`), the default |
| `config-local.yaml` | local GPU vision (`reels-vision`), strict, zero egress |

## What each archived mode was

| File | Vision | Transcript | Was for |
|---|---|---|---|
| `config-claude.yaml` | Claude (`auto`), 4 frames at 512 px | off | fastest cloud pass, no CPU work |
| `config-deep.yaml` | `auto` (API if a key is set, else the CLI) | on | a CPU box with no GPU |
| `config-fast.yaml` | off | off | a caption-only first pass in the lean env |

`sync --claude-only` still works on `config.yaml`: it turns off transcript and OCR
for one run, which is what `config-claude.yaml` did.

## Use one again

Copy it back to the repo root and pass it with `-c`. Paths in the file are relative
to the repo root, so it does not work from this folder.

```bash
cp configs/archive/config-fast.yaml .
PYTHONUTF8=1 .venv-win/Scripts/python.exe -m reels_scrap.cli sync -c config-fast.yaml
```

Nothing was deleted. `git log --follow configs/archive/<file>` shows each file's history.
