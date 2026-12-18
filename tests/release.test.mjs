import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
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

function releaseRepository(t, version) {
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
  // Running the entire test suite from this test would recurse.
  delete config.hooks["after:bump"];
  mkdirSync(join(cwd, "dev"));
  mkdirSync(join(cwd, "custom_components/crono_thermostat"), {
    recursive: true,
  });
  symlinkSync(resolve("dev/release.mjs"), join(cwd, "dev/release.mjs"));
  writeFileSync(
    join(cwd, manifest),
    JSON.stringify({ name: "Test", version: "0.0.0" }),
  );
  writeFileSync(join(cwd, ".release-it.json"), JSON.stringify(config));
  git("init", "-q", "-b", "main");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@localhost");
  git("add", ".");
  git("commit", "-qm", "Initial version");
  git("tag", version);
  const remote = mkdtempSync(join(tmpdir(), "crono-bare-"));
  t.after(() => rmSync(remote, { recursive: true, force: true }));
  git("init", "--bare", "-q", "-b", "main", remote);
  git("remote", "add", "origin", remote);
  git("push", "-u", "origin", "main", "--tags");
  const release = (...args) =>
    run(
      process.execPath,
      resolve("node_modules/release-it/bin/release-it.js"),
      "--ci",
      ...args,
    );
  const candidate = (...args) =>
    release(...args, "--release-version", "--no-git", "--no-hooks");
  return { git, manifest, release, candidate };
}

test("Actions calculates the candidate from reachable tags without writing files or refs", (t) => {
  const { git, candidate } = releaseRepository(t, "1.0.0");
  git("switch", "-c", "experiment");
  git("commit", "--allow-empty", "-qm", "Experiment");
  git("tag", "9.0.0");
  git("switch", "main");
  git("tag", "1.0.0-other");
  assert.equal(candidate("minor", "--preRelease=beta"), "1.1.0b1");
  git("tag", "1.1.0b9");
  git("tag", "1.1.0b10");
  assert.equal(candidate("current", "--preRelease=rc"), "1.1.0rc1");
  git("tag", "1.1.0rc1");
  assert.equal(candidate("current"), "1.1.0");
  git("tag", "1.1.0");
  assert.equal(candidate("--no-increment"), "1.1.0");
  assert.equal(candidate("patch"), "1.1.1");
  assert.equal(git("status", "--porcelain"), "");
  assert.equal(git("tag", "--list", "1.1.1"), "");
  assert.equal(git("rev-parse", "HEAD"), git("rev-parse", "origin/main"));
});

test("release-it only pushes the chosen annotated tag, even with other local tags", (t) => {
  const { git, manifest, release } = releaseRepository(t, "0.1.4b3");
  const start = git("rev-parse", "HEAD");
  git("config", "push.followTags", "true");
  git("tag", "-a", "private", "-m", "Unrelated");
  release("--dry-run", "--preRelease=beta");
  assert.equal(git("tag", "--list", "0.1.4b4"), "");
  for (const [increment, version] of [
    ["--preRelease=beta", "0.1.4b4"],
    ["--preRelease=rc", "0.1.4rc1"],
    ["patch", "0.1.4"],
  ]) {
    release(increment);
    assert.equal(
      JSON.parse(git("show", version + ":" + manifest)).version,
      "0.0.0",
    );
    assert.equal(git("rev-parse", version + "^{}"), start);
    assert.equal(git("cat-file", "-t", version), "tag");
    assert.ok(git("ls-remote", "origin", "refs/tags/" + version));
    assert.equal(git("ls-remote", "origin", "refs/tags/private"), "");
    assert.equal(
      git("ls-remote", "origin", "refs/heads/main").split("\t")[0],
      start,
    );
    assert.equal(git("rev-parse", "HEAD"), start);
    assert.equal(git("status", "--porcelain"), "");
  }
});

test("an explicit --no-git.push keeps the annotated tag local", (t) => {
  const { git, release } = releaseRepository(t, "1.0.0");
  release("patch", "--no-git.push");
  assert.equal(git("cat-file", "-t", "1.0.1"), "tag");
  assert.equal(git("ls-remote", "origin", "refs/tags/1.0.1"), "");
});

test("a local commit that has not reached main cannot be released", (t) => {
  const { git, release } = releaseRepository(t, "1.0.0");
  git("commit", "--allow-empty", "-qm", "Not reviewed");
  assert.throws(() => release("patch"));
  assert.equal(git("tag"), "1.0.0");
  assert.equal(git("ls-remote", "origin", "refs/tags/1.0.1"), "");
});
