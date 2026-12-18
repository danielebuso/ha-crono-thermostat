"""A weekly schedule in local time. All deadlines use unambiguous UTC instants."""

import re
from datetime import UTC, datetime, timedelta
from math import floor, isclose, isfinite

WEEKDAY = {"00:00": "t1", "06:30": "t3", "08:30": "t2", "17:30": "t3", "22:30": "t1"}
WEEKEND = {"00:00": "t1", "08:00": "t3", "11:30": "t2", "16:00": "t3", "22:30": "t1"}
DEFAULT_WEEK = [WEEKDAY.copy() for _ in range(5)] + [WEEKEND.copy() for _ in range(2)]


def valid_week(week):
    """Each day must cover all 24 hours, with no gaps or duplicate start times."""
    return (
        isinstance(week, list)
        and len(week) == 7
        and all(
            isinstance(day, dict)
            and "00:00" in day
            and all(
                isinstance(start, str)
                and re.fullmatch(r"(?:[01][0-9]|2[0-3]):(?:00|30)", start)
                and preset in ("t1", "t2", "t3", "off")
                for start, preset in day.items()
            )
            for day in week
        )
    )


def initial_levels(defaults, limits):
    """Fit new zones to the thermostat's grid without touching saved levels."""
    low, high, step = limits
    last = floor((high - low) / step + 1e-6)
    result = {}
    for key, value in defaults.items():
        index = floor((value - low) / step + 0.5 + 1e-6)
        result[key] = round(low + min(last, max(0, index)) * step, 6)
    return result


def valid_temperature(value, limits):
    low, high, step = limits
    if type(value) not in (int, float) or not low <= value <= high or step <= 0:
        return False
    units = (value - low) / step
    return isfinite(units) and isclose(units, round(units), rel_tol=0, abs_tol=1e-6)


def preset_at(week, local):
    day = week[local.weekday()]
    clock = f"{local.hour:02}:{local.minute:02}"
    return day[max(start for start in day if start <= clock)]


def next_change(week, local):
    """Scan real half-hours, skipping nonexistent times and handling repeated ones."""
    current = preset_at(week, local)
    instant = local.replace(minute=local.minute // 30 * 30, second=0, microsecond=0)
    instant = instant.astimezone(UTC)
    # A weekly change may fall in the hour skipped at the spring transition.
    for _ in range(15 * 48):
        instant += timedelta(minutes=30)
        if preset_at(week, instant.astimezone(local.tzinfo)) != current:
            return instant
    return None


def manual_override(week, local, temperature, duration, current=None):
    """Start a hold or adjust an active one according to its saved duration."""
    now = local.astimezone(UTC)
    if duration in ("adjust", "keep"):
        if not current or current.get("mode") != "manual":
            raise ValueError("No active manual hold")
        until = current.get("until")
        if until and datetime.fromisoformat(until) <= now:
            raise ValueError("Manual hold has expired")
        # "1" is a fixed hour, including holds saved before automatic renewal.
        if (
            duration == "keep"
            or current.get("duration") != "auto"
            or current["temperature"] == temperature
        ):
            return {**current, "temperature": temperature}
        duration = "auto"

    until = None
    if duration == "next":
        until = next_change(week, local)
    elif duration != "hold":
        until = now + timedelta(hours=1 if duration == "auto" else int(duration))
    return {
        "mode": "manual",
        "temperature": temperature,
        "until": until.isoformat() if until else None,
        "duration": duration,
    }


def decision(week, levels, override, local):
    """Return mode, preset, target, next wake-up and next scheduled change."""
    preset = preset_at(week, local)
    boundary = next_change(week, local)
    now = local.astimezone(UTC)
    if override:
        until = (
            datetime.fromisoformat(override["until"]) if override.get("until") else None
        )
        if until is None or until > now:
            target = (
                levels["away"]
                if override["mode"] == "away"
                else override.get("temperature")
            )
            wake = min(boundary, until) if boundary and until else boundary or until
            return override["mode"], preset, target, wake, boundary
    return "program", preset, levels.get(preset), boundary, boundary
