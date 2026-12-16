import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

let browser;
before(async () => {
  browser = await chromium.launch({ channel: "chrome" });
});
after(async () => {
  await browser?.close();
});

async function dashboard(t, options = {}) {
  const page = await browser.newPage({
    offline: true,
    viewport: { width: 390, height: 820 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  page.setDefaultTimeout(5000);
  await page.addScriptTag({
    type: "module",
    path: fileURLToPath(
      new URL(
        "../../custom_components/crono_thermostat/frontend/crono-thermostat-card.js",
        import.meta.url,
      ),
    ),
  });
  await page.evaluate(
    async ({
      control = true,
      step = 0.5,
      low = 5,
      high = 30,
      delay = false,
    }) => {
      await customElements.whenDefined("crono-thermostat-card");
      const card = document.createElement("crono-thermostat-card");
      card.setConfig({ entity: "sensor.crono" });
      window.calls = [];
      const zone = {
        mode: "program",
        control,
        zone: "Camera",
        target: 19,
        preset: "t2",
        until: null,
        crono_source: "climate.test",
        week: Array.from({ length: 7 }, () => ({
          "00:00": "t2",
          "07:00": "t3",
          "21:00": "t1",
        })),
        levels: { t1: 17, t2: 19, t3: 20.5, away: 12 },
      };
      const source = {
        min_temp: low,
        max_temp: high,
        current_temperature: 18,
        temperature: 19,
        target_temp_step: step,
        hvac_action: "idle",
      };
      async function callService(domain, service, data) {
        window.calls.push({ domain, service, ...structuredClone(data) });
        if (delay && window.calls.length === 1)
          await new Promise((resolve) => {
            window.finish = resolve;
          });
        if (service === "set_mode") {
          zone.mode = data.mode;
          zone.target =
            data.mode === "off"
              ? null
              : data.mode === "away"
                ? zone.levels.away
                : (data.temperature ?? 19);
          source.temperature = zone.target;
          if (data.duration !== "keep")
            zone.until =
              data.duration === "1"
                ? new Date(Date.now() + 3600000).toISOString()
                : null;
        }
        refresh();
      }
      function refresh() {
        card.hass = {
          language: "it",
          config: { time_zone: "Europe/Rome" },
          user: { is_admin: true },
          states: {
            "sensor.crono": {
              state: zone.mode,
              attributes: structuredClone(zone),
            },
            "climate.test": {
              state: zone.mode === "off" ? "off" : "heat",
              attributes: structuredClone(source),
            },
          },
          callService,
        };
      }
      refresh();
      document.body.append(card);
    },
    options,
  );
  const button = (name) => page.getByRole("button", { name, exact: true });
  const click = (name) => button(name).click();
  const last = () => page.evaluate(() => window.calls.at(-1));
  return { page, button, click, last };
}

test("a boost starts once and a second tap keeps its deadline", async (t) => {
  const { page, click, last } = await dashboard(t);
  await click("Alza");
  assert.deepEqual(await last(), {
    domain: "crono_thermostat",
    service: "set_mode",
    climate: "climate.test",
    mode: "manual",
    duration: "1",
    temperature: 19.5,
  });
  await click("Alza");
  assert.equal((await last()).duration, "keep");
  assert.equal((await last()).temperature, 20);
  assert.match(await page.locator(".state").innerText(), /In attesa/);
  await page.locator(".when").click();
  await page.locator("button.opt").filter({ hasText: "2 ore" }).click();
  await click("Applica");
  assert.equal((await last()).duration, "2");
  await click("Riprendi");
  assert.equal((await last()).mode, "program");
});

test("rapid taps coalesce while HA is still processing the first request", async (t) => {
  const { page, click } = await dashboard(t, { delay: true });
  for (let n = 0; n < 3; n++) await click("Alza");
  await page.evaluate(() => window.finish());
  await page.waitForFunction(() => window.calls.length === 2);
  assert.deepEqual(
    await page.evaluate(() =>
      window.calls.map((c) => [c.temperature, c.duration]),
    ),
    [
      [19.5, "1"],
      [20.5, "keep"],
    ],
  );
});

test("Away and Off have no temperature buttons and can be resumed", async (t) => {
  const { page, button, click, last } = await dashboard(t);
  for (const [label, mode] of [
    ["Assente", "away"],
    ["Off", "off"],
  ]) {
    await page.locator("ha-card .mode").click();
    await page.locator(".modepick").filter({ hasText: label }).click();
    assert.equal((await last()).mode, mode);
    assert.equal(await button("Alza").count(), 0);
    assert.equal(await button("Abbassa").count(), 0);
    await click("Riprendi");
  }
});

test("editing Monday and copying to Tuesday leaves Wednesday alone", async (t) => {
  const { page, click, last } = await dashboard(t);
  await page.locator(".chartbtn").click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Programma" })
    .click();
  await click("Lunedì");
  await page.locator('select[aria-label="Livello"]').nth(1).selectOption("off");
  await click("Copia in…");
  await page.locator("label").filter({ hasText: "Martedì" }).click();
  await click("Copia");
  assert.equal(await last(), undefined);
  await click("Salva");
  const { week } = await last();
  assert.equal(week[0]["07:00"], "off");
  assert.deepEqual(week[0], week[1]);
  assert.equal(week[2]["07:00"], "t3");
});

for (const [step, low, high, buttonName, expected] of [
  [1, 5, 30, "Alza", 21],
  [1, 5, 30, "Abbassa", 20],
  [0.5, 5, 30, "Alza", 21],
  [0.1, 5, 30, "Abbassa", 20.4],
  [0.5, 5.2, 21.1, "Alza", 20.7],
]) {
  test(
    "Preview: Comfort 20.5, " +
      buttonName +
      " with step " +
      step +
      " from " +
      low +
      " gives " +
      expected,
    async (t) => {
      const { page, button, click, last } = await dashboard(t, {
        control: false,
        step,
        low,
        high,
      });
      assert.equal(await button("Alza").count(), 0);
      await page.locator(".chartbtn").click();
      await click("Temperature");
      const control = page
        .locator(".pref")
        .nth(2)
        .getByRole("button", { name: buttonName });
      await control.click();
      if (high === 21.1) assert(await control.isDisabled());
      await click("Salva");
      assert.equal((await last()).service, "set_program");
      assert.equal((await last()).levels.t3, expected);
    },
  );
}
