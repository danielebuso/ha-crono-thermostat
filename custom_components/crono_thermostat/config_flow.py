"""One entry per source climate. Creating a zone never enables writes."""

import probatio as vol
from homeassistant.config_entries import ConfigFlow, OptionsFlowWithReload
from homeassistant.core import callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import selector

from .climate_source import compatible, limits
from .const import DEFAULT_LEVELS, DOMAIN
from .scheduler import DEFAULT_WEEK, initial_levels, valid_temperature


class CronoFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return ZoneOptions()

    async def async_step_user(self, user_input=None):
        errors = {}
        if user_input is not None:
            source = user_input["entity_id"]
            state = self.hass.states.get(source)
            registered = er.async_get(self.hass).async_get(source)
            if not compatible(self.hass, state) or not registered:
                errors["base"] = "unsupported"
            else:
                await self.async_set_unique_id(registered.id)
                self._abort_if_unique_id_configured()
                title = user_input.get("name", "").strip() or state.name
                return self.async_create_entry(
                    title=title,
                    data={
                        "entity_id": source,
                        "week": DEFAULT_WEEK,
                        "levels": initial_levels(DEFAULT_LEVELS, limits(state)),
                    },
                    options={"control": False},
                )
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema(
                {
                    vol.Required("entity_id"): selector.EntitySelector(
                        selector.EntitySelectorConfig(domain="climate")
                    ),
                    vol.Optional("name"): selector.TextSelector(),
                }
            ),
            errors=errors,
        )


class ZoneOptions(OptionsFlowWithReload):
    async def async_step_init(self, user_input=None):
        entry = self.config_entry
        registered = er.async_get(self.hass).async_get(entry.unique_id)
        state = self.hass.states.get(registered.entity_id) if registered else None
        available = compatible(self.hass, state)
        saved = entry.data["levels"]
        errors = {}
        if user_input is not None:
            control = user_input["control"]
            away = user_input.get("away", saved["away"])
            changed = away != saved["away"]
            if (control or changed) and not available:
                errors["base"] = "unsupported"
            elif (control or changed) and not valid_temperature(away, limits(state)):
                errors["away"] = "invalid_away"
            elif control and not all(
                valid_temperature(saved[key], limits(state))
                for key in ("t1", "t2", "t3")
            ):
                errors["base"] = "limits"
            else:
                data = {**entry.data, "levels": {**saved, "away": away}}
                if not control:
                    data["override"] = None
                self.hass.config_entries.async_update_entry(entry, data=data)
                # Only changes to control trigger OptionsFlowWithReload.
                zone = getattr(entry, "runtime_data", None)
                if changed and control == entry.options["control"] and zone is not None:
                    await zone.refresh_zone()
                return self.async_create_entry(title="", data={"control": control})
        fields = {
            vol.Required(
                "control", default=entry.options["control"]
            ): selector.BooleanSelector(),
        }
        if available:
            device_limits = limits(state)
            low, high, step = device_limits
            # A change in thermostat limits must not prevent disabling control.
            bounds = (
                {"min": low, "max": high, "step": step}
                if valid_temperature(saved["away"], device_limits)
                else {"step": "any"}
            )
            fields[vol.Optional("away", default=saved["away"])] = (
                selector.NumberSelector(
                    selector.NumberSelectorConfig(
                        **bounds,
                        unit_of_measurement="°C",
                        mode=selector.NumberSelectorMode.BOX,
                    )
                )
            )
        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema(fields),
            errors=errors,
            description_placeholders={"zone": entry.title},
        )
