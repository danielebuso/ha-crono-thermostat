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

    def thermostat(self, mode, target, *, context=None, last_changed=None, **extra):
        attrs = {
            "hvac_modes": ["heat", "off"],
            "supported_features": ClimateEntityFeature.TARGET_TEMPERATURE,
            "temperature": target,
            **extra,
        }
        return State(
            "climate.test", mode, attrs, context=context, last_changed=last_changed
        )

    async def report(self, old, new, *, current=None):
        self.zone.source_state = Mock(return_value=current or new)
        await self.zone.source_changed(Mock(data={"old_state": old, "new_state": new}))

    async def adjust_thermostat(self, previous, target):
        await self.report(
            self.thermostat("heat", previous), self.thermostat("heat", target)
        )

    async def test_external_off_cancels_the_hold_and_survives_the_next_period(self):
        self.zone.save = Mock(side_effect=self.entry.data.update)
        start = datetime(2026, 1, 5, 17, 20, tzinfo=UTC)
        with patch.object(coordinator, "dt_util") as dt:
            dt.now.return_value = start
            await self.zone.refresh_zone(apply=False)
            await self.report(self.thermostat("heat", 19), self.thermostat("off", None))
            self.assertEqual(self.zone.data["mode"], "off")
            self.zone.apply_target.assert_not_awaited()

            await self.zone.set_mode("manual", 21, "auto")
            self.zone.apply_target.reset_mock()
            await self.report(self.thermostat("heat", 21), self.thermostat("off", 21))
            self.assertEqual(self.entry.data["override"], {"mode": "off"})
            self.assertIsNone(self.zone.data["until"])
            self.zone.apply_target.assert_not_awaited()
            for minutes in (10, 60):
                dt.now.return_value = start + timedelta(minutes=minutes)
                await self.zone.due(dt.now())
                self.assertEqual(self.zone.data["mode"], "off")
                self.zone.apply_target.assert_awaited_with(None)

            await self.report(self.thermostat("off", 21), self.thermostat("heat", 21))
            self.assertEqual(self.zone.data["mode"], "program")
            self.assertIsNone(self.entry.data["override"])
            self.zone.apply_target.assert_awaited_with(20.5)

    async def test_external_on_during_scheduled_off_uses_the_thermostat_target(self):
        self.zone.save = Mock(side_effect=self.entry.data.update)
        self.entry.data["week"] = [{"00:00": "off"}] * 7
        start = datetime(2026, 1, 5, 17, 20, tzinfo=UTC)
        with patch.object(coordinator, "dt_util") as dt:
            dt.now.return_value = start
            await self.zone.refresh_zone(apply=False)
            await self.report(self.thermostat("off", 19), self.thermostat("heat", 21))
            self.assertEqual(self.zone.data["mode"], "manual")
            self.assertEqual(self.zone.data["target"], 21)
            self.assertEqual(self.zone.data["duration"], "auto")
            self.assertEqual(
                self.zone.data["until"], (start + timedelta(hours=1)).isoformat()
            )
            self.zone.apply_target.assert_not_awaited()
            dt.now.return_value += timedelta(hours=1)
            await self.zone.due(dt.now())
            self.assertEqual(self.zone.data["mode"], "program")
            self.zone.apply_target.assert_awaited_once_with(None)

    async def test_scheduled_power_changes_are_not_overrides(self):
        self.entry.data["week"] = [{"00:00": "t2", "17:30": "off", "21:30": "t1"}] * 7
        self.zone.save = Mock(side_effect=self.entry.data.update)
        with patch.object(coordinator, "dt_util") as dt:
            dt.now.return_value = datetime(2026, 1, 5, 17, 30, tzinfo=UTC)
            await self.zone.refresh_zone()
            self.zone.apply_target.assert_awaited_with(None)
            await self.report(self.thermostat("heat", 19), self.thermostat("off", 19))
            dt.now.return_value = dt.now().replace(hour=21)
            await self.zone.due(dt.now())
            self.zone.apply_target.assert_awaited_with(17)
            await self.report(self.thermostat("off", 19), self.thermostat("heat", 19))
            await self.adjust_thermostat(19, 17)
            self.zone.save.assert_not_called()
            self.assertEqual(self.zone.data["mode"], "program")

    async def test_wait_for_a_valid_target_after_external_on(self):
        self.zone.save = Mock(side_effect=self.entry.data.update)
        self.entry.data["week"] = [{"00:00": "off"}] * 7
        self.entry.data["override"] = {"mode": "off"}
        await self.zone.refresh_zone(apply=False)
        with patch.object(coordinator, "async_call_later") as later:
            await self.report(
                self.thermostat("off", None), self.thermostat("heat", None)
            )
            await self.adjust_thermostat(None, 21.3)
            later.assert_called_once()
            self.zone.save.assert_not_called()
            await self.adjust_thermostat(21.3, 21.5)
            later.return_value.assert_called_once()
            self.assertEqual(self.zone.data["mode"], "manual")
            self.assertEqual(self.zone.data["target"], 21.5)
            self.zone.apply_target.assert_not_awaited()

    async def test_invalid_target_cannot_leave_heating_on_during_scheduled_off(self):
        self.entry.data["week"] = [{"00:00": "off"}] * 7
        await self.zone.refresh_zone(apply=False)
        with patch.object(coordinator, "async_call_later") as later:
            await self.report(self.thermostat("off", 19), self.thermostat("heat", 99))
            self.zone.apply_target.assert_not_awaited()
            self.assertEqual(later.call_args.args[1], 5)
            await later.call_args.args[2](datetime.now(UTC))
            self.zone.apply_target.assert_awaited_once_with(None)
            self.assertEqual(self.zone.data["mode"], "program")

    async def test_switching_back_off_cancels_the_wait_for_a_temperature(self):
        self.entry.data["week"] = [{"00:00": "off"}] * 7
        self.zone.save = Mock(side_effect=self.entry.data.update)
        await self.zone.refresh_zone(apply=False)
        off = self.thermostat("off", None)
        on = self.thermostat("heat", None)
        with patch.object(coordinator, "async_call_later") as later:
            await self.report(off, on)
            await self.report(on, off)
            later.return_value.assert_called_once()
            await later.call_args.args[2](datetime.now(UTC))
            await self.report(off, self.thermostat("off", 21))
            self.zone.save.assert_not_called()
            self.zone.apply_target.assert_not_awaited()

    async def test_newer_temperature_report_belongs_to_the_same_power_change(self):
        self.zone.save = Mock(side_effect=self.entry.data.update)
        self.entry.data["week"] = [{"00:00": "off"}] * 7
        await self.zone.refresh_zone(apply=False)
        on = self.thermostat("heat", None)
        current = self.thermostat("heat", 21, last_changed=on.last_changed)
        await self.report(self.thermostat("off", 19), on, current=current)
        self.assertEqual(self.zone.data["target"], 21)
        self.assertEqual(self.zone.data["mode"], "manual")
        self.zone.apply_target.assert_not_awaited()

    async def test_late_off_confirmation_after_resume_is_not_a_new_override(self):
        self.entry.data["week"] = [{"00:00": "t2"}] * 7
        self.zone.save = Mock(side_effect=self.entry.data.update)
        heat = self.thermostat("heat", 19)
        self.zone.source_state = Mock(return_value=heat)
        del self.zone.apply_target
        with patch.object(
            self.zone.hass, "services", Mock(async_call=AsyncMock())
        ) as services:
            await self.zone.set_mode("off")
            context = services.async_call.call_args.kwargs["context"]
            await self.zone.set_mode("program")
            off = self.thermostat("off", 19, context=context)
            await self.report(heat, off)
            self.assertEqual(self.zone.data["mode"], "program")
            self.assertEqual(self.zone.data["target"], 19)
            self.assertEqual(
                [
                    call.args[2].get("hvac_mode")
                    for call in services.async_call.await_args_list
                ],
                ["off", "heat", None],
            )

    async def test_power_sync_ignores_preview_away_stale_events_and_recovery(self):
        self.zone.save = Mock(side_effect=self.entry.data.update)
        self.entry.data["week"] = [{"00:00": "t2"}] * 7
        heat = self.thermostat("heat", 19)
        off = self.thermostat("off", 19)
        await self.zone.refresh_zone(apply=False)
        await self.report(heat, self.thermostat("heat", 19, hvac_action="idle"))
        await self.report(self.thermostat("cool", 19), off)
        await self.report(heat, off, current=heat)
        await self.report(self.thermostat("unavailable", None), off)
        self.zone.apply_target.assert_awaited_once_with(19)
        self.entry.data["override"] = {"mode": "off"}
        await self.zone.refresh_zone(apply=False)
        await self.adjust_thermostat(None, 21)
        self.entry.data["override"] = None
        await self.zone.refresh_zone(apply=False)
        self.entry.options["control"] = False
        await self.report(heat, off)
        self.entry.options["control"] = True
        self.entry.data["override"] = {"mode": "away"}
        await self.zone.refresh_zone(apply=False)
        await self.report(heat, off)
        await self.report(off, heat)
        self.zone.save.assert_not_called()

    async def test_default_hold_renews_across_a_preset_change(self):
        self.entry.data["week"] = [{"00:00": "t3", "07:00": "t2"}] * 7
        self.zone.save = Mock(side_effect=self.entry.data.update)
        start = datetime(2026, 1, 5, 6, 45, tzinfo=UTC)
        deadline = start + timedelta(hours=1)
        with (
            patch.object(coordinator, "dt_util") as dt,
            patch.object(coordinator, "async_track_point_in_utc_time") as timer,
        ):
            dt.now.return_value = start
            await self.zone.refresh_zone(apply=False)
            await self.adjust_thermostat(20.5, 22)
            self.assertEqual(self.zone.data["until"], deadline.isoformat())
            self.zone.apply_target.assert_not_awaited()

            dt.now.return_value = start.replace(hour=7, minute=0)
            await self.zone.due(dt.now())
            self.assertEqual(self.zone.data["mode"], "manual")
            self.assertEqual(self.zone.data["target"], 22)
            self.assertEqual(timer.call_args.args[2], deadline)

            dt.now.return_value = start.replace(hour=7, minute=10)
            await self.adjust_thermostat(22, 21)
            self.assertEqual(self.zone.data["target"], 21)
            renewed = dt.now() + timedelta(hours=1)
            self.assertEqual(self.zone.data["until"], renewed.isoformat())
            self.assertEqual(timer.call_args.args[2], renewed)

            dt.now.return_value = deadline
            await self.zone.due(deadline)
            self.assertEqual(self.zone.data["mode"], "manual")
            self.assertEqual(timer.call_args.args[2], renewed)
            dt.now.return_value = renewed
            await self.zone.due(renewed)
            self.assertEqual(self.zone.data["mode"], "program")
            self.zone.apply_target.assert_awaited_with(19)

    async def test_card_and_thermostat_share_one_timer_and_ignore_command_echoes(self):
        self.zone.save = Mock(side_effect=self.entry.data.update)
        start = datetime(2026, 1, 5, 17, tzinfo=UTC)
        with (
            patch.object(coordinator, "dt_util") as dt,
            patch.object(coordinator, "async_track_point_in_utc_time") as timer,
        ):
            dt.now.return_value = start
            await self.zone.refresh_zone(apply=False)
            await self.adjust_thermostat(19, 21)
            dt.now.return_value = start.replace(minute=5)
            await self.zone.set_mode("manual", 21.5, "adjust")
            until = start.replace(hour=18, minute=5)
            self.assertEqual(self.zone.data["until"], until.isoformat())

            dt.now.return_value = start.replace(minute=50)
            self.zone.save.reset_mock()
            await self.adjust_thermostat(21, 21.5)
            await self.adjust_thermostat(21.5, 21.5)
            self.zone.save.assert_not_called()
            self.assertEqual(self.zone.data["until"], until.isoformat())

            dt.now.return_value = start.replace(minute=55)
            await self.adjust_thermostat(21.5, 22)
            until = start.replace(hour=18, minute=55)
            self.assertEqual(self.zone.data["until"], until.isoformat())
            self.assertEqual(timer.call_args.args[2], until)
            self.zone.apply_target.assert_awaited_once_with(21.5)

    async def test_external_adjustment_neither_echoes_nor_revives_a_hold(self):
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
        await self.adjust_thermostat(20, 21)
        self.assertEqual(self.zone.data["target"], 21)
        self.assertEqual(self.entry.data["override"], {**hold, "temperature": 21})
        self.zone.apply_target.assert_not_awaited()

        # A late report can arrive before the expiry callback runs.
        self.zone.save.reset_mock()
        with patch.object(coordinator, "dt_util") as dt:
            dt.now.return_value = deadline
            await self.adjust_thermostat(21, 22)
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
