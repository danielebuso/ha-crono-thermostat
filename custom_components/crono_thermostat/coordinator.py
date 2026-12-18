"""Own the timer and act on one climate entity, independently of dashboards."""

import asyncio
import logging

from homeassistant.const import EVENT_CORE_CONFIG_UPDATE
from homeassistant.core import Context, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import (
    async_call_later,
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
    preset_at,
    valid_temperature,
    valid_week,
)

_LOGGER = logging.getLogger(__name__)
_TARGET_WAIT_SECONDS = 5


class Zone(DataUpdateCoordinator):
    def __init__(self, hass, entry, source):
        super().__init__(hass, _LOGGER, config_entry=entry, name=entry.title)
        self.source = source
        self.entry = entry
        self._timer = None
        self._target_timeout = None
        self._power_command = None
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
        self._cancel_timers()

    def _cancel_timers(self):
        if self._timer:
            self._timer()
            self._timer = None
        if self._target_timeout:
            self._target_timeout()
            self._target_timeout = None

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

        if (
            self._lock.locked()
            or not self.entry.options["control"]
            or self.data["mode"] == "away"
        ):
            return

        if old.state != new.state:
            await self._power_changed(old, new)
            return

        if new.state != "heat" or self.source_state() is not new:
            return
        if self._target_timeout:
            await self._turned_on(new)
            return
        mode = self.data["mode"]
        if self.data["target"] is None:
            return

        # Only accept a change from our last confirmed target, never a command echo.
        target = new.attributes.get("temperature")
        if (
            old.attributes.get("temperature") != self.data["target"]
            or target == self.data["target"]
            or not valid_temperature(target, limits(new))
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

    async def _power_changed(self, old, new):
        if {old.state, new.state} != {"heat", "off"}:
            return
        # A newer reading may belong to the same power change.
        current = self.source_state()
        if (
            not current
            or current.state != new.state
            or current.last_changed != new.last_changed
        ):
            return

        expected = "off" if self.data["target"] is None else "heat"
        if new.state == expected:
            if self._target_timeout:
                await self.refresh_zone(apply=False)
            return
        if self._power_command == (new.state, new.context.id):
            # The command was superseded before its confirmation arrived.
            await self.refresh_zone()
        elif new.state == "off":
            self.save(override={"mode": "off"})
            await self.refresh_zone(apply=False)
        else:
            await self._turned_on(current)

    async def _turned_on(self, state):
        week = self.entry.data["week"]
        now = dt_util.now()
        if preset_at(week, now) != "off":
            await self.set_mode("program")
            return

        target = state.attributes.get("temperature")
        if valid_temperature(target, limits(state)):
            self.save(override=manual_override(week, now, target, "auto"))
            await self.refresh_zone(apply=False)
        elif not self._target_timeout:
            # Some thermostats report power and target separately. Don't leave
            # heating on indefinitely without a usable setpoint.
            self._target_timeout = async_call_later(
                self.hass, _TARGET_WAIT_SECONDS, self._target_missing
            )

    async def _target_missing(self, now):
        if self._target_timeout:
            await self.refresh_zone()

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
        # A card editing T1–T3 must not overwrite a newer Away setting.
        if levels is not None and set(levels) == {"t1", "t2", "t3"}:
            levels = {**levels, "away": self.entry.data["levels"]["away"]}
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
            self._cancel_timers()
            data = self.entry.data
            override = data.get("override")
            mode, preset, target, wake, boundary = decision(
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
                    "next_change": boundary.isoformat() if boundary else None,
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
            context = Context()
            self._power_command = (mode, context.id)
            await self.hass.services.async_call(
                "climate",
                "set_hvac_mode",
                {"entity_id": self.source, "hvac_mode": mode},
                blocking=True,
                context=context,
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
