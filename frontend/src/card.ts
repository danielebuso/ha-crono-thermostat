import { LitElement, html, nothing } from "lit";
import { graph, strip } from "./chart";
import { adjacentTemperature } from "./temperature";
import { styles } from "./styles";
import { CronoEditor, zones } from "./editor";
import { icon } from "./icons";
import {
  blocks,
  localClock,
  times,
  tone,
  type Day,
  type Hass,
  type Levels,
  type Mode,
  type Preset,
  type Zone,
} from "./model";

type Page =
  | "overview"
  | "week"
  | "day"
  | "copy"
  | "levels"
  | "modes"
  | "manual"
  | "preview";
const presets: Preset[] = ["t1", "t2", "t3", "off"];
const modeIcons = {
  program: "cal",
  manual: "hand",
  away: "away",
  off: "power",
} as const;
const element = "crono-thermostat-card";

class CronoCard extends LitElement {
  static styles = styles;
  static properties = {
    page: { state: true },
    busy: { state: true },
    error: { state: true },
    quickTarget: { state: true },
  };
  static getConfigElement() {
    return document.createElement(element + "-editor");
  }
  static getStubConfig(hass: Hass) {
    return { entity: zones(hass)[0]?.[0] ?? "" };
  }
  getCardSize() {
    return 5;
  }
  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }

  private ha?: Hass;
  private entity = "";
  private timer?: number;
  private today = localClock("UTC");
  private draft: Day = {};
  private levels!: Levels;
  private day = 0;
  private selected = new Set<number>();
  private menuEvents?: AbortController;
  private onZoneUpdate?: () => void;
  declare private quickTarget?: number;
  declare private page: Page | null;
  declare private busy: boolean;
  declare private error: string;

  setConfig(config: { entity: string }) {
    if (this.entity !== config.entity) {
      this.quickTarget = undefined;
      this.close();
    }
    this.entity = config.entity;
    this.requestUpdate();
  }
  set hass(value: Hass) {
    const before = this.ha;
    const previous = before?.states[this.entity];
    const zone = value.states[this.entity]?.attributes;
    const source = zone?.crono_source;
    this.ha = value;
    if (
      !zone?.control ||
      (zone.mode !== "program" && zone.mode !== "manual") ||
      (previous?.attributes.mode === "manual" && zone.mode !== "manual")
    ) {
      this.quickTarget = undefined;
    }
    if (!zone?.control || zone.mode !== "manual" || !this.online)
      this.menu?.hidePopover();
    if (!zone?.control && (this.page === "modes" || this.page === "manual"))
      this.close();
    if (previous !== value.states[this.entity]) this.onZoneUpdate?.();
    if (
      !before ||
      previous !== value.states[this.entity] ||
      (source && before.states[source] !== value.states[source]) ||
      before.user?.is_admin !== value.user?.is_admin ||
      before.language !== value.language ||
      before.config.time_zone !== value.config.time_zone
    )
      this.requestUpdate();
  }
  connectedCallback() {
    super.connectedCallback();
    this.tick();
  }
  disconnectedCallback() {
    clearTimeout(this.timer);
    this.menuEvents?.abort();
    super.disconnectedCallback();
  }
  private tick() {
    this.requestUpdate();
    this.timer = window.setTimeout(
      () => this.tick(),
      60030 - (Date.now() % 60000),
    );
  }
  private get zone() {
    return this.ha!.states[this.entity].attributes as Zone;
  }
  private get climate() {
    return this.ha!.states[this.zone.crono_source];
  }
  private get source() {
    return this.climate?.attributes ?? {};
  }
  private get target() {
    const { control, mode, levels, target, command_error } = this.zone;
    if (control && mode === "off") return null;
    if (control && mode === "away") return levels.away;
    if (this.climate?.state === "off") return null;
    if (control && this.online && !command_error) {
      if (this.quickTarget != null) return this.quickTarget;
      if (mode === "manual") return target ?? this.source.temperature;
    }
    return this.source.temperature;
  }
  private get online() {
    return (
      !!this.climate && !["unavailable", "unknown"].includes(this.climate.state)
    );
  }
  private get tz() {
    return this.ha!.config.time_zone;
  }
  private t(it: string, en: string) {
    return this.ha?.language?.startsWith("it") ? it : en;
  }
  private get days() {
    return this.t(
      "Lunedì Martedì Mercoledì Giovedì Venerdì Sabato Domenica",
      "Monday Tuesday Wednesday Thursday Friday Saturday Sunday",
    ).split(" ");
  }
  private name(p: Preset) {
    return {
      t1: this.t("Notte", "Night"),
      t2: this.t("Giorno", "Day"),
      t3: "Comfort",
      off: "Off",
    }[p];
  }
  private modeName(m: Mode) {
    return {
      program: this.t("Programma", "Schedule"),
      manual: this.t("Manuale", "Manual"),
      away: this.t("Assente", "Away"),
      off: "Off",
    }[m];
  }
  private deg(n: number) {
    return n.toLocaleString(this.ha?.language, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 2,
    });
  }
  private value(n?: number | null) {
    return n == null ? "—" : html`${this.deg(n)}<small>°C</small>`;
  }
  private temp(p: Preset) {
    return p === "off" ? "Off" : this.deg(this.zone.levels[p]) + " °C";
  }
  private tag(p: Preset, withName = true) {
    return html`<span class="tag"
      ><span class="dot" style=${"--tone:" + tone(p)}></span
      >${p.toUpperCase()}${withName && p !== "off" ? " · " + this.name(p) : ""}</span
    >`;
  }

  protected render() {
    if (!this.ha) return nothing;
    const state = this.ha.states[this.entity];
    if (!state?.attributes.crono_source || !state.attributes.week)
      return html`<ha-card
        ><div class="error">
          ${this.t("Seleziona una zona Crono disponibile.", "Select an available Crono zone.")}
        </div></ha-card
      >`;
    this.today = localClock(this.tz);
    const z = this.zone;
    const target = this.target;
    return html`<ha-card class="zone">
        <div class="head">
          <div class="picker">${icon("thermo")}<span>${z.zone}</span></div>
          ${this.status()}
        </div>
        <div class="inside">
          <div class="readings">
            <div class="ambient">
              <div class="sub">${this.t("Ambiente", "Room")}</div>
              <span class="value"
                >${this.value(this.source.current_temperature)}</span
              >
            </div>
            <div class="meter">
              ${
                z.control && this.online && target != null && z.mode !== "away"
                  ? this.stepper(target, (n) => this.adjustTarget(n), true)
                  : html`<div class="steps locked">
                      <span class="value">${this.value(target)}</span>
                    </div>`
              }
              ${this.modeControl()}
            </div>
          </div>
          ${this.timeline(z.week[this.today.day])}
        </div>
        ${this.error && !this.page ? html`<div role="alert" class="error">${this.error}</div>` : nothing}
      </ha-card>
      <dialog
        aria-labelledby="dialog-title"
        @cancel=${(e: Event) => {
          e.preventDefault();
          this.close();
        }}
        @click=${this.backdrop}
      >
        ${this.page ? this.dialog(this.page) : nothing}
      </dialog>`;
  }
  private status() {
    if (!this.online)
      return html`<span class="state"
        >${this.t("Non disponibile", "Unavailable")}</span
      >`;
    if (this.zone.command_error)
      return html`<span class="state hot"
        >${this.t("Comando fallito", "Command failed")}</span
      >`;
    const hot = this.source.hvac_action === "heating",
      off = this.climate.state === "off";
    return html`<span class="state ${hot && !off ? "hot" : ""}"
      >${icon(off ? "power" : hot ? "flame" : this.source.hvac_action === "idle" ? "idle" : "thermo")}
      ${off ? this.t("Spento", "Off") : hot ? this.t("In funzione", "Heating") : this.source.hvac_action === "idle" ? this.t("In attesa", "Idle") : this.t("Acceso", "On")}</span
    >`;
  }

  private modeControl() {
    const { control, mode } = this.zone;
    const active = control ? mode : "program";
    return html`<button
      class="mode ${control ? "" : "preview"}"
      aria-haspopup="dialog"
      ?disabled=${this.busy || this.quickTarget != null}
      @click=${() => this.open(control ? "modes" : "preview")}
    >
      ${icon(modeIcons[active])}
      ${control ? this.modeName(mode) : this.t("Anteprima", "Preview")}
      ${icon("down")}
    </button>`;
  }

  private endTime(instant: string | number, prefix = "") {
    const end = localClock(this.tz, new Date(instant));
    if (end.date === this.today.date) return prefix + end.time;
    const day =
      end.date === this.today.date + 86400000
        ? this.t("Domani", "Tomorrow")
        : this.days[end.day];
    return day + " " + end.time;
  }

  private durationLabel() {
    const until = this.zone.until;
    if (!until) return this.t("Senza scadenza", "Until resumed");
    return this.endTime(until, this.t("Fino alle ", "Until "));
  }

  private get schedulePage() {
    return this.zone.control && this.zone.mode === "program"
      ? "modes"
      : "overview";
  }

  private timeline(day: Day) {
    const { control, mode } = this.zone;
    const paused = control && mode !== "program";
    const manual = mode === "manual";
    const resume = this.t("Riprendi", "Resume");
    return html`<div class="timeline">
      <button
        class="chartbtn ${paused ? "paused" : ""}"
        aria-label=${this.t("Fasce di oggi e impostazioni", "Today's schedule and settings")}
        aria-haspopup="dialog"
        @click=${() => this.open(this.schedulePage)}
      >
        ${graph(day, this.today)}
      </button>
      ${
        paused
          ? html`<div class="overlay">
              ${
                manual
                  ? html`<button
                      class="when"
                      popovertarget="duration-menu"
                      aria-haspopup="menu"
                      aria-controls="duration-menu"
                      ?disabled=${this.busy || !this.online || this.quickTarget != null}
                      title=${this.t("Modifica durata", "Change duration")}
                    >
                      <span aria-live="polite">${this.durationLabel()}</span
                      >${icon("down")}
                    </button>`
                  : nothing
              }
              <button
                class="resume"
                aria-label=${resume}
                title=${resume}
                ?disabled=${this.busy || this.quickTarget != null}
                @click=${() => this.send("set_mode", { mode: "program" })}
              >
                ${icon("resume")}${manual ? nothing : resume}
              </button>
            </div>`
          : nothing
      }
      ${paused && manual ? this.durationMenu() : nothing}
    </div>`;
  }

  private get menu() {
    return this.shadowRoot?.querySelector<HTMLElement>("#duration-menu");
  }

  private get durations() {
    const now = Date.now();
    const next = this.zone.next_change;
    return [
      {
        key: "next",
        name: this.t("Prossima fascia", "Next period"),
        end: next,
      },
      ...[1, 2, 4].map((hours) => ({
        key: String(hours),
        name:
          hours === 1
            ? this.t("1 ora", "1 hour")
            : hours + this.t(" ore", " hours"),
        end: now + hours * 3600000,
      })),
      {
        key: "hold",
        name: this.t("Senza scadenza", "Until resumed"),
        end: null,
      },
    ];
  }

  private durationMenu() {
    return html`<div
      id="duration-menu"
      popover="auto"
      role="menu"
      aria-label=${this.t("Durata manuale", "Manual duration")}
      @beforetoggle=${() => this.requestUpdate()}
      @toggle=${this.toggleMenu}
      @keydown=${this.navigateMenu}
    >
      ${this.durations.map(({ key, name, end }) => {
        const selected =
          this.zone.duration === key &&
          (!end ||
            (this.zone.until &&
              this.endTime(this.zone.until) === this.endTime(end)));
        return html`<button
          role="menuitemradio"
          aria-checked=${Boolean(selected)}
          ?disabled=${this.busy || (key === "next" && !end)}
          @click=${() => this.chooseDuration(key)}
        >
          ${icon("check")}<span>${name}</span
          ><small>${end ? this.endTime(end) : ""}</small>
        </button>`;
      })}
    </div>`;
  }

  private toggleMenu(e: Event) {
    this.menuEvents?.abort();
    const menu = e.currentTarget as HTMLElement;
    if (!menu.matches(":popover-open")) return;
    const anchor = this.shadowRoot
      ?.querySelector(".overlay")
      ?.getBoundingClientRect();
    if (!anchor) return menu.hidePopover();
    const { width, height } = menu.getBoundingClientRect();
    const left = anchor.left + (anchor.width - width) / 2;
    const above = anchor.top - height - 6;
    menu.style.left =
      Math.max(8, Math.min(left, innerWidth - width - 8)) + "px";
    menu.style.top =
      Math.max(
        8,
        above >= 8
          ? above
          : Math.min(anchor.bottom + 6, innerHeight - height - 8),
      ) + "px";
    const selected = menu.querySelector<HTMLButtonElement>(
      'button[aria-checked="true"]:enabled',
    );
    (
      selected ?? menu.querySelector<HTMLButtonElement>("button:enabled")
    )?.focus({ preventScroll: true });
    this.menuEvents = new AbortController();
    const hide = () => menu.hidePopover();
    const { signal } = this.menuEvents;
    window.addEventListener("resize", hide, { signal });
    window.addEventListener(
      "scroll",
      (event) => {
        if (!event.composedPath().includes(menu)) hide();
      },
      { capture: true, signal },
    );
  }

  private navigateMenu(e: KeyboardEvent) {
    const menu = e.currentTarget as HTMLElement;
    const items = Array.from(
      menu.querySelectorAll<HTMLButtonElement>("button:enabled"),
    );
    const index = items.indexOf(e.target as HTMLButtonElement);
    const move: Record<string, number> = {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      Home: 0,
      End: items.length - 1,
    };
    if (e.key === "Tab") return menu.hidePopover();
    if (!Object.hasOwn(move, e.key)) return;
    e.preventDefault();
    items[(move[e.key] + items.length) % items.length]?.focus();
  }

  private chooseDuration(duration: string) {
    if (this.busy || !this.online || !this.zone.control) return;
    const { mode, preset, levels } = this.zone;
    if (this.page !== "manual" && mode !== "manual") return;
    if (duration === "next" && !this.zone.next_change) return;
    const scheduled = levels[preset === "off" ? "t2" : preset];
    let temperature = scheduled;
    if (mode === "manual") temperature = this.zone.target ?? scheduled;
    if (mode === "program") temperature = this.target ?? scheduled;
    if (temperature == null) return;
    this.menu?.hidePopover();
    return this.send("set_mode", { mode: "manual", temperature, duration });
  }

  private stepper(n: number | null, set: (v: number) => void, main = false) {
    const base = n ?? this.zone.levels.t2;
    const lower = adjacentTemperature(base, -1, this.source);
    const higher = adjacentTemperature(base, 1, this.source);
    return html`<div class="steps">
      <button
        class="round"
        aria-label=${this.t("Abbassa", "Decrease")}
        ?disabled=${lower >= base}
        @click=${() => set(lower)}
      >
        ${icon("minus")}
      </button>
      <span class=${main ? "value" : "temp"}>${this.value(n)}</span>
      <button
        class="round"
        aria-label=${this.t("Alza", "Increase")}
        ?disabled=${higher <= base}
        @click=${() => set(higher)}
      >
        ${icon("add")}
      </button>
    </div>`;
  }
  private get modal() {
    return this.shadowRoot?.querySelector("dialog");
  }
  private backdrop(e: MouseEvent) {
    const d = this.modal!;
    if (e.target !== d) return;
    const box = d.getBoundingClientRect();
    if (
      e.clientX < box.left ||
      e.clientX > box.right ||
      e.clientY < box.top ||
      e.clientY > box.bottom
    )
      this.close();
  }
  private open(page: Page) {
    if (page === "levels") this.levels = { ...this.zone.levels };
    this.go(page);
  }
  private async adjustTarget(temperature: number) {
    if (this.quickTarget != null) {
      this.quickTarget = temperature;
      return;
    }
    if (this.busy) return;
    this.quickTarget = temperature;

    const { mode, crono_source } = this.zone;
    let duration = mode === "manual" ? "adjust" : "auto";
    // Combine taps while HA is busy. The zone owns the hold's deadline.
    while (this.quickTarget != null) {
      const sent: number = this.quickTarget;
      await this.send("set_mode", {
        mode: "manual",
        temperature: sent,
        duration,
      });
      if (this.error || !this.isConnected || this.quickTarget == null) break;
      // The service can return before the dashboard receives the new sensor state.
      if (this.zone.mode !== "manual" || this.zone.target !== sent)
        await this.waitForZoneUpdate();
      if (this.quickTarget === sent || !this.isConnected) break;
      const current = this.ha?.states[this.entity]?.attributes;
      if (
        current?.mode !== "manual" ||
        current.crono_source !== crono_source ||
        current.target !== sent
      )
        break;
      duration = "adjust";
    }
    this.quickTarget = undefined;
  }

  private async waitForZoneUpdate() {
    await new Promise<void>((resolve) => {
      const timeout = window.setTimeout(resolve, 1000);
      this.onZoneUpdate = () => {
        clearTimeout(timeout);
        resolve();
      };
    });
    this.onZoneUpdate = undefined;
  }

  private async go(page: Page) {
    this.error = "";
    this.page = page;
    await this.updateComplete;
    if (!this.modal || !this.page) return;
    if (!this.modal.open) this.modal.showModal();
    this.modal.scrollTop = 0;
    this.modal
      .querySelector<HTMLElement>("strong")
      ?.focus({ preventScroll: true });
  }
  private close() {
    this.modal?.close();
    this.page = null;
    this.error = "";
  }
  private async send(service: string, data: Record<string, unknown>) {
    if (this.busy) return;
    const page = this.page;
    this.error = "";
    this.busy = true;
    try {
      await this.ha!.callService("crono_thermostat", service, {
        climate: this.zone.crono_source,
        ...data,
      });
      if (page && this.page === page) this.close();
    } catch (e) {
      this.error =
        this.t("Operazione non riuscita. ", "Operation failed. ") +
        ((e as Error).message || "");
    } finally {
      this.busy = false;
    }
  }

  private dialog(page: Page) {
    const titles = {
      overview: this.zone.zone,
      week: this.modeName("program"),
      day: this.days[this.day],
      copy: this.t("Copia in", "Copy to"),
      levels: this.t("Temperature", "Temperatures"),
      modes: this.zone.zone,
      manual: this.zone.zone,
      preview: this.t("Anteprima", "Preview"),
    };
    const parent: Partial<Record<Page, Page>> = {
      levels: this.schedulePage,
      week: this.schedulePage,
      day: "week",
      copy: "day",
    };
    const back = parent[page];
    return html`<div class="head">
        ${back ? html`<button class="round" aria-label=${this.t("Indietro", "Back")} @click=${() => this.go(back)}>${icon("back")}</button>` : nothing}
        <strong tabindex="-1" id="dialog-title"
          >${titles[page]}${titles[page] === this.zone.zone ? nothing : html`<small>${this.zone.zone}</small>`}</strong
        >
        <button
          class="round close"
          aria-label=${this.t("Chiudi", "Close")}
          @click=${this.close}
        >
          ${icon("close")}
        </button>
      </div>
      ${this.error ? html`<div role="alert" class="error">${this.error}</div>` : nothing}
      ${this.body(page)}`;
  }
  private save(
    action: () => void,
    label = this.t("Salva", "Save"),
    disabled = false,
  ) {
    return html`<div class="foot">
      <button @click=${this.close}>${this.t("Annulla", "Cancel")}</button>
      <button class="solid" ?disabled=${disabled || this.busy} @click=${action}>
        ${label}
      </button>
    </div>`;
  }
  private body(page: Page) {
    switch (page) {
      case "overview":
        return this.renderOverview();
      case "preview":
        return this.renderPreview();
      case "modes":
      case "manual":
        return html`${this.renderModes()}${page === "manual" ? this.renderManual() : this.zone.mode === "program" ? this.renderOverview() : nothing}`;
      case "levels":
        return this.renderLevels();
      case "week":
        return this.renderWeek();
      case "day":
        return this.renderDay();
      case "copy":
        return this.renderCopy();
    }
  }

  private renderOverview() {
    const today = this.today.day;
    return html`<div class="inside today-list">
        <div class="row heading">
          <strong>${this.t("Fasce di oggi", "Today's schedule")}</strong>
          <span>${icon("clock")}${this.today.time}</span>
        </div>
        ${blocks(this.zone.week[today]).map(
          (b) =>
            html`<div
              class="period"
              aria-current=${b.start <= this.today.time && this.today.time < b.end ? "time" : nothing}
            >
              <span class="dot" style=${"--tone:" + tone(b.preset)}></span>
              <span>${b.start} – ${b.end}</span
              ><span>${this.name(b.preset)}</span
              ><b>${b.preset === "off" ? "—" : this.temp(b.preset)}</b>
            </div>`,
        )}
      </div>
      <div class="foot config">
        <button
          aria-label=${this.t("Modifica programma", "Edit schedule")}
          @click=${() => this.open("week")}
        >
          ${icon("edit")}${this.modeName("program")}
        </button>
        <button @click=${() => this.open("levels")}>
          ${icon("thermo")}${this.t("Temperature", "Temperatures")}
        </button>
      </div>`;
  }

  private async openSettings() {
    if (!this.ha?.user?.is_admin || this.busy) return;
    const entity = this.entity;
    let path = "/config/integrations/integration/crono_thermostat";
    this.busy = true;
    try {
      // The Crono sensor identifies the zone's configuration entry.
      const entry = await this.ha.callWS<{ config_entry_id: string | null }>({
        type: "config/entity_registry/get",
        entity_id: entity,
      });
      if (entry.config_entry_id) {
        path += "#config_entry=" + encodeURIComponent(entry.config_entry_id);
      }
    } catch {
      // The integration page is still useful if HA cannot highlight the zone.
    } finally {
      this.busy = false;
    }
    if (!this.isConnected || this.page !== "preview" || this.entity !== entity)
      return;
    this.close();
    window.history.pushState(null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed"));
  }

  private renderPreview() {
    const { preset, zone } = this.zone;
    const admin = this.ha?.user?.is_admin;
    const target = this.source.temperature;
    const setPoint = target == null ? "—" : this.deg(target) + " °C";
    return html`<div class="inside">
        <p class="preview-info">
          ${this.t(
            "In anteprima puoi modificare orari e temperature senza inviare comandi al termostato.",
            "In preview, you can edit times and temperatures without sending commands to the thermostat.",
          )}
        </p>
        <div class="readline">
          <span>${this.t("Sul termostato", "On the thermostat")}</span>
          <span>${this.climate?.state === "off" ? "Off" : setPoint}</span>
        </div>
        <div class="readline">
          <span>${this.t("Da programma", "Scheduled")}</span>
          ${preset === "off" ? nothing : this.tag(preset, false)}
          <span>${this.temp(preset)}</span>
        </div>
        <p class="modenote">
          ${
            admin
              ? this.t(
                  `Per attivare il programma, tocca l’ingranaggio accanto a «${zone}».`,
                  `To activate the schedule, tap the gear next to “${zone}”.`,
                )
              : this.t(
                  "Chiedi a un amministratore di attivare il programma per questa zona.",
                  "Ask an administrator to activate the schedule for this zone.",
                )
          }
        </p>
      </div>
      ${
        admin
          ? html`<div class="foot">
              <button ?disabled=${this.busy} @click=${this.openSettings}>
                ${this.t("Vai alle impostazioni", "Go to settings")}${icon("right")}
              </button>
            </div>`
          : nothing
      }`;
  }

  private renderModes() {
    const active = this.page === "manual" ? "manual" : this.zone.mode;
    const select = (mode: Mode) => {
      if (mode === this.zone.mode) return this.close();
      if (mode === "manual") return this.go("manual");
      return this.send("set_mode", { mode });
    };
    return html`<div
      class="inside modes"
      role="group"
      aria-label=${this.t("Modalità", "Mode")}
    >
      ${(Object.keys(modeIcons) as Mode[]).map(
        (mode) =>
          html`<button
            class="modepick"
            aria-pressed=${active === mode}
            ?disabled=${this.busy || (mode === "manual" && !this.online)}
            @click=${() => select(mode)}
          >
            ${icon(modeIcons[mode])}${this.modeName(mode)}
          </button>`,
      )}
    </div>`;
  }

  private renderManual() {
    const [next, one, two, four, hold] = this.durations;
    return html`<div class="inside">
      <div class="heading">
        <strong>${this.t("Durata", "Duration")}</strong>
      </div>
      <div class="durations">
        ${[next, hold, one, two, four].map(
          ({ key, name, end }) =>
            html`<button
              ?disabled=${this.busy || !this.online || (key === "next" && !end)}
              @click=${() => this.chooseDuration(key)}
            >
              <span
                >${name}${key === "next" && end ? html` <b>– ${this.endTime(end)}</b>` : nothing}</span
              >
            </button>`,
        )}
      </div>
    </div>`;
  }

  private renderLevels() {
    const { t1, t2, t3 } = this.levels;
    return html`<div class="inside">
        ${(["t1", "t2", "t3"] as const).map(
          (level) =>
            html`<div class="pref">
              ${this.tag(level)}
              ${this.stepper(this.levels[level], (v) => {
                this.levels[level] = v;
                this.requestUpdate();
              })}
            </div>`,
        )}
      </div>
      ${this.save(() => this.send("set_program", { levels: { t1, t2, t3 } }), this.t("Salva temperature", "Save temperatures"))}`;
  }

  private renderWeek() {
    const today = this.today.day;
    return html`<div class="inside">
      <div class="weektime">
        ${["00", "06", "12", "18", "24"].map((hour) => html`<span>${hour}</span>`)}
      </div>
      ${this.zone.week.map(
        (d, i) =>
          html`<button
            class="line"
            aria-label=${this.days[i]}
            aria-current=${i === today ? "date" : nothing}
            @click=${() => {
              this.day = i;
              this.draft = { ...d };
              this.go("day");
            }}
          >
            <span class="day ${i === today ? "today" : ""}"
              >${this.days[i]}</span
            >${strip(d, i, this.today, (p) => this.temp(p), false)}${icon("right")}
          </button>`,
      )}
      <div class="key">${presets.map((p) => this.tag(p, false))}</div>
    </div>`;
  }

  private renderDay() {
    const day = this.draft;
    return html`<div class="inside">
        <div class="rail">
          ${strip(day, this.day, this.today, (p) => this.temp(p))}
        </div>
        <div class="slots">
          ${blocks(day).map(
            ({ start, preset }, index) =>
              html`<div class="line">
                <select
                  class="field"
                  aria-label=${this.t("Inizio", "Start")}
                  ?disabled=${index === 0}
                  @change=${(e: Event) => {
                    delete day[start];
                    day[(e.target as HTMLSelectElement).value] = preset;
                    this.requestUpdate();
                  }}
                >
                  ${times.filter((t) => !(t in day) || t === start).map((t) => html`<option ?selected=${t === start} value=${t}>${t}</option>`)}
                </select>
                <select
                  class="field"
                  aria-label=${this.t("Livello", "Preset")}
                  @change=${(e: Event) => {
                    day[start] = (e.target as HTMLSelectElement)
                      .value as Preset;
                    this.requestUpdate();
                  }}
                >
                  ${presets.map((p) => html`<option ?selected=${p === preset} value=${p}>${p === "off" ? "Off" : p.toUpperCase() + " · " + this.temp(p)}</option>`)}
                </select>
                <button
                  class="round"
                  aria-label=${this.t("Rimuovi fascia", "Delete period")}
                  ?disabled=${index === 0}
                  @click=${() => {
                    delete day[start];
                    this.requestUpdate();
                  }}
                >
                  ${icon("close")}
                </button>
              </div>`,
          )}
        </div>
        <button
          class="line action"
          ?disabled=${Object.keys(day).length === 48}
          @click=${() => this.addBlock(day)}
        >
          ${icon("add")}${this.t("Aggiungi fascia", "Add period")}
        </button>
        <button
          class="line action"
          @click=${() => {
            this.draft = { ...this.zone.week[(this.day + 6) % 7] };
            this.requestUpdate();
          }}
        >
          ${icon("copy")}${this.t("Copia dal giorno prima", "Copy previous day")}
        </button>
      </div>
      <div class="foot">
        <button
          @click=${() => {
            this.selected.clear();
            this.go("copy");
          }}
        >
          ${icon("copy")}${this.t("Copia in…", "Copy to…")}
        </button>
        <button
          class="solid"
          ?disabled=${this.busy}
          @click=${() => this.saveDay()}
        >
          ${this.t("Salva giornata", "Save day")}
        </button>
      </div>`;
  }

  private renderCopy() {
    return html`<div class="inside checks">
        ${this.days.map((d, i) =>
          i === this.day
            ? nothing
            : html`<label class="line"
                ><input
                  type="checkbox"
                  .checked=${this.selected.has(i)}
                  @change=${() => {
                    if (this.selected.has(i)) this.selected.delete(i);
                    else this.selected.add(i);
                    this.requestUpdate();
                  }}
                />${d}</label
              >`,
        )}
      </div>
      <div class="foot">
        <button @click=${() => this.go("day")}>
          ${this.t("Annulla", "Cancel")}
        </button>
        <button
          class="solid"
          ?disabled=${this.busy || this.selected.size === 0}
          @click=${() => this.saveDay(this.selected)}
        >
          ${this.t("Salva e copia", "Save and copy")}
        </button>
      </div>`;
  }

  private saveDay(copies = new Set<number>()) {
    const week = this.zone.week.map((day, i) =>
      i === this.day || copies.has(i) ? this.draft : day,
    );
    return this.send("set_program", { week });
  }

  private addBlock(day: Day) {
    const longest = blocks(day).sort((a, b) => b.size - a.size)[0];
    const middle =
      times[times.indexOf(longest.start) + Math.floor(longest.size / 2)];
    day[middle] = longest.preset === "t2" ? "t3" : "t2";
    this.requestUpdate();
  }
}

if (!customElements.get(element)) {
  customElements.define(element + "-editor", CronoEditor);
  customElements.define(element, CronoCard);
  const registry = window as Window & {
    customCards?: Record<string, unknown>[];
  };
  (registry.customCards ??= []).push({
    type: element,
    name: "Crono Thermostat",
    description: "Weekly climate schedule · Cronotermostato settimanale",
    preview: true,
  });
}
