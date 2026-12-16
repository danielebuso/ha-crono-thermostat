import { LitElement, html, css } from "lit";
import type { Hass } from "./model";

export function zones(hass: Hass) {
  return Object.entries(hass.states).filter(
    ([id, state]) => id.startsWith("sensor.") && state.attributes.crono_source,
  );
}

export class CronoEditor extends LitElement {
  static styles = css`
    label {
      display: block;
      color: var(--secondary-text-color);
      font-size: 14px;
    }
    select {
      display: block;
      background: var(--secondary-background-color);
      color: var(--primary-text-color);
      border: 0;
      border-bottom: 1px solid currentColor;
      width: 100%;
      margin: 6px 0;
      padding: 12px;
      font: inherit;
      font-size: 16px;
    }
  `;
  static properties = { hass: { attribute: false }, config: { state: true } };
  declare hass: Hass;
  declare config: Record<string, unknown>;
  setConfig(config: Record<string, unknown>) {
    this.config = config;
  }
  render() {
    if (!this.hass || !this.config) return;
    return html`<label
      >${this.hass.language.startsWith("it") ? "Zona" : "Zone"}
      <select
        @change=${(e: Event) => {
          const config = {
            ...this.config,
            entity: (e.target as HTMLSelectElement).value,
          };
          this.config = config;
          this.dispatchEvent(
            new CustomEvent("config-changed", {
              detail: { config },
              bubbles: true,
              composed: true,
            }),
          );
        }}
      >
        ${zones(this.hass).map(([id, s]) => html`<option value=${id} ?selected=${this.config.entity === id}>${s.attributes.zone}</option>`)}
      </select></label
    >`;
  }
}
