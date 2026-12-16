"""Capabilities of a heating-only Crono source."""

from math import isfinite

from homeassistant.components.climate import ClimateEntityFeature


def limits(state):
    attrs = state.attributes
    return (
        attrs.get("min_temp", 7),
        attrs.get("max_temp", 35),
        attrs.get("target_temp_step") or 0.5,
    )


def compatible(hass, state):
    if not state or state.state in ("unknown", "unavailable"):
        return False
    attrs = state.attributes
    low, high, step = limits(state)
    return (
        hass.config.units.temperature_unit == "°C"
        and {"heat", "off"}.issubset(attrs.get("hvac_modes", []))
        and bool(
            attrs.get("supported_features", 0) & ClimateEntityFeature.TARGET_TEMPERATURE
        )
        and all(isinstance(n, (int, float)) and isfinite(n) for n in (low, high, step))
        and low <= high
        and step > 0
    )
