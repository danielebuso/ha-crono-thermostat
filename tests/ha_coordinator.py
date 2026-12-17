"""Run in the disposable HA container, where the HA event loop is available."""

import asyncio
import sys
import unittest
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, Mock, patch

sys.path.insert(0, "/config")
from homeassistant.components.climate import ClimateEntityFeature
from homeassistant.core import HomeAssistant, State
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.event import async_track_point_in_utc_time

from custom_components.crono_thermostat import coordinator
from custom_components.crono_thermostat.const import DEFAULT_LEVELS
from custom_components.crono_thermostat.scheduler import DEFAULT_WEEK


class TestZone(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        hass = HomeAssistant("/tmp")
        self.entry = Mock(
            title="Room",
            entry_id="test",
            options={"control": True},
            data={"week": DEFAULT_WEEK, "levels": DEFAULT_LEVELS},
        )
        self.zone = coordinator.Zone(hass, self.entry, "climate.test")
        self.zone._ready = True
        self.zone.apply_target = AsyncMock()
        self.addCleanup(self.zone.close)

    async def test_boundary(self):
        # Keep HA's actual event loop and timer, but advance the zone clock to
        # the requested boundary in milliseconds instead of waiting half an hour.
        clock = datetime(2026, 1, 5, 6, 29, tzinfo=UTC)
        reached = asyncio.Event()
        requested = []

        def schedule(hass, callback, at):
            requested.append(at)
            if len(requested) > 1:
                return lambda: None

            async def fire(now):
                nonlocal clock
                clock = at
                await callback(at)
                reached.set()

            return async_track_point_in_utc_time(
                hass, fire, datetime.now(UTC) + timedelta(milliseconds=50)
            )

        with (
            patch.object(coordinator, "dt_util") as dt,
            patch.object(coordinator, "async_track_point_in_utc_time", schedule),
        ):
            dt.now.side_effect = lambda: clock
            await self.zone.refresh_zone()
            self.assertEqual(self.zone.data["preset"], "t1")
            await asyncio.wait_for(reached.wait(), timeout=3)
        self.assertEqual(
            requested,
            [clock.replace(hour=6, minute=30), clock.replace(hour=8, minute=30)],
        )
        self.assertEqual(self.zone.data["preset"], "t3")
        self.zone.apply_target.assert_awaited_with(20.5)

    async def test_external_adjustment_neither_echoes_nor_revives_a_hold(self):
        attrs = {
            "hvac_modes": ["heat", "off"],
            "supported_features": ClimateEntityFeature.TARGET_TEMPERATURE,
        }

        def thermostat(target):
            return State("climate.test", "heat", {**attrs, "temperature": target})

        deadline = datetime.now(UTC) + timedelta(hours=1)
        hold = {
            "mode": "manual",
            "duration": "1",
            "temperature": 20,
            "until": deadline.isoformat(),
        }
        self.entry.data["override"] = hold
        self.zone.save = Mock(side_effect=self.entry.data.update)
        await self.zone.refresh_zone(apply=False)
        old, new = thermostat(20), thermostat(21)
        self.zone.source_state = Mock(return_value=new)
        await self.zone.source_changed(Mock(data={"old_state": old, "new_state": new}))
        self.assertEqual(self.zone.data["target"], 21)
        self.assertEqual(self.entry.data["override"], {**hold, "temperature": 21})
        self.zone.apply_target.assert_not_awaited()

        # A late report can arrive before the expiry callback runs.
        late = thermostat(22)
        self.zone.source_state.return_value = late
        self.zone.save.reset_mock()
        with patch.object(coordinator, "dt_util") as dt:
            dt.now.return_value = deadline
            await self.zone.source_changed(
                Mock(data={"old_state": new, "new_state": late})
            )
        self.zone.save.assert_not_called()
        self.zone.apply_target.assert_not_awaited()

    async def test_failed_command_clears_after_recovery(self):
        self.zone.apply_target.side_effect = HomeAssistantError("test")
        with self.assertLogs(coordinator._LOGGER, level="WARNING"):
            await self.zone.refresh_zone()
        self.assertTrue(self.zone.data["command_error"])
        self.zone.apply_target.side_effect = None
        await self.zone.refresh_zone()
        self.assertFalse(self.zone.data["command_error"])

    async def test_rename_schedules_reload(self):
        with patch.object(self.zone.hass, "config_entries", Mock()) as entries:
            reload_entry = entries.async_schedule_reload
            self.zone.renamed(Mock(data={"action": "update"}))
            reload_entry.assert_not_called()
            self.zone.renamed(
                Mock(data={"action": "update", "old_entity_id": "climate.test"})
            )
            reload_entry.assert_called_once_with("test")


if __name__ == "__main__":
    unittest.main()
