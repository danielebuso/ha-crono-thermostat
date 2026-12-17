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
      delayCall = 0,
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
        if (window.calls.length === delayCall)
          await new Promise((resolve) => {
            window.finish = resolve;
          });
        if (service === "set_mode") {
          const changed = data.temperature !== zone.target;
          zone.mode = data.mode;
          zone.target =
            data.mode === "off"
              ? null
              : data.mode === "away"
                ? zone.levels.away
                : (data.temperature ?? 19);
          source.temperature = zone.target;
          if (data.duration !== "adjust") zone.duration = data.duration;
          if (data.duration === "auto" || (changed && zone.duration === "auto"))
            zone.until = new Date(Date.now() + 3600000).toISOString();
          else if (["1", "2", "4"].includes(data.duration))
            zone.until = new Date(
              Date.now() + Number(data.duration) * 3600000,
            ).toISOString();
          else if (data.mode !== "manual" || data.duration === "hold")
            zone.until = null;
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
      window.reportTemperature = (temperature, until = zone.until) => {
        source.temperature = temperature;
        zone.target = temperature;
        zone.until = until;
        refresh();
      };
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

test("the card distinguishes a default hold from an explicit one-hour choice", async (t) => {
  const { page, click, last } = await dashboard(t);
  await page.clock.setFixedTime(new Date("2026-01-05T16:00:00Z"));
  await click("Alza");
  assert.deepEqual(await last(), {
    domain: "crono_thermostat",
    service: "set_mode",
    climate: "climate.test",
    mode: "manual",
    duration: "auto",
    temperature: 19.5,
  });
  const until = page.locator(".when");
  assert.match(await until.innerText(), /18:00/);
  await page.clock.setFixedTime(new Date("2026-01-05T16:55:00Z"));
  await click("Alza");
  assert.equal((await last()).duration, "adjust");
  assert.equal((await last()).temperature, 20);
  assert.match(await until.innerText(), /18:55/);
  assert.match(await page.locator(".state").innerText(), /In attesa/);
  await until.click();
  await page.locator("button.opt").filter({ hasText: "1 ora" }).click();
  await click("Applica");
  assert.equal((await last()).duration, "1");
  await page.clock.setFixedTime(new Date("2026-01-05T17:10:00Z"));
  await click("Abbassa");
  assert.equal((await last()).duration, "adjust");
  assert.match(await until.innerText(), /18:55/);
  await click("Riprendi");
  assert.equal((await last()).mode, "program");
});

test("the manual dialog follows the same timer until a duration is chosen", async (t) => {
  const { page, click, last } = await dashboard(t);
  await page.clock.setFixedTime(new Date("2026-01-05T16:00:00Z"));
  await page.locator("ha-card .mode").click();
  await page.locator(".modepick").filter({ hasText: "Manuale" }).click();
  assert.equal((await last()).duration, "auto");
  await page.clock.setFixedTime(new Date("2026-01-05T16:05:00Z"));
  const until = page.locator(".when");
  const selected = page.locator('.opt[aria-pressed="true"]');
  const dialog = page.getByRole("dialog");
  await until.click();
  assert.equal(await selected.innerText(), "Fino alle 18:00");
  await dialog.getByRole("button", { name: "Alza" }).click();
  assert.equal(await selected.innerText(), "Fino alle 18:05");
  assert.match(await until.innerText(), /18:00/);
  await dialog.getByRole("button", { name: "Abbassa" }).click();
  assert.equal(await selected.innerText(), "Fino alle 18:00");
  await dialog.getByRole("button", { name: "Alza" }).click();
  await click("Applica");
  assert.equal((await last()).duration, "adjust");
  assert.match(await until.innerText(), /18:05/);
  await until.click();
  await click("2 ore");
  await click("Applica");
  assert.equal((await last()).duration, "2");
  assert.match(await until.innerText(), /19:05/);
  await page.clock.setFixedTime(new Date("2026-01-05T16:10:00Z"));
  await until.click();
  await dialog.getByRole("button", { name: "Abbassa" }).click();
  assert.equal(await selected.innerText(), "Fino alle 19:05");
});

test("changing only the duration keeps the latest thermostat temperature", async (t) => {
  const { page, click, last } = await dashboard(t);
  await page.clock.setFixedTime(new Date("2026-01-05T16:00:00Z"));
  await click("Alza");
  await page.locator(".when").click();
  await click("2 ore");
  await page.clock.setFixedTime(new Date("2026-01-05T16:05:00Z"));
  await page.evaluate(() =>
    window.reportTemperature(21.5, "2026-01-05T17:05:00Z"),
  );
  assert.equal(await page.locator("dialog .temp").innerText(), "21,5°C");
  assert.equal(await page.evaluate(() => window.calls.length), 1);
  await click("Applica");
  assert.equal((await last()).temperature, 21.5);
  assert.equal((await last()).duration, "2");
});

test("a thermostat update preserves a temperature edited in the open dialog", async (t) => {
  const { page, click, last } = await dashboard(t);
  await click("Alza");
  const until = page.locator(".when");
  await until.click();
  await page.getByRole("dialog").getByRole("button", { name: "Alza" }).click();
  await page.evaluate(() => window.reportTemperature(21.5));
  assert.equal(await page.locator("dialog .temp").innerText(), "20,0°C");
  await click("Applica");
  assert.equal((await last()).temperature, 20);
  assert.equal((await last()).duration, "adjust");

  await until.click();
  await page.evaluate(() => window.reportTemperature(22));
  assert.equal(await page.locator("dialog .temp").innerText(), "22,0°C");
});

test("the manual preview can cross midnight without changing the saved hold", async (t) => {
  const { page, click } = await dashboard(t);
  await page.clock.setFixedTime(new Date("2026-01-05T21:55:00Z"));
  await click("Alza");
  await page.clock.setFixedTime(new Date("2026-01-05T22:05:00Z"));
  const until = page.locator(".when");
  await until.click();
  await page.getByRole("dialog").getByRole("button", { name: "Alza" }).click();
  assert.equal(
    await page.locator('.opt[aria-pressed="true"]').innerText(),
    "Fino a domani 00:05",
  );
  await click("Annulla");
  assert.match(await until.innerText(), /23:55/);
  assert.equal(await page.evaluate(() => window.calls.length), 1);
});

for (const delayCall of [1, 2]) {
  const action = delayCall === 1 ? "starting" : "renewing";
  test(`rapid taps coalesce while ${action} a hold`, async (t) => {
    const { page, click } = await dashboard(t, { delayCall });
    if (delayCall === 2) {
      await page.clock.setFixedTime(new Date("2026-01-05T16:00:00Z"));
      await click("Alza");
      await page.clock.setFixedTime(new Date("2026-01-05T16:05:00Z"));
    }
    for (let n = 0; n < 3; n++) await click("Alza");
    await page.evaluate(() => window.finish());
    await page.waitForFunction(
      (count) => window.calls.length === count,
      delayCall + 1,
    );
    assert.deepEqual(
      await page.evaluate(() =>
        window.calls.map((c) => [c.temperature, c.duration]),
      ),
      delayCall === 1
        ? [
            [19.5, "auto"],
            [20.5, "adjust"],
          ]
        : [
            [19.5, "auto"],
            [20, "adjust"],
            [21, "adjust"],
          ],
    );
  });
}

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
