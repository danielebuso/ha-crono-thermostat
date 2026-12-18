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
    hasTouch: options.hasTouch ?? false,
    viewport: { width: options.width ?? 390, height: 820 },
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
      language = "it",
      nextChange = "2026-01-05T20:00:00Z",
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
        next_change: nextChange,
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
          else if (data.duration === "next") zone.until = zone.next_change;
          else if (data.mode !== "manual" || data.duration === "hold")
            zone.until = null;
        }
        refresh();
      }
      function refresh() {
        card.hass = {
          language,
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
  await page.getByRole("menuitemradio", { name: /1 ora/ }).click();
  assert.equal((await last()).duration, "1");
  await page.clock.setFixedTime(new Date("2026-01-05T17:10:00Z"));
  await click("Abbassa");
  assert.equal((await last()).duration, "adjust");
  assert.match(await until.innerText(), /18:55/);
  await click("Riprendi");
  assert.equal((await last()).mode, "program");
});

test("Manual waits for a duration and starts without a confirmation step", async (t) => {
  const { page, click, last } = await dashboard(t);
  await page.clock.setFixedTime(new Date("2026-01-05T16:00:00Z"));
  await click("Programma");
  const dialog = page.getByRole("dialog");
  assert.equal(await dialog.locator(".modepick").count(), 4);
  assert.equal(await dialog.locator(".period").count(), 3);
  await click("Manuale");
  assert.equal(await dialog.locator(".period, .steps").count(), 0);
  assert.equal(await dialog.locator(".durations button").count(), 5);
  assert.equal(await last(), undefined);
  await click("Prossima fascia – 21:00");
  assert.equal((await last()).duration, "next");
  assert.equal((await last()).temperature, 19);
  assert.equal(await dialog.isVisible(), false);
  assert.match(await page.locator(".when").innerText(), /21:00/);
  await click("Manuale");
  assert.equal(await dialog.locator(".durations, .period").count(), 0);
  await click("Programma");
  assert.equal((await last()).mode, "program");
});

test("the duration menu uses the next schedule change and the latest thermostat target", async (t) => {
  const { page, click, last } = await dashboard(t);
  await page.clock.setFixedTime(new Date("2026-01-05T16:00:00Z"));
  await click("Alza");
  await page.locator(".when").click();
  assert.equal(await page.getByRole("dialog").count(), 0);
  const menu = page.getByRole("menu");
  assert.match(await menu.innerText(), /21:00/);
  await page.evaluate(() =>
    window.reportTemperature(21.5, "2026-01-05T17:05:00Z"),
  );
  assert.equal(await page.evaluate(() => window.calls.length), 1);
  await menu.getByRole("menuitemradio", { name: /2 ore/ }).click();
  assert.equal((await last()).temperature, 21.5);
  assert.equal((await last()).duration, "2");
  assert.equal(await menu.isVisible(), false);
  assert.match(await page.locator(".when").innerText(), /19:00/);
});

test("without another period the menu skips Next and supports indefinite holds", async (t) => {
  const { page, click, last } = await dashboard(t, {
    nextChange: null,
    language: "en",
  });
  await page.clock.setFixedTime(new Date("2026-01-05T16:00:00Z"));
  await click("Schedule");
  await click("Manual");
  assert(await page.getByRole("button", { name: "Next period" }).isDisabled());
  await click("1 hour");
  await page.locator(".when").click();
  assert(
    await page.getByRole("menuitemradio", { name: "Next period" }).isDisabled(),
  );
  await page
    .locator('[role="menuitemradio"][aria-checked="true"]:focus')
    .waitFor();
  await page.keyboard.press("End");
  assert.equal(
    await page.locator('[role="menuitemradio"]:focus span').innerText(),
    "Until resumed",
  );
  await page.keyboard.press("Enter");
  assert.equal((await last()).duration, "hold");
  assert.match(await page.locator(".when").innerText(), /Until resumed/);
});

test("duration previews cross midnight and Escape leaves the hold unchanged", async (t) => {
  const { page, click } = await dashboard(t);
  await page.clock.setFixedTime(new Date("2026-01-05T21:55:00Z"));
  await click("Alza");
  await page.clock.setFixedTime(new Date("2026-01-05T22:05:00Z"));
  const until = page.locator(".when");
  await until.click();
  const menu = page.getByRole("menu");
  assert.match(await menu.innerText(), /Domani 00:05/);
  await page.keyboard.press("Escape");
  assert.equal(await menu.isVisible(), false);
  assert.match(await until.innerText(), /23:55/);
  assert.equal(await page.evaluate(() => window.calls.length), 1);
});

