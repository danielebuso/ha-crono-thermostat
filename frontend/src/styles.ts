import { css } from "lit";

export const styles = css`
  :host {
    --ha-ink: var(--primary-text-color, #202124);
    --ha-paper: var(--ha-card-background, var(--card-background-color, #fff));
    --ha-sub: var(--secondary-text-color, #62676d);
    --ha-line: var(--divider-color, #dee5e9);
    --ha-base: var(--secondary-background-color, #f2f5f7);
    --ha-blue: color-mix(
      in srgb,
      var(--primary-color, #039be5) 65%,
      var(--ha-ink)
    );
    --ha-tint: color-mix(
      in srgb,
      var(--primary-color, #039be5) 12%,
      var(--ha-paper)
    );
    --ha-heat: color-mix(in srgb, #ef7415 72%, var(--ha-ink));
    --t0: #939da5;
    --t1: #528ce0;
    --t2: #18a39d;
    --t3: #f69a35;
    --pad: 20px;
    display: block;
    color: var(--ha-ink);
    font: 400 14px/1.3
      var(--ha-font-family-body, var(--primary-font-family, Roboto, sans-serif));
    font-variant-numeric: tabular-nums;
  }
  * {
    box-sizing: border-box;
  }
  ha-card,
  dialog {
    color: inherit;
    font: inherit;
    container-type: inline-size;
  }
  ha-card {
    display: block;
  }
  button,
  select {
    color: inherit;
    font: inherit;
    font-variant-numeric: tabular-nums;
    border: 0;
    border-radius: 10px;
    padding: 0;
    background: transparent;
    min-height: 44px;
    min-width: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  :is(button, select):focus-visible {
    outline: 2px solid var(--ha-blue);
    outline-offset: -2px;
  }
  @media (hover: hover) {
    button:enabled:hover:not(
        .chartbtn,
        [aria-pressed="true"],
        [aria-checked="true"]
      ) {
      background: color-mix(in srgb, var(--ha-blue) 10%, var(--ha-paper));
    }
  }
  svg {
    width: 18px;
    height: 18px;
    flex: none;
    display: block;
  }
  :is(
    .row,
    .head,
    .foot,
    .readings,
    .picker,
    .steps,
    .state,
    .line,
    .pref,
    .readline,
    .heading,
    .overlay,
    .tag
  ) {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  :is(.row, .head, .readings, .steps, .pref, .readline) {
    justify-content: space-between;
  }
  .head {
    padding: 10px var(--pad);
  }
  .zone .head {
    padding: var(--pad) var(--pad) 0;
  }
  .picker {
    min-width: 0;
    font-size: 17px;
    font-weight: 550;
    line-height: 22px;
    gap: 7px;
  }
  .picker span {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .picker svg {
    width: 22px;
    height: 22px;
    color: var(--ha-blue);
  }
  .state,
  .heading span {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-weight: 450;
    color: var(--ha-sub);
    white-space: nowrap;
    font-size: 12px;
  }
  .state svg,
  .heading svg {
    width: 14px;
    height: 14px;
  }
  .state.hot {
    color: var(--ha-heat);
  }
  .inside {
    padding: 0 var(--pad) 18px;
  }
  .readings {
    margin: 13px 0 2px;
    align-items: flex-start;
  }
  .ambient {
    display: grid;
    align-self: center;
    grid-template-rows: 23px 52px;
    align-items: center;
  }
  .sub {
    font-size: 13px;
    font-weight: 450;
    color: var(--ha-sub);
  }
  .meter {
    display: grid;
    justify-items: center;
    min-width: 0;
  }
  .steps {
    gap: 0;
    border-radius: 14px;
    padding: 0 2px;
    background: var(--ha-tint);
    height: 52px;
    width: clamp(170px, 46cqw, 211px);
  }
  .steps.locked {
    justify-content: center;
    background: var(--ha-base);
  }
  .meter .steps .round {
    height: 100%;
  }
  .round {
    min-width: 44px;
    color: var(--ha-blue);
  }
  .round svg {
    width: 21px;
    height: 21px;
  }
  .value,
  .temp {
    font-size: 26px;
    line-height: 1;
    font-weight: 500;
    letter-spacing: -0.9px;
    display: inline-flex;
    gap: 3px;
    white-space: nowrap;
  }
  .value small,
  .temp small {
    font-size: 14px;
    font-weight: 450;
    margin-top: 3px;
    letter-spacing: 0;
  }
  .ambient .value {
    font-size: clamp(30px, 10.5cqw, 44px);
    letter-spacing: -1.6px;
  }
  .ambient small {
    font-size: clamp(14px, 4cqw, 17px);
    margin-top: 4px;
  }
  .mode {
    color: var(--ha-blue);
    font-size: 13px;
    font-weight: 550;
    padding: 0 10px;
    gap: 5px;
  }
  .mode.preview {
    color: var(--ha-sub);
  }
  .mode svg:last-child,
  .when svg {
    width: 15px;
    height: 15px;
  }

  /* Keep the same chart under the controls, including when paused. */
  .timeline {
    position: relative;
    display: grid;
    align-items: end;
  }
  .chartbtn {
    display: flex;
    align-items: end;
    /* Leave room for the time marker inside the chart's tap area. */
    padding-top: 14px;
    width: 100%;
    text-align: left;
  }
  .paused .graph {
    filter: blur(2.6px);
    opacity: 0.31;
  }
  .overlay {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: var(--ha-paper);
    border: 1px solid var(--ha-line);
    border-radius: 11px;
    gap: 0;
    width: max-content;
    max-width: 100%;
    color: var(--ha-blue);
    font-size: 13px;
    font-weight: 550;
  }
  .overlay button {
    min-width: 44px;
    padding: 0 13px;
  }
  .when {
    border-radius: 10px 0 0 10px;
    text-wrap: balance;
  }
  .when + .resume {
    padding: 0 6px;
    border-radius: 0 10px 10px 0;
    border-left: 1px solid var(--ha-line);
  }
  .timeline:has(:popover-open) .when svg {
    transform: rotate(180deg);
  }
  #duration-menu,
  dialog {
    background: var(--ha-paper);
    color: var(--ha-ink);
    border: 1px solid var(--ha-line);
    max-height: calc(100dvh - 16px);
    overflow-y: auto;
  }
  #duration-menu {
    position: fixed;
    inset: auto;
    margin: 0;
    padding: 4px;
    border-radius: 13px;
    box-shadow: var(--ha-card-box-shadow, 0 3px 12px #0002);
    width: min(244px, 100vw - 16px);
  }
  #duration-menu button {
    display: grid;
    grid-template-columns: 18px minmax(0, 1fr) auto;
    gap: 9px;
    text-align: left;
    padding: 0 11px;
    width: 100%;
    border-radius: 8px;
  }
  #duration-menu small {
    font-size: 13px;
    text-align: right;
    color: var(--ha-sub);
  }
  #duration-menu [aria-checked="false"] svg {
    visibility: hidden;
  }
  #duration-menu [aria-checked="true"],
  .line[aria-current],
  .period[aria-current] {
    background: var(--ha-tint);
    color: var(--ha-blue);
    font-weight: 550;
  }
  #duration-menu [aria-checked="true"] small {
    color: inherit;
  }

  .graph {
    --level-height: 19px;
    display: flex;
    align-items: flex-start;
    gap: 9px;
    width: 100%;
    font-size: 11px;
    color: var(--ha-sub);
  }
  .graphlabels {
    display: grid;
    grid-template-rows: repeat(3, var(--level-height));
    align-items: center;
  }
  .span {
    flex: 1;
    min-width: 0;
  }
  .bars {
    height: calc(3 * var(--level-height));
    display: grid;
    grid-template-columns: repeat(48, minmax(0, 1fr));
    align-items: end;
    gap: 2px;
    position: relative;
    background: repeating-linear-gradient(
      var(--ha-line) 0 1px,
      transparent 1px var(--level-height)
    );
  }
  .bar {
    height: calc(var(--level) * var(--level-height));
    min-height: 4px;
    background: var(--tone);
    border-radius: 3px 3px 0 0;
  }
  .needle {
    background: var(--ha-ink);
    position: absolute;
    width: 2px;
    top: -4px;
    bottom: -4px;
    left: var(--hour);
    transform: translateX(-1px);
    pointer-events: none;
  }
  .bars .needle {
    top: -8px;
    bottom: 0;
  }
  .bars .needle::before {
    content: "";
    position: absolute;
    background: inherit;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    left: -2px;
    top: -3px;
  }
  .marks {
    display: block;
    position: relative;
    height: 22px;
  }
  .marks span,
  .moment {
    position: absolute;
    bottom: 0;
    transform: translateX(-50%);
  }
  .marks .at-now,
  .moment {
    left: clamp(18px, var(--hour), 100% - 18px);
    color: var(--ha-ink);
    font-weight: 600;
  }
  .moment {
    top: -24px;
    bottom: auto;
    font-size: 12px;
  }

  dialog {
    padding: 0;
    max-width: calc(100vw - 16px);
    width: 434px;
    max-height: 90dvh;
    margin: auto;
    border-radius: var(--ha-card-border-radius, 18px);
  }
  dialog::backdrop {
    background: rgb(0 0 0 / 0.38);
  }
  dialog .head,
  dialog .foot {
    position: sticky;
    z-index: 2;
    background: var(--ha-paper);
  }
  dialog .head {
    top: 0;
    padding-right: calc(var(--pad) - 9px);
  }
  .head .close {
    margin-left: auto;
    color: var(--ha-sub);
  }
  .head strong {
    font-size: 18px;
    font-weight: 550;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .head strong small {
    display: block;
    color: var(--ha-sub);
    font-size: 12px;
    font-weight: 400;
  }
  .head .round:first-child {
    margin-left: -10px;
  }
  .heading {
    margin: 2px 0 10px;
    line-height: 20px;
  }
  .heading strong,
  .period b {
    font-weight: 550;
  }
  .heading span {
    font-size: 13px;
  }
  .modes {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
  }
  .modepick {
    min-height: 64px;
    flex-direction: column;
    gap: 6px;
    background: var(--ha-base);
    font-weight: 500;
    font-size: 13px;
  }
  .modepick svg {
    width: 20px;
    height: 20px;
  }
  .modepick[aria-pressed="true"] {
    color: var(--ha-blue);
    background: var(--ha-tint);
    font-weight: 600;
    box-shadow: inset 0 0 0 1px
      color-mix(in srgb, var(--ha-blue) 64%, var(--ha-paper));
  }
  .durations {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 7px;
  }
  .durations button {
    grid-column: span 2;
    font-size: 13px;
    border: 1px solid var(--ha-line);
    padding: 4px;
  }
  .durations button:nth-child(-n + 2) {
    grid-column: span 3;
  }
  .durations b {
    font-weight: 550;
    white-space: nowrap;
  }
  .period {
    display: grid;
    grid-template-columns: 5px 1.2fr 1fr auto;
    align-items: center;
    column-gap: 11px;
    padding: 0 8px;
    min-height: 44px;
    border-radius: 8px;
    font-size: 13px;
    margin: 0 -5px;
  }
  .dot {
    display: inline-block;
    width: 5px;
    height: 22px;
    background: var(--tone);
    border-radius: 2px;
    flex: none;
  }
  .tag {
    display: inline-flex;
    gap: 6px;
    white-space: nowrap;
  }
  .foot {
    bottom: 0;
    padding: 0 var(--pad) 16px;
  }
  .foot button,
  .action {
    color: var(--ha-blue);
    font-size: 13px;
    border: 1px solid var(--ha-line);
    font-weight: 550;
    padding: 4px;
  }
  .foot button {
    flex: 1;
  }
  .foot .solid {
    background: var(--ha-tint);
    border-color: transparent;
  }
  .pref {
    padding: 12px 0;
  }
  .pref + .pref {
    border-top: 1px solid var(--ha-line);
  }
  .pref .steps {
    width: 168px;
    height: 46px;
    border-radius: 10px;
    padding: 0;
  }
  .temp {
    font-size: 18px;
    letter-spacing: 0;
  }
  .temp small {
    font-size: 12px;
  }
  .preview-info {
    margin: 4px 0 8px;
  }
  .readline {
    min-height: 44px;
  }
  .modenote {
    margin: 10px 0 0;
    font-size: 13px;
    color: var(--ha-sub);
  }
  .error {
    color: var(--error-color, #b00020);
    padding: 10px var(--pad);
    overflow-wrap: anywhere;
  }

  .track {
    display: flex;
    flex: 1;
    min-width: 0;
    position: relative;
  }
  .strip {
    display: flex;
    flex: 1;
    overflow: hidden;
    height: 15px;
    border-radius: 5px;
  }
  .track .needle {
    box-shadow: 0 0 0 1px var(--ha-paper);
  }
  .weektime {
    display: flex;
    justify-content: space-between;
    color: var(--ha-sub);
    font-size: 11px;
    margin: 0 30px 2px 91px;
  }
  .line {
    width: 100%;
    min-height: 44px;
    justify-content: flex-start;
    text-align: left;
    padding: 0 5px;
    font-size: 13px;
  }
  .line > svg:last-child {
    width: 16px;
    color: var(--ha-sub);
  }
  .day {
    width: 78px;
  }
  .key {
    display: flex;
    gap: 8px 14px;
    flex-wrap: wrap;
    justify-content: center;
    margin-top: 12px;
    font-size: 12px;
  }
  .key .dot {
    width: 10px;
    height: 10px;
  }
  .rail {
    padding-top: 27px;
  }
  .slots {
    margin: 12px 0;
  }
  .slots .line {
    display: grid;
    grid-template-columns: 1fr 1.45fr 44px;
    gap: 6px;
    padding: 3px 0;
  }
  .field {
    display: block;
    width: 100%;
    border-radius: 8px;
    background: var(--ha-base);
    padding-inline: 6px;
    font-size: 14px;
  }
  option {
    background: var(--ha-paper);
    color: var(--ha-ink);
  }
  .line.action {
    justify-content: center;
    margin-top: 8px;
  }
  .checks label {
    cursor: pointer;
    border-radius: 8px;
  }
  .checks label:has(:checked) {
    background: var(--ha-tint);
    color: var(--ha-blue);
  }
  input {
    accent-color: var(--ha-blue);
    width: 19px;
    height: 19px;
  }
  @container (max-width:400px) {
    .head,
    .inside,
    .foot {
      --pad: 14px;
    }
    .modepick,
    .period {
      font-size: 12px;
    }
    .period {
      column-gap: 8px;
    }
    .pref .steps {
      width: 155px;
    }
    .pref {
      font-size: 13px;
    }
    .bars {
      gap: 1px;
    }
    .meter .value {
      font-size: 23px;
    }
  }
  @container (max-width:340px) {
    .head,
    .inside,
    .foot {
      --pad: 11px;
    }
    .head,
    .readings,
    .pref,
    .foot button {
      gap: 4px;
    }
    .ambient .value {
      letter-spacing: -1px;
      font-size: 28px;
    }
    .meter .steps {
      width: 158px;
    }
    .value small {
      font-size: 12px;
    }
    .picker {
      font-size: 16px;
    }
    .modes {
      grid-template-columns: 1.22fr 1fr 1fr 0.78fr;
      gap: 4px;
    }
    .modepick {
      letter-spacing: -0.2px;
      font-size: 11px;
    }
    .foot button,
    .durations button,
    .pref {
      font-size: 12px;
    }
    .period {
      column-gap: 5px;
    }
    .pref .steps {
      width: 146px;
    }
    .temp {
      font-size: 16px;
    }
    .field {
      padding-inline: 2px;
      font-size: 13px;
    }
  }
  @container (max-width:295px) {
    .ambient .value {
      font-size: 24px;
    }
    .meter .value {
      font-size: 20px;
    }
    .meter .steps {
      width: 146px;
    }
    .pref {
      flex-wrap: wrap;
    }
  }
  @container (max-width:255px) {
    .readings {
      flex-direction: column;
      align-items: center;
    }
    .ambient {
      display: flex;
      gap: 8px;
    }
    .head {
      flex-wrap: wrap;
    }
  }
`;
