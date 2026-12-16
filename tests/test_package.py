"""Publishing requires the exact tag and a valid manifest version."""

import unittest
from unittest.mock import patch

from dev import package


class ReleaseTest(unittest.TestCase):
    def test_exact_tag(self):
        for version in ["1.0.0", "0.1.4b3", "1.0.0rc1"]:
            with (
                self.subTest(version=version),
                patch.object(package, "version", return_value=version),
            ):
                package.check_tag(version)
                for bad in ["v" + version, "latest", "1.0.1", ""]:
                    with self.assertRaises(ValueError):
                        package.check_tag(bad)

    def test_manifest(self):
        package.check_tag(package.version())
        with patch.object(
            package.json, "loads", return_value={"version": "../invalid"}
        ):
            with self.assertRaises(ValueError):
                package.version()
