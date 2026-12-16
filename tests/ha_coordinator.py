"""Run in the disposable HA container, where the HA event loop is available."""

import asyncio
import sys
import unittest
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, Mock, patch

sys.path.insert(0, "/config")
from homeassistant.core import HomeAssistant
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
