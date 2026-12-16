"""Expose the schedule to dashboards and automations."""

from homeassistant.components.sensor import SensorEntity
from homeassistant.helpers.update_coordinator import CoordinatorEntity


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([ProgramSensor(entry.runtime_data)])


class ProgramSensor(CoordinatorEntity, SensorEntity):
    _attr_icon = "mdi:calendar-clock"

    def __init__(self, zone):
        super().__init__(zone)
        self._attr_unique_id = f"{zone.entry.unique_id}_program"
        self._attr_name = f"Crono {zone.entry.title}"

    @property
    def native_value(self):
        data = self.coordinator.data
        return data["preset"] if data["mode"] == "program" else data["mode"]

    @property
    def extra_state_attributes(self):
        return self.coordinator.data
