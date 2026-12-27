# J6: backup with retention

**Status:** in review, PR #25. **Plane:** COD-729. **Branch:** `feat/backup`.

## Problem (measured 2026-12-27)

| Fact | Where |
|---|---|
| No backup code exists; only `run.log` rotates | `observability.py:27` |
| `data/` is 6.7 GB, `output/` is 172 MB | `du -sh` |
| Reel files are written once and rarely change; records change on re-extraction | `data/<id>.json` |
| `~/vault` does not exist on this Windows box, and the box has one disk (`C:`, 1.9 TB, 614 GB free) | `ls`, `df -h` |

## Behaviour

```bash
reels-scrap backup -c config-local.yaml            # take a snapshot now
reels-scrap backup -c config-local.yaml --list     # snapshots, size, file count
reels-scrap backup -c config-local.yaml --verify   # newest snapshot vs its manifest
```

1. A snapshot is a folder `<backup.dir>/YYYY-MM-DD_HHMMSS/` holding `data/` and `output/`.
2. A file whose size and mtime match the previous snapshot is a **hard link** to it,
   not a copy. Only changed files cost disk.
3. Each snapshot writes `manifest.json`: path, size, mtime, sha256 of every file that was copied (not linked).
4. Retention keeps the newest 7 daily and 4 weekly snapshots and deletes the rest,
   **only after** a new snapshot is complete.
5. The nightly scheduled task runs `backup` after `sync`.

## Design

| Decision | Choice | Why |
|---|---|---|
| Copy method | stdlib `os.link` for unchanged, `shutil.copy2` for changed | rsync `--link-dest` behaviour with no new dependency; works on NTFS |
| Cross-volume target | `os.link` fails across volumes, so fall back to a copy and say so once | An external drive is the better target; it must still work |
| Change detection | size and mtime | Hashing 6.7 GB every night is slow; sha256 only for what is copied |
| Incomplete snapshot | Written to `<name>.partial/`, renamed when done | A crash never leaves a snapshot that looks complete |
| Secrets | Copy only `data/` and `output/`; refuse a file named `cookies*.txt` or `*session*` | `PRIVACY.md`: a backup of a secret is still a secret |
| Config | `backup.dir` (default `~/vault/reels-backup`), `backup.keep_daily: 7`, `backup.keep_weekly: 4` | Owner picks the drive; the default must work on a fresh box |

## Files

| Change | File |
|---|---|
| Snapshot, retention, verify | `src/reels_scrap/backup.py` (new) |
| `backup` command | `src/reels_scrap/cli/` (new group or `pipeline.py`) |
| `BackupCfg` | `src/reels_scrap/config.py` |
| Nightly task | `scripts/setup-windows.ps1` `-Schedule` |
| How to restore | `docs/SETUP.md` or a new `docs/BACKUP.md` |

## Verification

- A test snapshots a temp tree twice and finds the unchanged file linked (same inode
  or file id) and the changed one copied.
- A test runs retention over 20 fake snapshot names and keeps exactly the right ones.
- A test interrupts a snapshot and finds no complete-looking folder.
- Live: one real snapshot of this library; report its wall time and the disk it used;
  a second snapshot right after reports near-zero added disk.

## Out of scope

Off-site or cloud copies (they would be a new egress, see `PRIVACY.md`); encryption at rest.
