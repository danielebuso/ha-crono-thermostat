"""Weekly schedules, temperature grids and manual holds."""

import sys
import unittest
from datetime import UTC, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

sys.path.insert(
    0, str(Path(__file__).resolve().parents[1] / "custom_components/crono_thermostat")
)
from const import DEFAULT_LEVELS
from scheduler import (
    DEFAULT_WEEK,
    decision,
    initial_levels,
    manual_override,
    next_change,
    preset_at,
    valid_temperature,
    valid_week,
)

ROME = ZoneInfo("Europe/Rome")
NOW = datetime(2026, 12, 16, 8, 30, tzinfo=ROME)


def every_day(day):
    return [day.copy() for _ in range(7)]


class ScheduleTest(unittest.TestCase):
    def test_inclusive_start(self):
        self.assertEqual(preset_at(DEFAULT_WEEK, NOW - timedelta(seconds=1)), "t3")
        self.assertEqual(preset_at(DEFAULT_WEEK, NOW), "t2")
        self.assertEqual(decision(DEFAULT_WEEK, DEFAULT_LEVELS, None, NOW)[2], 19)

    def test_weekend(self):
        self.assertEqual(preset_at(DEFAULT_WEEK, NOW.replace(day=19)), "t3")
        self.assertEqual(preset_at(DEFAULT_WEEK, NOW.replace(day=20)), "t3")

    def test_skip_repeated_levels_across_week_boundary(self):
        sunday = datetime(2026, 12, 20, 23, 50, tzinfo=ROME)
        week = every_day({"00:00": "t1", "06:00": "t1", "09:30": "t3", "19:00": "t1"})
        expected = datetime(2026, 12, 21, 9, 30, tzinfo=ROME)
        self.assertEqual(next_change(week, sunday), expected)

    def test_constant_off(self):
        self.assertEqual(
            decision(every_day({"00:00": "off"}), DEFAULT_LEVELS, None, NOW),
            ("program", "off", None, None, None),
        )

    def test_away_and_persistent_off(self):
        for mode, target in [("off", None), ("away", 16)]:
            result = decision(DEFAULT_WEEK, DEFAULT_LEVELS, {"mode": mode}, NOW)
            self.assertEqual((result[0], result[2]), (mode, target))

    def test_hold_spans_a_boundary(self):
        override = {
            "mode": "manual",
            "temperature": 21,
            "until": (NOW + timedelta(hours=1)).isoformat(),
        }
        before = decision(
            DEFAULT_WEEK, DEFAULT_LEVELS, override, NOW - timedelta(seconds=1)
        )
        self.assertEqual(
            before, ("manual", "t3", 21, NOW.astimezone(UTC), NOW.astimezone(UTC))
        )
        self.assertEqual(decision(DEFAULT_WEEK, DEFAULT_LEVELS, override, NOW)[2], 21)

    def test_schedule_change_is_independent_of_an_earlier_hold_deadline(self):
        hold = manual_override(DEFAULT_WEEK, NOW, 20, "1")
        _, _, _, wake, boundary = decision(DEFAULT_WEEK, DEFAULT_LEVELS, hold, NOW)
        self.assertEqual(wake, NOW.astimezone(UTC) + timedelta(hours=1))
        self.assertEqual(boundary, NOW.replace(hour=17, minute=30).astimezone(UTC))

    def test_default_hold_runs_for_an_hour_from_the_last_change(self):
        start = NOW.replace(hour=17, minute=0)
        hold = manual_override(DEFAULT_WEEK, start, 21, "auto")
        for minutes, target in [(5, 21.5), (55, 22)]:
            at = start + timedelta(minutes=minutes)
            hold = manual_override(DEFAULT_WEEK, at, target, "adjust", hold)
            expected = at.astimezone(UTC) + timedelta(hours=1)
            self.assertEqual(hold["until"], expected.isoformat())
            self.assertEqual(hold["temperature"], target)

        # A duplicate target and a schedule boundary must not move the deadline.
        later = start + timedelta(hours=1)
        self.assertEqual(manual_override(DEFAULT_WEEK, later, 22, "adjust", hold), hold)
        self.assertEqual(
            decision(DEFAULT_WEEK, DEFAULT_LEVELS, hold, later)[0], "manual"
        )
        end = start.replace(hour=18, minute=55)
        self.assertEqual(
            decision(DEFAULT_WEEK, DEFAULT_LEVELS, hold, end)[0], "program"
        )

    def test_explicit_durations_keep_their_deadline_after_adjustment(self):
        for duration in ["1", "2", "4", "next", "hold"]:
            with self.subTest(duration=duration):
                initial = manual_override(DEFAULT_WEEK, NOW, 20, duration)
                later = NOW + timedelta(minutes=19)
                changed = manual_override(DEFAULT_WEEK, later, 21, "adjust", initial)
                self.assertEqual(changed, {**initial, "temperature": 21})
                self.assertEqual(initial["temperature"], 20)
                result = decision(DEFAULT_WEEK, DEFAULT_LEVELS, changed, later)
                self.assertEqual((result[0], result[2]), ("manual", 21))

    def test_keep_always_preserves_the_deadline(self):
        initial = manual_override(DEFAULT_WEEK, NOW, 20, "auto")
        later = NOW + timedelta(minutes=10)
        changed = manual_override(DEFAULT_WEEK, later, 21, "keep", initial)
        self.assertEqual(changed, {**initial, "temperature": 21})

    def test_temperature_change_preserves_wall_hold(self):
        hold = {
            "mode": "manual",
            "temperature": 19,
            "external": True,
            "until": next_change(DEFAULT_WEEK, NOW).isoformat(),
        }
        changed = manual_override(DEFAULT_WEEK, NOW, 19.5, "adjust", hold)
        self.assertEqual(changed, {**hold, "temperature": 19.5})

    def test_explicit_duration_starts_from_confirmation(self):
        initial = manual_override(DEFAULT_WEEK, NOW, 20, "auto")
        later = NOW + timedelta(minutes=19)
        changed = manual_override(DEFAULT_WEEK, later, 21, "1", initial)
        expected = later.astimezone(UTC) + timedelta(hours=1)
        self.assertEqual(changed["until"], expected.isoformat())
        self.assertEqual(changed["duration"], "1")

    def test_delayed_tap_cannot_restore_an_expired_or_replaced_hold(self):
        expired = manual_override(DEFAULT_WEEK, NOW - timedelta(hours=1), 20, "auto")
        for duration in ("keep", "adjust"):
            for current in [None, expired, {"mode": "away"}, {"mode": "off"}]:
                with (
                    self.subTest(current=current, duration=duration),
                    self.assertRaises(ValueError),
                ):
                    manual_override(DEFAULT_WEEK, NOW, 21, duration, current)

    def test_expired_on_restart(self):
        override = {"mode": "manual", "temperature": 21, "until": NOW.isoformat()}
        self.assertEqual(
            decision(DEFAULT_WEEK, DEFAULT_LEVELS, override, NOW),
            decision(DEFAULT_WEEK, DEFAULT_LEVELS, None, NOW),
        )

    def test_spring_gap(self):
        now = datetime(2026, 3, 29, 1, 55, tzinfo=ROME)
        week = every_day({"00:00": "t1", "02:30": "t3"})
        self.assertEqual(
            next_change(week, now), datetime(2026, 3, 29, 1, 0, tzinfo=UTC)
        )

    def test_autumn_fold(self):
        week = every_day({"00:00": "t1", "02:30": "t3"})
        first = datetime(2026, 10, 25, 2, 45, tzinfo=ROME, fold=0)
        repeated = datetime(2026, 10, 25, 2, 0, tzinfo=ROME, fold=1)
        self.assertEqual(next_change(week, first), repeated.astimezone(UTC))
        self.assertEqual(
            next_change(week, repeated), datetime(2026, 10, 25, 1, 30, tzinfo=UTC)
        )

    def test_invalid_programs(self):
        self.assertTrue(valid_week(DEFAULT_WEEK))
        self.assertFalse(valid_week(DEFAULT_WEEK[:6]))
        for day in [
            {"01:00": "t1"},
            {"00:00": "t4"},
            {"00:00": "t2", "24:00": "off"},
            {"00:00": "t3", "04:01": "t2"},
            {"00:00": "t3", 12: "t2"},
        ]:
            self.assertFalse(valid_week(every_day(day)))

    def test_default_levels_match_device_step(self):
        for step, comfort in [(0.1, 20.5), (0.5, 20.5), (1, 21)]:
            with self.subTest(step=step):
                bounds = (5, 30, step)
                levels = initial_levels(DEFAULT_LEVELS, bounds)
                self.assertEqual(levels["t3"], comfort)
                self.assertTrue(
                    all(valid_temperature(t, bounds) for t in levels.values())
                )
        self.assertEqual(DEFAULT_LEVELS["t3"], 20.5)

    def test_limits_are_relative_to_minimum(self):
        bounds = (15.2, 20.1, 0.5)
        levels = initial_levels(DEFAULT_LEVELS, bounds)
        self.assertEqual(levels, {"t1": 17.2, "t2": 19.2, "t3": 19.7, "away": 16.2})
        self.assertTrue(all(valid_temperature(t, bounds) for t in levels.values()))
        self.assertFalse(valid_temperature(20.1, bounds))
        self.assertFalse(valid_temperature(21.5, (5, 30, 1)))

    def test_target_range_and_precision(self):
        bounds = (5, 30, 0.5)
        for t in (5, 18.5, 30):
            self.assertTrue(valid_temperature(t, bounds))
        for t in (None, True, "12", float("nan"), 4, 18.1, 31):
            self.assertFalse(valid_temperature(t, bounds))
