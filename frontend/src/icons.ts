import { html } from "lit";
const paths = {
  power: "M12 2v10M6.5 5.5a9 9 0 1 0 11 0",
  resume: "M4 10a8 8 0 1 1 1.8 7M4 4v6h6M12 8v5l3 2",
  idle: "M9 5v14m6-14v14",
  close: "m6 6 12 12M6 18 18 6",
  house: "m3 11 9-8 9 8M5 10v11h14V10M10 21v-7h4v7",
  away: "M4 7h16q1 0 1 1v11H3V8q0-1 1-1ZM9 7V4h6v3m-8 0v12m10-12v12",
  hand: "M9 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-3a1.5 1.5 0 0 1 3 0v6c0 3-2 6-5 6h-4c-2 0-3-1-4-2l-5-7q1-3 4 0l2 2Z",
  thermo:
    "M14 13.5V5a3 3 0 0 0-6 0v8.5a5 5 0 1 0 6 0ZM11 9v8m0 0v.5M18 5h2m-2 4h1",
  down: "m6 9 6 6 6-6",
  right: "m9 6 6 6-6 6",
  back: "M20 12H4m7 7-7-7 7-7",
  flame:
    "M12 22c5 0 8-3.5 8-8 0-3.5-2-6-4-7 0 2-1 3-2 3 1-4-2-7-4-8 .5 5-6 7-6 12 0 4.5 3 8 8 8ZM12 21c-4-1-3-5-1-7 0 2 3 2 3 5a2 2 0 0 1-2 2Z",
  cal: "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M7 14h2m3 0h1m3 0h1M7 17h2m3 0h1",
  tune: "M3 6h3m4 0h11M3 12h10m4 0h4M3 18h5m4 0h9M6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m-5 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
  clock: "M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M12 7v5l3 2",
  check: "m4 12 5 5L20 6",
  copy: "M8 8h12v13H8zM4 16V4h11",
  add: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  edit: "M4 20l1-5L16 4a2.8 2.8 0 0 1 4 4L9 19l-5 1ZM14 6l4 4",
};

export const icon = (name: keyof typeof paths) =>
  html`<svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.85"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="${paths[name]}" />
  </svg>`;
