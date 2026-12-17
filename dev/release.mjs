import { readFileSync, writeFileSync } from "node:fs";
import { Plugin } from "release-it";
import semver from "semver";

const file = "custom_components/crono_thermostat/manifest.json";

// Only the increment calculation uses SemVer. HA and Git share the compact spelling.
function asSemver(version) {
  const match = /^(\d+\.\d+\.\d+)(?:(b|rc)(\d+))?$/.exec(version);
  if (!match) throw new Error("Invalid Crono version: " + version);
  const [, base, stage, number] = match;
  const normalized = stage
    ? base + (stage === "b" ? "-beta." : "-rc.") + number
    : base;
  if (!semver.valid(normalized))
    throw new Error("Invalid Crono version: " + version);
  return normalized;
}

export function nextVersion(current, increment, stage) {
  const latest = asSemver(current);
  if (stage && !["beta", "rc"].includes(stage))
    throw new Error("Use beta or rc");
  if (increment === "current") {
    if (!semver.prerelease(latest))
      throw new Error("Choose patch, minor or major to start a new release");
    increment = stage ? "prerelease" : "patch";
  }
  if (
    increment &&
    !["patch", "minor", "major", "prerelease"].includes(increment)
  )
    throw new Error("Choose patch, minor, major, current or prerelease");
  let kind = increment || "prerelease";
  if (stage && kind !== "prerelease") kind = "pre" + kind;
  const id = stage || semver.prerelease(latest)?.[0] || "beta";
  const next = semver.inc(latest, kind, id, "1");
  if (!next || !semver.gt(next, latest))
    throw new Error("Version must increase");
  return next.replace("-beta.", "b").replace("-rc.", "rc");
}

export default class CronoRelease extends Plugin {
  static disablePlugin() {
    return "version";
  }

  getName() {
    return "Crono Thermostat";
  }

  getLatestVersion() {
    const version = JSON.parse(readFileSync(file, "utf8")).version;
    asSemver(version);
    return version;
  }

  getIncrement({ increment }) {
    return increment;
  }

  getIncrementedVersionCI({
    latestVersion,
    increment,
    isPreRelease,
    preReleaseId,
  }) {
    if (increment || isPreRelease)
      return nextVersion(
        latestVersion,
        increment,
        isPreRelease ? preReleaseId || "beta" : undefined,
      );
    if (this.config.isCI) throw new Error("Specify a release increment in CI");
  }

  getIncrementedVersion({ latestVersion }) {
    const pre = semver.prerelease(asSemver(latestVersion));
    const choices = new Map();
    function add(label, increment, stage) {
      const value = nextVersion(latestVersion, increment, stage);
      if (!choices.has(value))
        choices.set(value, { name: label + " (" + value + ")", value });
    }
    if (pre?.[0] !== "rc") add("beta", undefined, "beta");
    add("rc", undefined, "rc");
    add(pre ? "stable" : "patch", "patch");
    add("minor", "minor");
    add("major", "major");
    this.registerPrompts({
      next: {
        type: "list",
        message: () => "Select the next Crono version",
        choices: () => [...choices.values()],
      },
    });
    return this.showPrompt({ prompt: "next", task: (value) => value });
  }

  bump(version) {
    if (!semver.gt(asSemver(version), asSemver(this.getLatestVersion())))
      throw new Error("Version must increase");
    this.config.setContext({ cronoVersion: version });
    if (this.config.isDryRun) return;
    // Preserve the formatting of all other manifest fields.
    const source = readFileSync(file, "utf8");
    writeFileSync(
      file,
      source.replace(
        /("version"\s*:\s*")[^"]+/,
        (_, prefix) => prefix + version,
      ),
    );
  }
}
