import { css } from "lit";
export const styles = css`
  :host {
    --ha-ink: var(--primary-text-color, #202124);
    --ha-paper: var(--card-background-color, #fff);
    --ha-sub: var(--secondary-text-color, #62676d);
    --ha-line: var(--divider-color, #e0e4e6);
    --ha-base: var(--secondary-background-color, #f2f5f7);
    --ha-blue: color-mix(
      in srgb,
      var(--primary-color, #039be5) 72%,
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
    font: 400 14px/1.4 var(--primary-font-family, Roboto, sans-serif);
    font-variant-numeric: tabular-nums;
  }
  * {
    box-sizing: border-box;
  }
  ha-card {
    display: block;
    color: inherit;
    font: inherit;
    container-type: inline-size;
  }
  dialog {
    background: var(--ha-paper);
    color: var(--ha-ink);
    border: 1px solid var(--ha-line);
    border-radius: var(--ha-card-border-radius, 12px);
    padding: 0;
    max-width: calc(100vw - 20px);
    width: 454px;
    max-height: 90dvh;
    overflow-y: auto;
    container-type: inline-size;
    margin: auto;
  }
  dialog::backdrop {
    background: rgba(0, 0, 0, 0.4);
  }
  :is(button, select) {
    color: inherit;
    font: inherit;
    border: 0;
    background: transparent;
    padding: 0;
    min-height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.42;
    cursor: default;
  }
  :is(button, select):hover:not(:disabled) {
    background: var(--ha-base);
  }
  svg {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
    display: block;
  }
  :is(.row, .head, .foot, .readings, .marks, .picker, .steps) {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  :is(.row, .marks, .head, .readings) {
    justify-content: space-between;
  }
  .head {
    padding: 6px var(--pad) 4px;
    min-height: 54px;
  }
  .head strong {
    font-size: 17px;
    font-weight: 500;
    flex: 1;
  }
  .sub {
    color: var(--ha-sub);
    font-size: 13px;
  }
  .picker {
    gap: 6px;
    position: relative;
    font-size: 18px;
    font-weight: 500;
  }
  .picker > svg:first-child {
    color: var(--ha-blue);
    width: 23px;
    height: 23px;
  }
  .inside {
    padding: 0 var(--pad) 14px;
  }
  .zone .head {
    padding: 3px var(--pad) 5px;
  }
  .readings {
    align-items: flex-start;
  }
  .meter {
    text-align: center;
    min-width: 0;
    flex: 1;
  }
  .meter .sub,
  .mode-heading {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    line-height: 22px;
    height: 26px;
  }
  .meter + .meter {
    flex: 1.28;
    border-left: 1px solid var(--ha-line);
  }
  .steps {
    justify-content: center;
    gap: 6px;
    margin-top: 3px;
    height: 50px;
  }
  .value {
    font-size: 36px;
    font-weight: 400;
    line-height: 1.2;
    letter-spacing: -1px;
    white-space: nowrap;
  }
  .steps small {
    font-size: 19px;
    vertical-align: top;
    line-height: 1.7;
    letter-spacing: 0;
    margin-left: 2px;
  }
  .round {
    border-radius: 50%;
    min-width: 44px;
    color: var(--ha-blue);
    font-size: 24px;
  }
  .steps .round {
    background: var(--ha-tint);
  }
  .hot {
    color: var(--ha-heat);
  }
  .dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    background: var(--tone);
    border-radius: 3px;
    flex: none;
  }
  .tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  .chartbtn,
  .paused {
    margin-top: 24px;
    width: 100%;
    border-radius: 4px;
  }
  .chartbtn {
    display: block;
    text-align: left;
  }
  .zone .inside {
    padding-bottom: 10px;
  }
  .state {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 13px;
    font-weight: 500;
    white-space: nowrap;
    color: var(--ha-sub);
  }
  .state svg {
    width: 16px;
    height: 16px;
  }
  .state.hot {
    color: var(--ha-heat);
  }
  .mode,
  .shortcuts button {
    position: relative;
    isolation: isolate;
    font-weight: 500;
    color: var(--ha-blue);
    border-radius: 6px;
  }
  .mode::before,
  .shortcuts button::before {
    content: "";
    position: absolute;
    border-radius: inherit;
    z-index: -1;
  }
  .mode:hover:not(:disabled),
  .shortcuts button:hover:not(:disabled) {
    background: transparent;
  }
  .mode {
    /* Expand the touch area without moving the label or the set point. */
    padding: 24px 9px 2px;
    margin-block: -2px;
    gap: 5px;
    min-width: 58px;
  }
  .mode:hover::before {
    inset: 20px 0 0;
    background: var(--ha-base);
  }
  .mode svg {
    width: 17px;
    height: 17px;
  }
  .mode svg:last-child {
    width: 15px;
    height: 15px;
  }

  /* Keep the same graph in the grid so overrides never resize the card. */
  .paused {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    isolation: isolate;
    overflow: hidden;
  }
  .paused > * {
    grid-area: 1 / 1;
  }
  .paused .backdrop {
    filter: blur(3.2px);
    opacity: 0.22;
    pointer-events: none;
  }
  .overlay,
  .when,
  .shortcuts {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
  }
  .overlay {
    z-index: 1;
    flex-direction: column;
  }
  .when {
    font-size: 15px;
    line-height: 24px;
  }
  .when strong {
    font-size: 17px;
    font-weight: 500;
  }
  .when svg {
    margin-right: 3px;
  }
  button.when {
    margin-block: -4px;
    padding: 0 8px;
    border-radius: 6px;
    color: var(--ha-ink);
  }
  button.when svg:last-child {
    width: 16px;
    height: 16px;
    margin-right: 0;
  }
  .overlay svg {
    width: 18px;
    height: 18px;
  }
  .shortcuts {
    gap: 8px;
  }
  .shortcuts button {
    min-width: 44px;
    padding: 0 12px;
    gap: 6px;
  }
  .shortcuts button::before {
    inset: 4px 0;
    background: var(--ha-paper);
  }
  .shortcuts button:hover:not(:disabled)::before {
    background: var(--ha-tint);
  }
  .shortcuts .calendar {
    padding: 0;
  }
  .calendar svg {
    width: 20px;
    height: 20px;
  }
  @container (max-width:410px) {
    .state {
      font-size: 12px;
    }
    .mode {
      font-size: 13px;
      padding-inline: 6px;
    }
    .picker {
      font-size: 17px;
    }
    .readline,
    .shortcuts button {
      font-size: 13px;
    }
  }
  .head .close {
    color: var(--ha-sub);
  }
  .head strong small {
    display: block;
    font-weight: 400;
    font-size: 12px;
    color: var(--ha-sub);
  }
  .graph {
    display: flex;
    gap: 9px;
    align-items: flex-start;
  }
  .graphlabels {
    display: grid;
    grid-template-rows: repeat(3, 22px);
    align-items: center;
    color: var(--ha-sub);
    font-size: 12px;
    font-weight: 500;
  }
  .span {
    flex: 1;
    min-width: 0;
  }
  .bars {
    position: relative;
    display: flex;
    align-items: end;
    height: 77px;
    background: repeating-linear-gradient(
        to top,
        transparent 0 21px,
        var(--ha-line) 21px 22px
      )
      0 -11px/100% 100%;
  }
  .bar {
    flex: 1;
    height: var(--size);
    background: var(--tone);
  }
  .bar:nth-child(even):not(:nth-child(48)) {
    margin-right: 2px;
  }
  .needle {
    background: var(--ha-ink);
    position: absolute;
    width: 2px;
    top: -5px;
    bottom: -3px;
    left: var(--hour);
    transform: translateX(-1px);
    pointer-events: none;
  }
  .needle::before {
    content: "";
    position: absolute;
    height: 6px;
    width: 6px;
    border-radius: 50%;
    background: inherit;
    left: -2px;
    top: -1px;
  }
  .moment {
    position: absolute;
    left: clamp(18px, var(--hour), calc(100% - 18px));
    top: -24px;
    transform: translateX(-50%);
    font-size: 12px;
    font-weight: 500;
    line-height: 16px;
    color: var(--ha-ink);
  }
  .track {
    display: flex;
    flex: 1;
    position: relative;
    min-width: 0;
  }
  .track.reference .needle {
    width: 1px;
    top: -2px;
    bottom: -2px;
    opacity: 0.65;
  }
  .reference .needle:before {
    display: none;
  }
  .rail {
    padding-top: 27px;
  }
  .weektime {
    position: relative;
    height: 22px;
    margin: 6px 27px 0 50px;
  }
  .weektime .moment {
    top: 0;
  }
  .weektime .needle {
    top: 17px;
    bottom: 0;
  }
  .readline {
    display: flex;
    gap: 6px;
    align-items: center;
    justify-content: space-between;
    min-height: 44px;
    border-bottom: 1px solid var(--ha-line);
    padding: 0 6px;
  }
  .readline .time {
    min-width: 35%;
  }
  .readline .tag {
    flex: 1;
  }
  .readline.active {
    background: var(--ha-tint);
    font-weight: 500;
    border-radius: 5px;
  }
  .readline:last-child {
    border-bottom: 0;
  }
  .marks {
    position: relative;
    display: block;
    height: 24px;
    font-size: 12px;
    color: var(--ha-sub);
  }
  .marks span {
    position: absolute;
    top: 5px;
    transform: translateX(-50%);
  }
  .marks .at-now {
    left: clamp(18px, var(--hour), calc(100% - 18px));
    font-weight: 600;
    color: var(--ha-ink);
  }
  .foot {
    border-top: 1px solid var(--ha-line);
    padding: 4px 8px;
    gap: 4px;
  }
  .foot button {
    flex: 1;
    border-radius: 6px;
    font-weight: 500;
    color: var(--ha-blue);
  }
  .foot .solid {
    background: var(--ha-blue);
    color: var(--ha-paper);
  }
  .foot .solid:hover:not(:disabled) {
    background: color-mix(in srgb, var(--ha-blue) 88%, var(--ha-ink));
  }
  .pref {
    padding: 10px 0 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }
  .pref .steps {
    margin: 0;
  }
  .modepick {
    padding: 10px;
    min-height: 62px;
    gap: 12px;
    border-radius: 6px;
  }
  .modepick span {
    flex: 1;
  }
  .modepick small {
    display: block;
    color: var(--ha-sub);
    font-weight: 400;
    font-size: 13px;
    margin-top: 3px;
  }
  .preview-info {
    margin: 4px 0 8px;
  }
  .modenote {
    margin: 10px 0 0;
    font-size: 13px;
    color: var(--ha-sub);
  }
  .action svg {
    height: 16px;
    width: 16px;
  }
  .line .tag {
    min-width: 0;
  }
  option {
    background: var(--ha-paper);
    color: var(--ha-ink);
  }
  .action {
    color: var(--ha-blue);
    font-weight: 500;
    border-radius: 5px;
    padding: 0 6px;
  }
  .line {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 48px;
    text-align: left;
    border-bottom: 1px solid var(--ha-line);
  }
  .line:last-child {
    border-bottom: 0;
  }
  .line > svg:last-child {
    width: 17px;
    color: var(--ha-sub);
  }
  .strip {
    display: flex;
    height: 17px;
    flex: 1;
    min-width: 0;
    border-radius: 4px;
    overflow: hidden;
  }
  .day {
    width: 40px;
  }
  .today {
    color: var(--ha-blue);
    font-weight: 600;
  }
  .key {
    display: flex;
    gap: 8px 18px;
    flex-wrap: wrap;
    justify-content: center;
    margin: 15px 0 3px;
    font-size: 13px;
  }
  .slots {
    margin-top: 12px;
  }
  .slots .line {
    justify-content: space-between;
    gap: 6px;
  }
  .line[aria-pressed="true"] {
    background: var(--ha-tint);
    font-weight: 500;
  }
  .steps + .opt {
    margin-top: 8px;
  }
  .opt {
    padding: 0 10px;
    justify-content: flex-start;
  }
  .temp {
    min-width: 72px;
    text-align: center;
    font-size: 20px;
    font-weight: 500;
  }
  .checks {
    margin-bottom: 10px;
  }
  .checks .line {
    justify-content: flex-start;
  }
  input {
    accent-color: var(--ha-blue);
    width: 19px;
    height: 19px;
  }
  @container (max-width:410px) {
    .head,
    .inside {
      --pad: 13px;
    }
    .value {
      font-size: 29px;
    }
    .steps small {
      font-size: 15px;
    }
    .readings,
    .steps {
      gap: 3px;
    }
    .meter + .meter {
      border: 0;
      flex: 1.55;
    }
    .foot button {
      gap: 5px;
      font-size: 13px;
    }
    .head strong {
      font-size: 16px;
    }
    .slots .line {
      font-size: 13px;
    }
    .head {
      gap: 6px;
    }
    .graphlabels {
      font-size: 11px;
    }
    .bar:nth-child(even):not(:nth-child(48)) {
      margin-right: 1px;
    }
    .temp {
      min-width: 60px;
      font-size: 18px;
    }
    .key {
      gap: 7px 12px;
    }
    .pref {
      font-size: 13px;
    }
    .head .round {
      min-width: 38px;
    }
  }
  @container (max-width:302px) {
    .value {
      font-size: 26px;
    }
    .steps .round {
      min-width: 41px;
    }
    .head,
    .inside {
      --pad: 9px;
    }
    .readline,
    .slots .line {
      font-size: 12px;
    }
    .pref {
      flex-wrap: wrap;
    }
  }

  .head .picker {
    overflow: hidden;
    min-width: 0;
  }
  .picker span {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .head .close {
    margin-left: auto;
  }
  dialog .head,
  dialog .foot {
    position: sticky;
    z-index: 2;
    background: var(--ha-paper);
  }
  dialog .head {
    top: 0;
    padding-top: 8px;
  }
  dialog .foot {
    bottom: 0;
  }
  .error {
    color: var(--error-color, #b00020);
    padding: 10px var(--pad);
  }
  button.line {
    justify-content: flex-start;
  }
  button.preview {
    font-size: 13px;
    color: var(--ha-sub);
  }
  button:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--ha-blue);
    outline-offset: -2px;
  }
  label.line {
    cursor: pointer;
  }
  select.field {
    display: block;
    width: 100%;
    color: var(--ha-ink);
    border-radius: 5px;
    font: inherit;
    background: var(--ha-base);
    padding: 0 10px;
  }
  .slots .line {
    display: grid;
    grid-template-columns: 1fr 1.4fr 41px;
    padding: 4px 0;
  }
  .slots select.field {
    font-size: 15px;
  }
  .slots .round {
    min-width: 40px;
  }
  @container (max-width:350px) {
    .head .picker {
      font-size: 16px;
    }
  }
`;
