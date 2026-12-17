import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { nextVersion } from "../dev/release.mjs";

test("Crono version increments keep the HA spelling", () => {
  assert.equal(nextVersion("0.1.4b3", undefined, "beta"), "0.1.4b4");
  assert.equal(nextVersion("0.1.4b4", undefined, "rc"), "0.1.4rc1");
  assert.equal(nextVersion("0.1.4rc1", undefined, "rc"), "0.1.4rc2");
  assert.equal(nextVersion("0.1.4rc2", "patch"), "0.1.4");
  assert.equal(nextVersion("0.1.4", "patch"), "0.1.5");
  assert.equal(nextVersion("0.1.4", "minor", "beta"), "0.2.0b1");
  assert.equal(nextVersion("0.1.4", "major"), "1.0.0");
  assert.equal(nextVersion("1.1.0b1", "current", "beta"), "1.1.0b2");
  assert.equal(nextVersion("1.1.0b2", "current", "rc"), "1.1.0rc1");
  assert.equal(nextVersion("1.1.0rc1", "current"), "1.1.0");
});

test("reject malformed versions, unsupported stages and downgrades", () => {
  assert.throws(() => nextVersion("v1.0.0", "patch"));
  assert.throws(() => nextVersion("1.0.0b01", "patch"));
  assert.throws(() => nextVersion("1.0.0", "patch", "alpha"));
  assert.throws(() => nextVersion("1.0.0rc1", undefined, "beta"));
  assert.throws(() => nextVersion("1.0.0", "unknown"));
  assert.throws(() => nextVersion("1.0.0", "current"));
  assert.throws(() => nextVersion("1.1.0rc1", "current", "beta"));
});

function releaseRepository(t, version, { localHooks = false } = {}) {
  const cwd = mkdtempSync(join(tmpdir(), "crono-release-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const run = (cmd, ...args) =>
    execFileSync(cmd, args, {
      cwd,
      encoding: "utf8",
      stdio: "pipe",
      env: {
        PATH: process.env.PATH,
        HOME: cwd,
        GIT_CONFIG_NOSYSTEM: "1",
        GIT_TERMINAL_PROMPT: "0",
      },
    }).trim();
  const git = (...args) => run("git", ...args);
  const manifest = "custom_components/crono_thermostat/manifest.json";
  const config = JSON.parse(readFileSync(".release-it.json", "utf8"));
  // The full check hook runs this test itself. Keep only the real tag verifier.
  if (localHooks)
    config.hooks = { "after:bump": config.hooks["after:bump"][0] };
  mkdirSync(join(cwd, "dev"));
  mkdirSync(join(cwd, "custom_components/crono_thermostat"), {
    recursive: true,
  });
  symlinkSync(resolve("dev/release.mjs"), join(cwd, "dev/release.mjs"));
  copyFileSync("dev/package.py", join(cwd, "dev/package.py"));
  writeFileSync(join(cwd, manifest), JSON.stringify({ name: "Test", version }));
  writeFileSync(join(cwd, ".release-it.json"), JSON.stringify(config));
  git("init", "-q", "-b", "main");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@localhost");
  git("add", ".");
  git("commit", "-qm", "Initial version");
  const release = (...args) =>
    run(
      process.execPath,
      resolve("node_modules/release-it/bin/release-it.js"),
      "--ci",
      ...args,
    );
  return { cwd, git, manifest, release };
}

test("Actions prepares the candidate without running local hooks or writing Git history", (t) => {
  const { cwd, git, manifest, release } = releaseRepository(t, "1.0.0");
  const start = git("rev-parse", "HEAD");
  const prepare = (...args) => {
    release(...args, "--no-git", "--no-hooks");
    return JSON.parse(readFileSync(join(cwd, manifest), "utf8")).version;
  };
  assert.equal(prepare("minor", "--preRelease=beta"), "1.1.0b1");
  assert.equal(prepare("current", "--preRelease=rc"), "1.1.0rc1");
  assert.equal(prepare("current"), "1.1.0");
  assert.equal(git("diff", "--name-only"), manifest);
  assert.equal(git("rev-parse", "HEAD"), start);
  assert.equal(git("tag"), "");
});

test("release-it tags the manifest commit in a disposable repository", (t) => {
  const {
    git,
    manifest,
    release: runRelease,
  } = releaseRepository(t, "0.1.4b3", { localHooks: true });
  const release = (...args) =>
    runRelease("--no-git.push", "--no-git.requireUpstream", ...args);
  release("--dry-run", "--preRelease=beta");
  assert.equal(git("tag"), "");
  assert.equal(git("status", "--porcelain"), "");
  for (const [increment, version] of [
    ["--preRelease=beta", "0.1.4b4"],
    ["--preRelease=rc", "0.1.4rc1"],
    ["patch", "0.1.4"],
  ]) {
    release(increment);
    assert.deepEqual(JSON.parse(git("show", version + ":" + manifest)), {
      name: "Test",
      version,
    });
    assert.equal(git("tag", "--points-at", "HEAD"), version);
    assert.equal(git("log", "-1", "--format=%s"), "Release " + version);
    assert.equal(git("status", "--porcelain"), "");
  }
  assert.equal(git("remote"), "");
});