test("the room temperature lines up with the target control", async (t) => {
  const { page } = await dashboard(t);
  const label = await page.locator(".ambient .sub").boundingBox();
  const room = await page.locator(".ambient .value").boundingBox();
  const target = await page.locator(".meter .steps").boundingBox();
  const center = room.y + room.height / 2;

  assert(label.y + label.height <= room.y);
  assert(center >= target.y && center <= target.y + target.height);
});

test("the temperature buttons respond at both edges of the control", async (t) => {
  const { page, last } = await dashboard(t, { hasTouch: true });
  const control = page.locator(".meter .steps");
  const { width, height } = await control.boundingBox();
  assert.equal(height, 52);
  for (const y of [2, height - 2]) {
    await control.tap({ position: { x: width - 24, y } });
    assert.equal((await last()).temperature, 19.5);
    await control.tap({ position: { x: 24, y } });
    assert.equal((await last()).temperature, 19);
  }
});

test("the compact chart keeps three distinct levels below the mode selector", async (t) => {
  const { page } = await dashboard(t);
  const heights = await page
    .locator(".bars .bar")
    .evaluateAll((bars) =>
      [...new Set(bars.map((bar) => bar.offsetHeight))].sort((a, b) => a - b),
    );
  assert.deepEqual(heights, [19, 38, 57]);
  const mode = await page.locator("ha-card .mode").boundingBox();
  const chart = await page.locator(".chartbtn").boundingBox();
  assert.equal(chart.height, 93);
  assert(chart.y >= mode.y + mode.height);
});

for (const width of [320, 480, 1024]) {
  test(`all modes keep the card height and allow schedule edits at ${width}px`, async (t) => {
    const { page, click, last } = await dashboard(t, { width });
    const card = page.locator("ha-card");
    const { height } = await card.boundingBox();
    await click("Alza");
    for (const mode of ["Manuale", "Assente", "Off"]) {
      if (mode !== "Manuale") {
        await card.locator(".mode").click();
        await click(mode);
      }
      assert.equal((await card.boundingBox()).height, height);
      assert(await card.evaluate((el) => el.scrollWidth <= el.clientWidth));
      await card.locator(".chartbtn").click({ position: { x: 12, y: 12 } });
      const dialog = page.getByRole("dialog");
      assert.equal(await dialog.locator(".period").count(), 3);
      assert.equal(await dialog.locator(".modepick").count(), 0);
      assert(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth));
      await click("Temperature");
      assert.equal(await dialog.locator(".pref").count(), 3);
      await click("Indietro");
      await click("Modifica programma");
      await click("Lunedì");
      await click("Aggiungi fascia");
      await click("Salva giornata");
      assert.equal((await last()).service, "set_program");
      assert.equal(Object.keys((await last()).week[0]).length, 4);
      assert.equal((await card.locator(".mode").innerText()).trim(), mode);
    }
    assert.equal(
      await page.evaluate(
        () => window.calls.filter((c) => c.service === "set_mode").length,
      ),
      3,
    );
  });
}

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

test("back from a day discards edits in the week view as well", async (t) => {
  const { page, click, button, last } = await dashboard(t);
  await page.locator(".chartbtn").click();
  await click("Modifica programma");
  await click("Lunedì");
  await click("Aggiungi fascia");
  assert.equal(await page.locator(".slots .line").count(), 4);
  await click("Indietro");
  assert.equal(await button("Lunedì").locator(".strip span").count(), 3);
  await click("Lunedì");
  assert.equal(await page.locator(".slots .line").count(), 3);
  assert.equal(await last(), undefined);
});

test("editing Monday and copying to Tuesday leaves Wednesday alone", async (t) => {
  const { page, click, last } = await dashboard(t);
  await page.locator(".chartbtn").click();
  await click("Modifica programma");
  assert.equal(await page.locator("dialog .needle").count(), 1);
  await click("Lunedì");
  await page.locator('select[aria-label="Livello"]').nth(1).selectOption("off");
  await click("Copia in…");
  await page.locator("label").filter({ hasText: "Martedì" }).click();
  assert.equal(await last(), undefined);
  await click("Salva e copia");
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
      await click("Salva temperature");
      assert.equal((await last()).service, "set_program");
      assert.deepEqual(Object.keys((await last()).levels), ["t1", "t2", "t3"]);
      assert.equal((await last()).levels.t3, expected);
    },
  );
}
