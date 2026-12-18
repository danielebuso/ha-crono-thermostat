export type Preset = "t1" | "t2" | "t3" | "off";
export type Day = Record<string, Preset>;
export type Level = Exclude<Preset, "off"> | "away";
export type Levels = Record<Level, number>;
export type Mode = "program" | "manual" | "off" | "away";
export interface Zone {
  zone: string;
  control: boolean;
  crono_source: string;
  mode: Mode;
  target: number | null;
  preset: Preset;
  levels: Levels;
  week: Day[];
  until: string | null;
  next_change: string | null;
  duration: string | null;
  command_error: boolean;
}
export interface Climate {
  current_temperature?: number;
  temperature?: number;
  hvac_action?: string;
  target_temp_step?: number;
  min_temp?: number;
  max_temp?: number;
}
export interface Hass {
  language: string;
  user?: { is_admin: boolean };
  config: { time_zone: string };
  states: Record<
    string,
    { state: string; attributes: Partial<Zone & Climate> }
  >;
  callWS<T>(message: { type: string; entity_id: string }): Promise<T>;
  callService: (
    domain: string,
    service: string,
    data: Record<string, unknown>,
  ) => Promise<unknown>;
}
export const times = Array.from(
  { length: 48 },
  (_, index) =>
    String(Math.floor(index / 2)).padStart(2, "0") +
    (index % 2 ? ":30" : ":00"),
);
export const tone = (preset: Preset) =>
  "var(--" + (preset === "off" ? "t0" : preset) + ")";
export function blocks(day: Day) {
  const starts = Object.keys(day).sort();
  return starts.map((start, i) => ({
    start,
    preset: day[start],
    end: starts[i + 1] || "24:00",
    size:
      (starts[i + 1] ? times.indexOf(starts[i + 1]) : 48) -
      times.indexOf(start),
  }));
}
export function localClock(timeZone: string, instant = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(instant)
      .map((p) => [p.type, p.value]),
  );
  const date = Date.UTC(+parts.year, +parts.month - 1, +parts.day);
  return {
    day: (new Date(date).getUTCDay() + 6) % 7,
    date,
    time: parts.hour + ":" + parts.minute,
    percent: (+parts.hour * 60 + +parts.minute) / 14.4,
  };
}
