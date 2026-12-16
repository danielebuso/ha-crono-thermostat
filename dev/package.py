"""Build a manual-install archive whose root is the HA configuration directory."""

import argparse
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
PACKAGE = ROOT / "custom_components" / "crono_thermostat"


def version():
    value = json.loads((PACKAGE / "manifest.json").read_text())["version"]
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+(?:b[0-9]+|rc[0-9]+)?", value):
        raise ValueError(f"Unexpected version {value}")
    return value


def check_tag(tag):
    if tag != version():
        raise ValueError(f"Tag {tag} must match manifest version {version()}")


def build():
    release = version()
    archive = ROOT / "dist" / f"crono-thermostat-{release}.zip"
    archive.parent.mkdir(exist_ok=True)
    if not (PACKAGE / "frontend/crono-thermostat-card.js").is_file():
        raise FileNotFoundError("Run npm run build")
    with ZipFile(archive, "w", compression=ZIP_DEFLATED) as output:
        for path in sorted(PACKAGE.rglob("*")):
            if path.is_file() and path.suffix in {
                ".js",
                ".json",
                ".py",
                ".yaml",
                ".png",
                ".txt",
            }:
                output.write(path, path.relative_to(ROOT))
    return archive


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check-tag")
    args = parser.parse_args()
    if args.check_tag is not None:
        check_tag(args.check_tag)
    else:
        print(build())
