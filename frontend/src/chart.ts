import { html, nothing } from "lit";
import { blocks, tone, type Day, type Preset, type localClock } from "./model";

type Clock = ReturnType<typeof localClock>;
const barLevels: Record<Preset, number> = { off: 0, t1: 1, t2: 2, t3: 3 };

export function marker(today: Clock, label = true) {
  return html`<span class="needle"></span
    >${label ? html`<span class="moment">${today.time}</span>` : nothing}`;
}
export function graph(day: Day, today: Clock) {
  return html`<span class="graph" style=${"--hour:" + today.percent + "%"}>
    <span class="graphlabels"
      ><span>T3</span><span>T2</span><span>T1</span></span
    >
    <span class="span"
      ><span class="bars">
        ${blocks(day).flatMap(({ size, preset }) => {
          const style = `--tone:${tone(preset)};--level:${barLevels[preset]}`;
          return Array.from(
            { length: size },
            () => html`<span class="bar" style=${style}></span>`,
          );
        })}
        ${marker(today, false)}</span
      >${timeScale(today)}</span
    >
  </span>`;
}

function timeScale(today: Clock) {
  const { percent, time } = today;
  return html`<span class="marks">
    ${[0, 6, 12, 18, 24].map((hour) => {
      const left = (hour / 24) * 100;
      // Leave room for the live clock, including when it hugs either edge.
      const edge = hour === 0 || hour === 24;
      if (Math.abs(left - percent) < (edge ? 14.5 : 12)) return nothing;
      return html`<span style="left:clamp(7px, ${left}%, 100% - 7px)"
        >${String(hour).padStart(2, "0")}</span
      >`;
    })}
    <span class="at-now">${time}</span>
  </span>`;
}

export function strip(
  day: Day,
  index: number,
  today: Clock,
  temperature: (p: Preset) => string,
  label = true,
) {
  return html`<span
    class="track ${index === today.day ? "" : "reference"}"
    style=${"--hour:" + today.percent + "%"}
  >
    <span class="strip"
      >${blocks(day).map((b) => html`<span title=${b.start + " · " + temperature(b.preset)} style=${"flex:" + b.size + ";background:" + tone(b.preset)}></span>`)}</span
    >${index === today.day ? marker(today, label) : nothing}
  </span>`;
}
