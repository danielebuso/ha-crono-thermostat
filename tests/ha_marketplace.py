"""Exercise Home Assistant's update entity and installer offline in the HA image."""

import asyncio
import json
import sys
from base64 import b64encode
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch
from zipfile import ZipFile

from homeassistant import loader
from homeassistant.components.lovelace import LOVELACE_DATA
from homeassistant.components.marketplace.base import MarketplaceManager
from homeassistant.components.marketplace.const import (
    CONF_WARNING_ACCEPTED,
    WARNING_VERSION,
)
from homeassistant.components.marketplace.repositories.base import RepositoryManifest
from homeassistant.components.marketplace.repositories.integration import (
    IntegrationRepository,
)
from homeassistant.components.marketplace.update import RepositoryUpdateEntity
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

DOMAIN = "crono_thermostat"
REPOSITORY = "example/ha-crono-thermostat"
MANIFEST = f"custom_components/{DOMAIN}/manifest.json"
FIXTURES = Path("/fixtures")


async def check(config, version):
    with ZipFile(FIXTURES / "previous.zip") as previous:
        previous.extractall(config)
    manifest = config / MANIFEST
    previous_version = json.loads(manifest.read_bytes())["version"]
    hass = HomeAssistant(str(config))
    loader.async_setup(hass)
    hass.data[LOVELACE_DATA] = SimpleNamespace(resource_mode="storage")
    acceptance = {"version": WARNING_VERSION, "accepted_at": "2026-01-01T00:00:00Z"}
    entry = SimpleNamespace(
        options={}, data={CONF_WARNING_ACCEPTED: {"test": acceptance}}
    )
    with patch("homeassistant.components.marketplace.base.async_get_clientsession"):
        manager = MarketplaceManager(hass, entry)
    repo = IntegrationRepository(manager, REPOSITORY)
    repo.data.id = "1"
    repo.data.domain = DOMAIN
    repo.data.installed = True
    repo.data.installed_version = previous_version
    repo.data.last_version = version
    repo.data.releases = True
    repo.repository_manifest = RepositoryManifest.from_dict(
        json.loads((config / "hacs.json").read_bytes())
    )
    manager.enable_category(repo.data.category)
    manager.repositories.register(repo)
    assert not repo.repository_manifest.zip_release

    # Only GitHub is simulated. The source manifest still has the development version.
    files = {
        "hacs.json": (FIXTURES / "hacs.json").read_bytes(),
        MANIFEST: (FIXTURES / "manifest.json").read_bytes(),
    }
    assert json.loads(files[MANIFEST])["version"] == "0.0.0"
    repo.tree = [SimpleNamespace(path=path, type="blob") for path in files]
    repo.tree.append(SimpleNamespace(path=f"custom_components/{DOMAIN}", type="tree"))
    repo.common_update_data = AsyncMock()

    async def contents(*, path, params, **kwargs):
        assert params["ref"] == version
        return SimpleNamespace(
            data=SimpleNamespace(content=b64encode(files[path]).decode())
        )

    archive = FIXTURES / "crono_thermostat.zip"
    asset = f"{REPOSITORY}/releases/download/{version}/{archive.name}"
    downloads = []
    payload = b"bad zip"

    async def download(remote, **kwargs):
        if "readme" in remote.path.lower():
            return None
        downloads.append(remote.path)
        if remote.path == f"{REPOSITORY}/{version}/hacs.json":
            return files["hacs.json"]
        assert remote.path == asset, remote.path
        return payload

    manager.async_github_api_method = contents
    manager.async_download_file = download
    update = RepositoryUpdateEntity(manager, repo)
    assert (
        update.installed_version == previous_version
        and update.latest_version == version
    )
    assert repo.pending_update and update.state == "on"
    # A broken release asset must leave the previous installation in place.
    try:
        await update.async_install(version=None, backup=False)
    except HomeAssistantError:
        assert update.installed_version == previous_version and repo.pending_update
        assert json.loads(manifest.read_bytes())["version"] == previous_version
    else:
        raise AssertionError("Corrupt ZIP was installed")
    assert downloads.count(asset) == 1
    downloads.clear()
    payload = archive.read_bytes()
    await update.async_install(version=None, backup=False)
    assert downloads.count(asset) == 1
    assert update.installed_version == version and not repo.pending_update
    assert update.state == "off"
    assert json.loads(manifest.read_bytes())["version"] == version
    with ZipFile(archive) as bundle:
        for name in bundle.namelist():
            assert (manifest.parent / name).read_bytes() == bundle.read(name)
    print(f"Marketplace upgrade {previous_version} -> {version} OK")
    await hass.async_stop(force=True)


if __name__ == "__main__":
    with TemporaryDirectory() as tmp:
        asyncio.run(check(Path(tmp), sys.argv[1]))
