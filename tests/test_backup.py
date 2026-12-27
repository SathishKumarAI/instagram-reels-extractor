"""J6: snapshots hard-link what did not change, never copy a credential, never look
complete when interrupted, and retention keeps exactly the right ones."""

from __future__ import annotations

import os
from datetime import datetime, timedelta

import pytest

from reels_scrap import backup as bk


def _tree(tmp_path):
    src = tmp_path / "data"
    src.mkdir()
    (src / "AAA.json").write_text('{"id": "AAA"}', encoding="utf-8")
    (src / "AAA.mp4").write_bytes(b"\0" * 4096)
    (src / "cookies.txt").write_text("secret", encoding="utf-8")
    return src


def test_second_snapshot_links_unchanged_and_copies_changed(tmp_path):
    src, root = _tree(tmp_path), tmp_path / "vault"
    a = bk.snapshot({"data": src}, root, now=datetime(2027, 1, 1, 3))
    (src / "AAA.json").write_text('{"id": "AAA", "summary": "new"}', encoding="utf-8")
    b = bk.snapshot({"data": src}, root, now=datetime(2027, 1, 2, 3))
    assert (a["copied"], a["linked"]) == (2, 0)
    assert (b["copied"], b["linked"]) == (1, 1)
    old, new = root / "2027-01-01_030000" / "data", root / "2027-01-02_030000" / "data"
    assert os.path.samefile(old / "AAA.mp4", new / "AAA.mp4")
    assert not os.path.samefile(old / "AAA.json", new / "AAA.json")
    assert bk.verify(root / "2027-01-02_030000") == []


def test_linked_file_keeps_its_hash_after_the_first_snapshot_is_pruned(tmp_path):
    src, root = _tree(tmp_path), tmp_path / "vault"
    bk.snapshot({"data": src}, root, now=datetime(2027, 1, 1))
    bk.snapshot({"data": src}, root, now=datetime(2027, 1, 2))
    bk.prune(root, keep_daily=1, keep_weekly=0)
    [snap] = bk.snapshots(root)
    (snap / "data" / "AAA.mp4").write_bytes(bytes([1]) * 4096)  # same size, new content
    assert bk.verify(snap) == ["hash mismatch: data/AAA.mp4"]


def test_credentials_are_never_copied(tmp_path):
    src, root = _tree(tmp_path), tmp_path / "vault"
    s = bk.snapshot({"data": src}, root, now=datetime(2027, 1, 1))
    assert s["skipped_secret"] == 1
    assert not list(root.rglob("cookies.txt"))


def test_interrupted_snapshot_never_looks_complete(tmp_path, monkeypatch):
    src, root = _tree(tmp_path), tmp_path / "vault"

    def boom(*a, **k):
        raise OSError("disk full")

    monkeypatch.setattr(bk.shutil, "copy2", boom)
    with pytest.raises(OSError):
        bk.snapshot({"data": src}, root, now=datetime(2027, 1, 1))
    assert bk.snapshots(root) == []
    monkeypatch.undo()
    bk.snapshot({"data": src}, root, now=datetime(2027, 1, 2))
    assert [p.name for p in root.iterdir()] == ["2027-01-02_000000"]  # stale .partial gone


def test_verify_catches_a_damaged_file(tmp_path):
    src, root = _tree(tmp_path), tmp_path / "vault"
    bk.snapshot({"data": src}, root, now=datetime(2027, 1, 1))
    snap = bk.snapshots(root)[-1]
    (snap / "data" / "AAA.json").write_text('{"id": "XXX"}', encoding="utf-8")
    assert bk.verify(snap) == ["hash mismatch: data/AAA.json"]


def test_retention_keeps_7_daily_and_4_weekly_and_the_newest():
    start = datetime(2027, 1, 1, 3)
    names = [(start + timedelta(days=d)).strftime(bk.NAME_FMT) for d in range(40)]
    names.append((start + timedelta(days=39, hours=5)).strftime(bk.NAME_FMT))  # 2 on the last day
    keep = bk.keep_set(names, keep_daily=7, keep_weekly=4)
    newest = max(names)
    assert newest in keep
    last7 = {(start + timedelta(days=d)).date() for d in range(33, 40)}
    assert {datetime.strptime(n, bk.NAME_FMT).date() for n in keep} >= last7
    # 7 days span 2 ISO weeks, so weekly adds 2 more: 7 + 2 = 9 kept of 41
    assert len(keep) == 9
    assert (start + timedelta(days=39)).strftime(bk.NAME_FMT) not in keep  # older one that day


def test_prune_only_touches_timestamp_folders(tmp_path):
    root = tmp_path / "vault"
    for n in ("2027-01-01_000000", "2027-01-02_000000", "notes"):
        (root / n).mkdir(parents=True)
    gone = bk.prune(root, keep_daily=1, keep_weekly=0)
    assert gone == ["2027-01-01_000000"]
    assert sorted(p.name for p in root.iterdir()) == ["2027-01-02_000000", "notes"]
