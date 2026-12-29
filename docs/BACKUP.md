# Backup and restore

`backup` snapshots `data/` and `output/` into `backup.dir`, one folder per run. Unchanged
files are hard links to the previous snapshot, so a nightly run costs only what changed.
Retention keeps the newest 7 daily and 4 weekly snapshots.

```bash
PYTHONUTF8=1 .venv-win/Scripts/python.exe -m reels_scrap.cli backup -c config-local.yaml            # snapshot now
PYTHONUTF8=1 .venv-win/Scripts/python.exe -m reels_scrap.cli backup -c config-local.yaml --list     # what exists
PYTHONUTF8=1 .venv-win/Scripts/python.exe -m reels_scrap.cli backup -c config-local.yaml --verify   # newest vs its manifest
```

`scripts/setup-windows.ps1 -Schedule` runs it nightly at 05:00, two hours after the sync.

## Measured on this library (2026-12-27, Windows, NVMe)

| Run | Files | Copied | Linked | Time |
|---|---|---|---|---|
| First snapshot | 21,369 | 21,369 (7.23 GB) | 0 | 98.8 s |
| Next snapshot, nothing changed | 21,369 | 0 | 21,369 | 6.3 s |
| `--verify` (sha256 of every file) | 21,369 | | | 14 s, 0 problems |

Disk: the first snapshot used 8 GB of free space (614 GB to 606 GB); the second used none
that `df` could see.

## Config

| Key | Default | Meaning |
|---|---|---|
| `backup.dir` | `~/vault/reels-backup` | Where snapshots go. `~` expands |
| `backup.keep_daily` | 7 | Newest snapshot of each of the last 7 days that have one |
| `backup.keep_weekly` | 4 | Newest snapshot of each of the last 4 ISO weeks |

The newest snapshot is always kept. Two runs on one day keep only the later one.

## Rules, and why

| Rule | Why |
|---|---|
| **The default target is the same disk as the repo.** It survives a bad sync, a deleted folder, a re-extraction gone wrong; it does **not** survive a dead disk. Set `backup.dir` to another drive for that | This box has one disk, `C:` (2026-12-27) |
| On another volume, hard links fail; `backup` copies every file and logs that once | NTFS links cannot cross volumes |
| Never edit a file **inside** a snapshot | It is a hard link; the same bytes are in every snapshot that links it |
| `cookies*.txt`, `cookies*.bak`, `session-*`, `*.session`, `.env*` are never copied | `PRIVACY.md`: a backup of a secret is still a secret |
| A run writes `<name>.partial` and renames it when done; a stale `.partial` is removed by the next run | An interrupted run must never look like a good snapshot |
| Retention deletes only folders named `YYYY-MM-DD_HHMMSS` inside `backup.dir` | A mistyped `backup.dir` must not delete your files |
| A linked file inherits its sha256 from the previous manifest, or is hashed if that is missing | Without it, verify could only check sizes once the first snapshot was pruned (found 2026-12-27) |

## Restore

Stop the API and any sync first. Then copy, do not move, so the snapshot stays intact:

```powershell
$snap = "$HOME\vault\reels-backup\2026-12-27_002338"   # from `backup --list`
robocopy "$snap\data"   data   /E
robocopy "$snap\output" output /E
```

Then run `backup --verify` on that snapshot if you have any doubt about it, and
`reels-scrap index` to rebuild the search index.

## See also

- [PRIVACY.md](PRIVACY.md): what must never be copied
- [SETUP.md](SETUP.md): the scheduled tasks
