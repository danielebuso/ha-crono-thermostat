"""Build the Marketplace and manual-install ZIPs from the same files."""

import argparse
import json
import os
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
PACKAGE = ROOT / "custom_components" / "crono_thermostat"
DIST = ROOT / "dist"
MARKETPLACE = "crono_thermostat.zip"
DEVELOPMENT = "0.0.0"


def version():
    value = os.environ.get("CRONO_VERSION")
    if value is None:
        return DEVELOPMENT
    number = r"(?:0|[1-9][0-9]*)"
    pattern = rf"{number}\.{number}\.{number}(?:(?:b|rc)[1-9][0-9]*)?"
    if not re.fullmatch(pattern, value) or re.match(r"^0\.0\.0(?:$|b|rc)", value):
        raise ValueError(f"Unexpected release version {value!r}")
    return value


def build():
    release = version()
    manual = DIST / f"crono-thermostat-{release}.zip"
    DIST.mkdir(exist_ok=True)
    if not (PACKAGE / "frontend/crono-thermostat-card.js").is_file():
        raise FileNotFoundError("Run npm run build")
    manifest = json.loads((PACKAGE / "manifest.json").read_text())
    if manifest["version"] != DEVELOPMENT:
        raise ValueError("Keep the source manifest at 0.0.0")
    manifest["version"] = release

    with (
        ZipFile(manual, "w", compression=ZIP_DEFLATED) as archive,
        ZipFile(DIST / MARKETPLACE, "w", compression=ZIP_DEFLATED) as marketplace,
    ):
        for path in sorted(PACKAGE.rglob("*")):
            if not path.is_file() or path.suffix not in {
                ".js",
                ".json",
                ".py",
                ".yaml",
                ".png",
                ".txt",
            }:
                continue
            name = path.relative_to(PACKAGE).as_posix()
            content = (
                (json.dumps(manifest, indent=2) + "\n").encode()
                if name == "manifest.json"
                else path.read_bytes()
            )
            archive.writestr(path.relative_to(ROOT).as_posix(), content)
            marketplace.writestr(name, content)
    return manual


def verify():
    release = version()
    with (
        ZipFile(DIST / f"crono-thermostat-{release}.zip") as manual,
        ZipFile(DIST / MARKETPLACE) as marketplace,
    ):
        prefix = PACKAGE.relative_to(ROOT).as_posix() + "/"
        if json.loads(marketplace.read("manifest.json"))["version"] != release:
            raise ValueError("Packaged version does not match the release")
        if manual.namelist() != [prefix + name for name in marketplace.namelist()]:
            raise ValueError("Unexpected ZIP layout")
        for name in marketplace.namelist():
            if marketplace.read(name) != manual.read(prefix + name):
                raise ValueError(f"Content differs between ZIPs for {name}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--verify", action="store_true")
    args = parser.parse_args()
    if args.verify:
        verify()
    else:
        print(build())
