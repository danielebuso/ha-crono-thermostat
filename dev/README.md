# Run the development lab

From the repository root with Docker Compose installed, run

```sh
docker compose -f dev/compose.yaml up -d
```

Open [Home Assistant on this computer](http://127.0.0.1:8124). On a fresh checkout, create a local account, add Crono Thermostat for Soggiorno and Camera and add a card for each. Enable control for Soggiorno to test the thermostat while Camera stays in preview.

The two simulated climates use Generic Thermostat, temperature inputs and virtual heating switches from `configuration.yaml`. These are lab fixtures only. The integration directory is mounted read-only and local state lives in `dev/.ha`. To restart after Python changes or to stop the lab, run

```sh
docker compose -f dev/compose.yaml restart ha
docker compose -f dev/compose.yaml down
```

## Build and test

Use Python 3.14, Node.js 24.15 or later in the 24.x line, Chrome and Docker Compose. With nvm, run `nvm install` from the repository root to use the Node version in `.nvmrc`.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r dev/requirements.txt
npm ci
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Rebuild the card as you edit it. Reload the dashboard to see changes. |
| `npm run build` | Type-check and bundle the card. Include the generated JavaScript when committing a card change. |
| `npm test` | Run Chrome against the compiled card and exercise release-it in a disposable local repository. |
| `python3 -m unittest discover -s tests` | Run the scheduler and package tests without Docker. |
| `npm run test:integration` | Install the ZIP in a temporary Home Assistant container and test two simulated thermostats. |
| `npm run coverage` | Combine Python unit and integration coverage. The minimum is 80%, including branches. |
| `npm run check` | Run the format checks, build, compare the bundle with Git and run all the tests above. |

To format the code, use `npm run format` and `ruff format custom_components dev tests`. Run `python3 dev/package.py` to build both ZIPs in `dist/`. Local builds use version `0.0.0` unless you set `CRONO_VERSION`.

The integration test uses a random loopback port and a temporary account. It checks whole and half degree thermostats, changes made at the thermostat, recovery after a disconnect, restart during a manual hold, removal and reinstall. Tests for the timer, rename and error handling use a separate Home Assistant event loop, a simulated clock and mocked device calls.

## Maintainer releases

Run `git fetch origin --tags` and `npm run version:current` to see the highest Crono tag reachable from your checkout, including betas and release candidates. A tag can still be awaiting publication. Check [Releases](https://github.com/danielebuso/ha-crono-thermostat/releases) for published versions.

Both release paths use release-it. The tag points to the reviewed commit on `main`. The source manifest stays at `0.0.0`, even at the tag. The build writes the release version into both ZIPs so Home Assistant loads the card with the right version in its URL.

- The Marketplace extracts `crono_thermostat.zip` directly into the integration directory.
- For a manual install, extract `crono-thermostat-<version>.zip` into the Home Assistant configuration directory.

The release checks run the Marketplace update entity in an offline Home Assistant container. They start with the files from tag `1.1.1`, simulate GitHub's responses, check recovery from a corrupt download and install the candidate ZIP. To repeat the test locally, fetch the tags and run `CRONO_VERSION=1.1.2 npm run test:integration`.

### Release from GitHub

1. Merge the changes into `main`. Open **Actions → Release → Run workflow** and select `main`.
2. Choose the increment and channel. Leave **Dry run** checked for the first run. The summary shows the candidate version and coverage. The **crono-thermostat** artifact contains both tested ZIPs and the coverage badge.
3. Check that `main` still points to the commit you previewed. Run the workflow again with the same choices and **Dry run** unchecked. Each run builds and tests its own candidate.
4. Follow the link in the summary, review the generated notes and click **Publish release**. Beta and RC drafts are marked as pre-releases.

| Starting version | Increment | Channel | Result |
| --- | --- | --- | --- |
| `1.0.0` | `minor` | `stable` | `1.1.0` |
| `1.0.0` | `minor` | `beta` | `1.1.0b1` |
| `1.1.0b1` | `current` | `beta` | `1.1.0b2` |
| `1.1.0b2` | `current` | `rc` | `1.1.0rc1` |
| `1.1.0rc1` | `current` | `stable` | `1.1.0` |

The workflow uses GitHub's automatic `GITHUB_TOKEN`. Only the tag and draft jobs have write access. If `main` moves during testing, start a new run. If the tag was pushed but the draft step failed, use **Re-run failed jobs** to reuse the tested ZIPs. The README coverage badge comes from the latest stable release.

### Release from a local checkout

1. Use a clean checkout of `main` at the tip of `origin/main` and activate the Python environment above.
2. Run `npm run release:preview` to see the choices. For a specific preview, try `npm run release:preview -- --preRelease=beta`.
3. Run `npm run release` and choose the next version. After the checks pass, confirm the annotated tag and its push. Only that tag goes to GitHub.
4. GitHub Actions verifies that the commit belongs to `main`, tests the tagged version and prepares a draft. Review the notes and publish the draft manually.

The same commands accept the increment directly. Each row assumes the version in the first column.

| Current | Command | Result |
| --- | --- | --- |
| `0.1.4b3` | `npm run release -- --preRelease=beta` | `0.1.4b4` |
| `0.1.4b4` | `npm run release -- --preRelease=rc` | `0.1.4rc1` |
| `0.1.4rc1` | `npm run release -- patch` | `0.1.4` |
| `0.1.4` | `npm run release -- patch` | `0.1.5` |
| `0.1.4` | `npm run release -- minor --preRelease=beta` | `0.2.0b1` |
