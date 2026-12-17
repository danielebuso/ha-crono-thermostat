"""Own the timer and act on one climate entity, independently of dashboards."""

import asyncio
import logging

from homeassistant.const import EVENT_CORE_CONFIG_UPDATE
from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import (
    async_track_entity_registry_updated_event,
    async_track_point_in_utc_time,
    async_track_state_change_event,
)
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util

from .climate_source import compatible, limits
from .scheduler import (
    decision,
    manual_override,
    next_change,
    valid_temperature,
    valid_week,
)

_LOGGER = logging.getLogger(__name__)


class Zone(DataUpdateCoordinator):
    def __init__(self, hass, entry, source):
        super().__init__(hass, _LOGGER, config_entry=entry, name=entry.title)
        self.source = source
        self.entry = entry
        self._timer = None
        self._lock = asyncio.Lock()
        self._closed = False
        self._ready = False

    async def start(self):
        self.entry.async_on_unload(self.close)
        self.entry.async_on_unload(
            self.hass.bus.async_listen(EVENT_CORE_CONFIG_UPDATE, self.config_changed)
        )
        self.entry.async_on_unload(
            async_track_state_change_event(self.hass, self.source, self.source_changed)
        )
        self.entry.async_on_unload(
            async_track_entity_registry_updated_event(
                self.hass, self.source, self.renamed
            )
        )
        await self.refresh_zone(apply=False)
        self.entry.async_on_unload(async_at_started(self.hass, self.started))

    @callback
    def close(self):
        self._closed = True
        if self._timer:
            self._timer()
            self._timer = None

    @callback
    def renamed(self, event):
        if event.data.get("old_entity_id") or event.data["action"] == "remove":
            self.hass.config_entries.async_schedule_reload(self.entry.entry_id)

    async def started(self, hass):
        self._ready = True
        await self.refresh_zone()

    async def config_changed(self, event):
        if "time_zone" in event.data:
            await self.refresh_zone()

    async def source_changed(self, event):
        old, new = event.data["old_state"], event.data["new_state"]
        if self._closed or not self._ready or not compatible(self.hass, new):
            return
        if not compatible(self.hass, old):
            await self.refresh_zone()
            return

        if self._lock.locked() or not self.entry.options["control"]:
            return
        mode = self.data["mode"]
        if mode not in ("program", "manual"):
            return

        # Only accept a change from our last confirmed target, never a command echo.
        target = new.attributes.get("temperature")
        if (
            new.state != "heat"
            or old.state != "heat"
            or old.attributes.get("temperature") != self.data["target"]
            or target == self.data["target"]
            or not valid_temperature(target, limits(new))
            or self.source_state() is not new
        ):
            return
        try:
            override = manual_override(
                self.entry.data["week"],
                dt_util.now(),
                target,
                "adjust" if mode == "manual" else "auto",
                self.entry.data.get("override"),
            )
        except ValueError:
            # The hold expired before the thermostat reported the adjustment.
            return
        self.save(override=override)
        await self.refresh_zone(apply=False)

    async def due(self, now):
        self._timer = None
        await self.refresh_zone()

    def source_state(self):
        registration = er.async_get(self.hass).async_get(self.source)
        if not registration or registration.id != self.entry.unique_id:
            return None
        return self.hass.states.get(self.source)

    def save(self, **changes):
        self.hass.config_entries.async_update_entry(
            self.entry, data={**self.entry.data, **changes}
        )

    async def set_mode(self, mode, temperature=None, duration="next"):
        if not self.entry.options["control"]:
            raise ServiceValidationError("This zone is in preview mode")
        if duration in ("auto", "adjust", "keep") and mode != "manual":
            raise ServiceValidationError("A manual hold requires manual mode")
        override = None if mode == "program" else {"mode": mode}
        if mode == "manual":
            state = self.source_state()
            if not compatible(self.hass, state) or not valid_temperature(
                temperature, limits(state)
            ):
                raise ServiceValidationError("Invalid manual target")
            try:
                override = manual_override(
                    self.entry.data["week"],
                    dt_util.now(),
                    temperature,
                    duration,
                    self.entry.data.get("override"),
                )
            except ValueError as exc:
                raise ServiceValidationError(str(exc)) from exc
        self.save(override=override)
        await self.refresh_zone()

    async def set_program(self, week=None, levels=None):
        state = self.source_state()
        if not compatible(self.hass, state):
            raise ServiceValidationError("Thermostat unavailable")
        if week is not None and not valid_week(week):
            raise ServiceValidationError("Invalid week")
        if levels is not None and (
            set(levels) != {"t1", "t2", "t3", "away"}
            or not all(valid_temperature(t, limits(state)) for t in levels.values())
        ):
            raise ServiceValidationError("Invalid temperatures")
        if week is None and levels is None:
            raise ServiceValidationError(
                "Provide a weekly schedule or temperature levels"
            )
        override = self.entry.data.get("override")
        # Older wall adjustments used "external" instead of duration "next".
        if (
            week
            and override
            and (override.get("duration") == "next" or override.get("external"))
        ):
            until = next_change(week, dt_util.now())
            override = {**override, "until": until.isoformat() if until else None}
        self.save(
            week=week or self.entry.data["week"],
            levels=levels or self.entry.data["levels"],
            override=override,
        )
        await self.refresh_zone()

    async def refresh_zone(self, apply=True):
        async with self._lock:
            if self._closed:
                return
            if self._timer:
                self._timer()
                self._timer = None
            data = self.entry.data
            override = data.get("override")
            mode, preset, target, wake = decision(
                data["week"], data["levels"], override, dt_util.now()
            )
            if mode == "program" and override:
                self.save(override=None)
                override = None
            if wake:
                self._timer = async_track_point_in_utc_time(self.hass, self.due, wake)
            active = self.entry.options["control"]
            error = False
            if active and apply and self._ready:
                try:
                    await self.apply_target(target)
                except HomeAssistantError as exc:
                    _LOGGER.warning("Unable to control %s: %s", self.source, exc)
                    error = True
            self.async_set_updated_data(
                {
                    "crono_source": self.source,
                    "zone": self.entry.title,
                    "control": active,
                    "mode": mode,
                    "preset": preset,
                    "target": target,
                    "until": (override or {}).get("until"),
                    "duration": (override or {}).get("duration"),
                    "week": data["week"],
                    "levels": data["levels"],
                    "command_error": error,
                }
            )

    async def apply_target(self, target):
        state = self.source_state()
        if not compatible(self.hass, state):
            return
        if target is not None and not valid_temperature(target, limits(state)):
            raise ServiceValidationError("Target outside the thermostat limits")
        mode = "off" if target is None else "heat"
        if state.state != mode:
            await self.hass.services.async_call(
                "climate",
                "set_hvac_mode",
                {"entity_id": self.source, "hvac_mode": mode},
                blocking=True,
            )
        if target is not None and (
            state.state != mode or state.attributes.get("temperature") != target
        ):
            if (
                self._closed
                or not self.entry.options["control"]
                or not self.source_state()
            ):
                return
            await self.hass.services.async_call(
                "climate",
                "set_temperature",
                {"entity_id": self.source, "temperature": target},
                blocking=True,
            )
