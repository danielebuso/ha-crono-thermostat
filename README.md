<!-- ha-marketplace:exclude-start -->
<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="custom_components/crono_thermostat/brand/dark_icon.png">
    <img src="custom_components/crono_thermostat/brand/icon.png" width="88" height="88" alt="">
  </picture><br>
  Crono Thermostat
</h1>
<!-- ha-marketplace:exclude-end -->

<p align="center">A weekly heating schedule for each room, using the thermostats you already have in Home Assistant.</p>

<!-- ha-marketplace:exclude-start -->
<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=danielebuso&amp;repository=ha-crono-thermostat&amp;category=integration"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" width="255" height="40" alt="Open Crono Thermostat in the Home Assistant Marketplace"></a>
</p>

<p align="center">
  <a href="docs/it.md">🇮🇹 Italiano</a> &nbsp;·&nbsp;
  <a href="dev/README.md">🛠️ Local development</a>
</p>

<p align="center">
  <a href="https://github.com/danielebuso/ha-crono-thermostat/actions/workflows/checks.yml"><img src="https://github.com/danielebuso/ha-crono-thermostat/actions/workflows/checks.yml/badge.svg?branch=main&amp;event=push" alt="Build and tests"></a>&nbsp;<a href="https://github.com/danielebuso/ha-crono-thermostat/releases"><img src="https://img.shields.io/github/v/release/danielebuso/ha-crono-thermostat?include_prereleases&amp;label=release" alt="Latest release, including pre-releases"></a>
  <a href="dev/README.md#build-and-test"><img src="https://img.shields.io/badge/dynamic/xml?url=https%3A%2F%2Fgithub.com%2Fdanielebuso%2Fha-crono-thermostat%2Freleases%2Flatest%2Fdownload%2Fcoverage.svg&amp;query=(%2F%2F*%5Blocal-name()%3D%22text%22%5D)%5Blast()%5D&amp;label=coverage&amp;color=238636" alt="Python test coverage of the latest stable release"></a>&nbsp;<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-087eb4" alt="MIT license"></a>
</p>
<!-- ha-marketplace:exclude-end -->

<picture>
  <source media="(max-width: 600px)" srcset="docs/media/boost-mobile.gif">
  <img src="docs/media/boost.gif" alt="Two taps raise the living room target from 19 to 20 °C. Tapping the arrow resumes the schedule. The bedroom stays at 17 °C.">
</picture>

Two taps on **+** raise the living room target from 19 to 20 °C. The bedroom stays at 17 °C.

In **Schedule** mode, tap **+** or **−** to change the temperature for one hour. Each adjustment restarts the hour. Tap **Until…** to choose a different duration or the arrow beside it to resume the schedule.

## Weekly schedule

Tap the chart in any mode to see today’s schedule. You can edit the week and temperatures while the schedule is paused. Under **Temperatures**, set **Night**, **Day** and **Comfort** for the room. If you change **Comfort** from 20.5 to 21 °C, the new temperature applies to every orange block in that room.

<picture>
  <source media="(max-width: 600px)" srcset="docs/media/week.png">
  <img src="docs/media/schedule.png" alt="Today’s heating periods, the weekly schedule and the Night, Day and Comfort temperatures.">
</picture>

Under **Schedule**, pick a day. The first period starts at midnight. Add periods in 30-minute steps and assign a temperature or **Off** to each one. Tap **Save day**. To use the same hours Monday through Friday, set up Monday, tap **Copy to…**, select the other four days and tap **Save and copy**.

To pause the schedule, tap the mode below the target temperature and choose **Away** or **Off**. Tap **Resume** to return to the schedule.

- **Away** holds 16 °C in new zones, adjusted to the thermostat’s limits. Existing zones keep their saved temperature. To change it, go to **Settings → Devices & services → Crono Thermostat** and tap the gear next to the zone.
- **Off** switches heating off. Frost protection depends on your heating system.

Home Assistant runs the schedule in its own time zone, even when the dashboard is closed. Crono sets the target temperature and switches the thermostat between `heat` and `off` as needed. The thermostat decides when to heat. If it reports its activity, the card shows **Heating** or **Idle**.

## Compatibility

- Home Assistant 2026.12.1 or later, set to °C.
- A thermostat registered as a `climate` entity with one adjustable target temperature and support for `heat` and `off`.

Crono supports heating only. You can set it up from the dashboard and integration settings without YAML, helpers or automations.

<!-- ha-marketplace:exclude-start -->
## Install

