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
        errors = {}
        if user_input is not None:
            registered = er.async_get(self.hass).async_get(entry.unique_id)
            state = self.hass.states.get(registered.entity_id) if registered else None
            if user_input["control"] and not compatible(self.hass, state):
                errors["base"] = "unsupported"
            elif user_input["control"] and not all(
                valid_temperature(value, limits(state))
                for value in entry.data["levels"].values()
            ):
                errors["base"] = "limits"
            else:
                if not user_input["control"] and entry.data.get("override"):
                    self.hass.config_entries.async_update_entry(
                        entry, data={**entry.data, "override": None}
                    )
                return self.async_create_entry(title="", data=user_input)
        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        "control", default=entry.options["control"]
                    ): selector.BooleanSelector(),
                }
            ),
            errors=errors,
            description_placeholders={"zone": entry.title},
        )
