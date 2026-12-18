"""Release metadata and both installation layouts."""

import json
import os
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from zipfile import ZipFile

from dev import package


class ReleaseTest(unittest.TestCase):
    def test_bad_release_versions(self):
        for bad in [
            "",
            "0.0.0",
            "0.0.0rc1",
            "v1.2.3",
            "1.2.3b01",
            "1.2.3rc0",
            "01.2.3",
            "1.2.3-rc.1",
            "latest",
            "../1.0.0",
            "1.0.0\n",
        ]:
            with self.subTest(bad=bad), patch.dict(os.environ, CRONO_VERSION=bad):
                with self.assertRaises(ValueError):
                    package.version()

    def test_archives(self):
        source = package.PACKAGE / "manifest.json"
        original = source.read_bytes()
        hacs = json.loads((package.ROOT / "hacs.json").read_text())
        self.assertIs(hacs["zip_release"], True)
        with TemporaryDirectory() as tmp, patch.object(package, "DIST", Path(tmp)):
            for release in [None, "1.2.3", "1.2.3b1", "1.2.3rc1"]:
                with self.subTest(release=release), patch.dict(os.environ):
                    if release is None:
                        os.environ.pop("CRONO_VERSION", None)
                    else:
                        os.environ["CRONO_VERSION"] = release
                    expected = release or "0.0.0"
                    manual = package.build()
                    package.verify()
                    self.assertEqual(manual.name, f"crono-thermostat-{expected}.zip")
                    with ZipFile(package.DIST / hacs["filename"]) as bundle:
                        manifest = json.loads(bundle.read("manifest.json"))
                        self.assertEqual(
                            manifest, {**json.loads(original), "version": expected}
                        )
                        self.assertIn(
                            "frontend/crono-thermostat-card.js", bundle.namelist()
                        )
                        self.assertIn("__init__.py", bundle.namelist())
                    self.assertEqual(source.read_bytes(), original)
            with (
                patch.dict(os.environ, CRONO_VERSION="1.2.3"),
                self.assertRaises(ValueError),
            ):
                package.verify()
