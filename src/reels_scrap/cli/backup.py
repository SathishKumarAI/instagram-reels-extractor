"""`backup`: snapshot data/ and output/, list snapshots, verify one, prune old ones.

The work is in `reels_scrap/backup.py`; this file only parses options and prints.
"""

from __future__ import annotations

from pathlib import Path

import typer

from ..config import Config
from .common import console


def register(app: typer.Typer) -> None:
    @app.command()
    def backup(
        config: str = typer.Option("config.yaml", "--config", "-c"),
        list_: bool = typer.Option(False, "--list", help="list snapshots, take none"),
        verify: bool = typer.Option(False, "--verify", help="check the newest snapshot"),
    ):
        """Snapshot data/ and output/ to backup.dir, then apply retention. No credential is copied."""
        from .. import backup as bk

        cfg = Config.load(config)
        root = Path(cfg.backup.dir).expanduser()
        if list_:
            for s in bk.snapshots(root):
                console.print(f"  {s.name}")
            console.print(f"[cyan]{len(bk.snapshots(root))} snapshot(s)[/] in {root}")
            return
        if verify:
            snaps = bk.snapshots(root)
            if not snaps:
                console.print(f"[red]no snapshot in {root}[/]")
                raise typer.Exit(1)
            bad = bk.verify(snaps[-1])
            for b in bad[:20]:
                console.print(f"  [red]{b}[/]")
            console.print(f"{'[red]' if bad else '[green]'}{snaps[-1].name}: "
                          f"{len(bad)} problem(s)[/]")
            raise typer.Exit(1 if bad else 0)
        s = bk.snapshot({"data": cfg.data_dir, "output": cfg.output_dir}, root)
        console.print(
            f"[green]✓ snapshot[/] {s['path']}: {s['files']} files, {s['copied']} copied "
            f"({s['bytes_copied'] / 1e9:.2f} GB), {s['linked']} linked, "
            f"{s['skipped_secret']} credential-like skipped, {s['seconds']}s")
        gone = bk.prune(root, cfg.backup.keep_daily, cfg.backup.keep_weekly)
        if gone:
            console.print(f"[dim]retention removed {len(gone)}: {', '.join(gone)}[/]")
