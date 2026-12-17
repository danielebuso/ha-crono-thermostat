"""Crono Thermostat."""

from pathlib import Path

import probatio as vol
from homeassistant.auth.permissions.const import POLICY_CONTROL
from homeassistant.components import frontend
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.exceptions import (
    ConfigEntryNotReady,
    ServiceValidationError,
    Unauthorized,
)
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er
from homeassistant.loader import async_get_integration

from .const import DOMAIN
from .coordinator import Zone

CARD = "crono-thermostat-card.js"
URL = f"/crono_thermostat/{CARD}"
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass, config):
    version = (await async_get_integration(hass, DOMAIN)).version
    hass.data[DOMAIN] = {"url": f"{URL}?v={version}", "zones": {}}
    await hass.http.async_register_static_paths(
        [StaticPathConfig(URL, str(Path(__file__).parent / "frontend" / CARD), False)]
    )

    async def command(call):
        values = dict(call.data)
        entity_id = values.pop("climate")
        zone = hass.data[DOMAIN]["zones"].get(entity_id)
        if zone is None:
            raise ServiceValidationError("Unknown Crono zone")
        if user_id := call.context.user_id:
            user = await hass.auth.async_get_user(user_id)
            if not user or not user.permissions.check_entity(entity_id, POLICY_CONTROL):
                raise Unauthorized()
        if call.service == "set_mode":
            await zone.set_mode(**values)
        else:
            await zone.set_program(**values)

    hass.services.async_register(
        DOMAIN,
        "set_mode",
        command,
        schema=vol.Schema(
            {
                vol.Required("climate"): cv.entity_id,
                vol.Required("mode"): vol.In(["program", "manual", "away", "off"]),
                vol.Optional("duration"): vol.In(
                    ["next", "1", "2", "4", "hold", "keep", "auto", "adjust"]
                ),
                vol.Optional("temperature"): vol.Coerce(float),
            }
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "set_program",
        command,
        schema=vol.Schema(
            {
                vol.Required("climate"): cv.entity_id,
                vol.Optional("week"): [dict],
                vol.Optional("levels"): dict,
            }
        ),
    )
    return True


async def async_setup_entry(hass, entry):
    source = er.async_get(hass).async_get(entry.unique_id)
    if not source:
        raise ConfigEntryNotReady("Waiting for the registered climate entity")
    zone = entry.runtime_data = Zone(hass, entry, source.entity_id)
    await zone.start()
    await hass.config_entries.async_forward_entry_setups(entry, [Platform.SENSOR])
    data = hass.data[DOMAIN]
    if not data["zones"]:
        frontend.add_extra_js_url(hass, data["url"])
    data["zones"][zone.source] = zone


async def async_unload_entry(hass, entry):
    await hass.config_entries.async_unload_platforms_or_raise(entry, [Platform.SENSOR])
    data = hass.data[DOMAIN]
    data["zones"].pop(entry.runtime_data.source)
    if not data["zones"]:
        frontend.remove_extra_js_url(hass, data["url"])
