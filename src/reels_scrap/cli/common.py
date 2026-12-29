"""Console, and the two helpers more than one command group needs.

Imported first by `cli/__init__`, so the stdout reconfigure below happens before
anything prints.
"""

from __future__ import annotations

import sys
from pathlib import Path

from rich.console import Console

from ..corpus import load_reels  # noqa: F401  (re-exported: commands import it from here)

# Windows console/redirect defaults to cp1252 and dies on the ✓/✗ marks (and on any
# emoji in a caption). Do this before Console() is built so rich picks it up — it is
# what `PYTHONUTF8=1` was papering over.
for _stream in (sys.stdout, sys.stderr):
    if hasattr(_stream, "reconfigure"):
        _stream.reconfigure(encoding="utf-8", errors="replace")

console = Console()


def open_in_browser(path: Path) -> None:
    import webbrowser

    webbrowser.open(path.resolve().as_uri())