1. [Open Crono Thermostat in the Marketplace](https://my.home-assistant.io/redirect/marketplace_repository/?owner=danielebuso&repository=ha-crono-thermostat&category=integration) and add it as an **Integration**. Connect GitHub if prompted. You can also use **Settings → Marketplace → Add from link** with `https://github.com/danielebuso/ha-crono-thermostat`.
2. Select **Install**, restart Home Assistant and reload the dashboard. The card is included.

<details>
<summary>Manual installation or update</summary>

Download `crono-thermostat-<version>.zip` from [Releases](https://github.com/danielebuso/ha-crono-thermostat/releases) and extract it into your Home Assistant configuration directory. Check that `custom_components/crono_thermostat/manifest.json` exists. The Marketplace uses the `crono_thermostat.zip` archive.

For an update, replace the integration directory. Restart Home Assistant and reload the dashboard. Your rooms, schedules and cards stay in place.

</details>
<!-- ha-marketplace:exclude-end -->

## Set up the first room

1. Open **Settings → Devices & services → Add integration** and search for **Crono Thermostat**. Select a thermostat. Leave the zone name blank to use the thermostat’s name.
2. Edit the dashboard, add the **Crono Thermostat** card and select the zone. If the card is missing, reload the page.
3. Tap **Preview** to compare the thermostat’s current setting with the scheduled temperature. You can edit the schedule and temperatures without sending commands to the thermostat.
4. Check for other schedules or automations that control the same thermostat. With an administrator account, open **Preview → Go to settings**, tap the gear next to the zone and select **Enable thermostat control**.

**Crono applies the current period immediately.** This can turn heating on or off. Repeat these steps for each room.

## Kiosk Satellite

On a wall tablet, install the [Crono Thermostat Card for Kiosk Satellite](https://github.com/danielebuso/kiosk-satellite-crono-thermostat#installation) and select the Crono zone sensor for each room. You can adjust the temperature and switch modes on the tablet. To edit the week or presets, tap **Schedule and temperatures** to open Home Assistant.

![Six simulated rooms on a native Kiosk Satellite dashboard](docs/media/kiosk.png)

## Manual changes

**For a quick adjustment**, change the target in **Schedule** mode on the thermostat, its Home Assistant card or the Crono card. Crono resumes the schedule one hour after the last adjustment. If you raise the temperature at 17:00 and lower it at 17:55, the schedule resumes at 18:55.

**To choose when the hold ends**, tap the mode below the target, then **Manual**. Choose **Next period**, **Until resumed**, **1 hour**, **2 hours** or **4 hours**. The hold starts as soon as you tap a duration. You can then change the temperature without moving the deadline, even if you chose **1 hour**.

During a hold, tap **Until…** to see the end times and pick a new duration.

The thermostat needs to be in heating mode and report Crono’s previous target before it reports the new setting.

## Turning the thermostat off and on

If you turn the thermostat off during **Schedule** or **Manual**, Crono switches to **Off** and cancels any manual hold. Heating stays off through schedule changes and restarts. A scheduled **Off** period still ends on time.

Turn the thermostat back on to resume the current schedule. During a scheduled **Off** period, Crono starts a one-hour manual hold at the thermostat’s target temperature. If the thermostat doesn’t report a valid target within five seconds, Crono asks it to switch off again.

These rules also apply when an automation switches the thermostat off or on. They don’t apply in **Preview** or **Away**.

## Restarting Home Assistant or disabling control

Home Assistant can’t send scheduled changes while it’s offline. On restart, Crono restores the active mode. If a manual hold expired in the meantime, Crono applies the current period.

If you disable control, the zone returns to **Preview** and the thermostat keeps its last setting.

<!-- ha-marketplace:exclude-start -->
## Automations

Each zone has a sensor with the attributes `control`, `mode`, `target` and `until`. The `next_change` attribute gives the next scheduled change, even during a hold. Pass the thermostat’s original `climate` entity in the `climate` field of either action.

- `crono_thermostat.set_program` saves the weekly schedule, the temperature presets or both. Pass `t1`, `t2` and `t3` in `levels`. Include `away` only if you also want to change the Away temperature.
- `crono_thermostat.set_mode` changes the mode. With `mode: manual` and a `temperature`, use `duration: auto` to start the default one-hour hold. Use `duration: adjust` to change the target using the same rules as the card, or `duration: keep` to leave the deadline unchanged. Both `adjust` and `keep` require an active hold.

## Removal and support

Disable control, then remove the zone from the integration. **This deletes the room’s schedule.** To uninstall Crono, remove the cards and zones first, uninstall the integration and restart Home Assistant.

[Report an issue](https://github.com/danielebuso/ha-crono-thermostat/issues/new?template=bug_report.yml) with your Home Assistant version, Crono version, thermostat integration and steps to reproduce. Remove personal data and credentials from screenshots and logs.

[MIT license](LICENSE) · [Lit license](custom_components/crono_thermostat/frontend/THIRD_PARTY.txt) · [Development and tests](dev/README.md)
<!-- ha-marketplace:exclude-end -->
