#!/usr/bin/env python3
"""Put the browser version together in web/. Needs only Python.

The original game is packed into web/game.love, which is a zip. The original
main.lua and conf.lua go in legacy/, which is what the browser runs. The small
adapters in web_build/page/source take their place, so the same file also opens
in LOVE 11.
"""
import os
import shutil
import sys
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
OUT = ROOT / "web"
# Everything else in the repository is part of the original game.
NOT_GAME = {"README.md", "Makefile", "play_local.py", "web", "web_build"}


def publish(source, target):
    """Copy a file so that an interrupted build never leaves half of one."""
    target.parent.mkdir(parents=True, exist_ok=True)
    partial = target.with_name(target.name + ".partial")
    shutil.copyfile(source, partial)
    os.replace(partial, target)


def publish_folder(source, target):
    for path in sorted(source.rglob("*")):
        if path.is_file():
            publish(path, target / path.relative_to(source))


def main():
    files = {}
    for top in ROOT.iterdir():
        if top.name in NOT_GAME or top.name.startswith("."):
            continue
        for path in top.rglob("*") if top.is_dir() else [top]:
            if path.is_file():
                files[path.relative_to(ROOT).as_posix()] = path
    missing = [name for name in ("main.lua", "conf.lua", "map7.lua", "bucketfill.lua") if name not in files]
    if missing:
        sys.exit("Missing from this checkout: " + ", ".join(missing))
    files["legacy/main.lua"] = files.pop("main.lua")
    files["legacy/conf.lua"] = files.pop("conf.lua")
    for name in ("main.lua", "conf.lua", "browser-compat.lua"):
        files[name] = HERE / "page/source" / name

    publish_folder(HERE / "page", OUT)
    partial = OUT / "game.love.partial"
    with zipfile.ZipFile(partial, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, path in sorted(files.items()):
            # A fixed date makes the same input always give the same file.
            info = zipfile.ZipInfo(name, date_time=(2026, 11, 2, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            archive.writestr(info, path.read_bytes())
    os.replace(partial, OUT / "game.love")
    print("Built web/")


if __name__ == "__main__":
    main()
