import type { Climate } from "./model";

// A saved preset may belong to a different thermostat grid. Move to the first
// supported temperature in the requested direction, even on the first tap.
export function adjacentTemperature(
  value: number,
  direction: -1 | 1,
  source: Climate,
) {
  const { min_temp: low = 7, max_temp: high = 35 } = source;
  const step = source.target_temp_step || 0.5;
  const units = (value - low) / step;
  const last = Math.floor((high - low) / step + 1e-6);
  const next =
    direction === 1
      ? Math.floor(units + 1e-6) + 1
      : Math.ceil(units - 1e-6) - 1;
  return +(low + Math.max(0, Math.min(last, next)) * step).toFixed(6);
}
