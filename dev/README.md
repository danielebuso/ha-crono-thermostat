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

To format the code, use `npm run format` and `ruff format custom_components dev tests`. To create just the manual installation ZIP in `dist/`, run `python3 dev/package.py`.

The integration test uses a random loopback port and a temporary account. It checks whole and half degree thermostats, changes made at the thermostat, recovery after a disconnect, restart during a manual hold, removal and reinstall. Tests for the timer, rename and error handling use a separate Home Assistant event loop, a simulated clock and mocked device calls.

## Maintainer releases

The version in `custom_components/crono_thermostat/manifest.json` determines the Git tag, the ZIP filename and the card URL. The local release-it plugin keeps Home Assistant's compact beta and release candidate suffixes. The npm package is private and has no separate version.

### Release from GitHub

1. Merge the changes into `main`. Open **Actions → Release → Run workflow** and select `main`.
2. Choose the increment and channel. Leave **Dry run** checked for the first run. The summary shows the candidate version and coverage. The **crono-thermostat** artifact contains the ZIP tested in Home Assistant.
3. Check that `main` still points to the commit you previewed. Run the workflow again with the same choices and **Dry run** unchecked. Each run builds and tests its own candidate.
4. Follow the link in the summary, review the generated notes and click **Publish release**. Beta and RC drafts are marked as pre-releases.

| Starting version | Increment | Channel | Result |
| --- | --- | --- | --- |
| `1.0.0` | `minor` | `stable` | `1.1.0` |
| `1.0.0` | `minor` | `beta` | `1.1.0b1` |
| `1.1.0b1` | `current` | `beta` | `1.1.0b2` |
| `1.1.0b2` | `current` | `rc` | `1.1.0rc1` |
| `1.1.0rc1` | `current` | `stable` | `1.1.0` |

The workflow uses GitHub's automatic `GITHUB_TOKEN`. It needs permission to push the release commit to `main` and create the tag. A dry run only has read access. If `main` advances during the build, the atomic push fails and leaves the tag untouched. If only the draft step fails after the push, use **Re-run failed jobs** on that run to reuse the tested ZIP.

### Release from a local checkout

1. Merge reviewed changes into `main`. Use a clean checkout tracking the remote `main` and activate the Python environment above. Limit release tags to maintainers. The direct release flow requires permission to push the release commit to `main`.
2. Run `npm run release:preview` to see the choices without writing files, creating tags or pushing. For a specific preview, try `npm run release:preview -- --preRelease=beta`.
3. Run `npm run release` and choose the next version. The checks run before the version changes. The plugin updates the manifest, refreshes the measured coverage badge and builds the ZIP. Inspect the changes, then confirm the commit, annotated tag and push. The atomic push includes reachable annotated tags, so check for unrelated unpublished tags first.
4. GitHub Actions verifies the tag, repeats the checks and creates a draft with generated notes and the tested ZIP. Review the notes and publish the draft manually. Beta and release candidate drafts are marked as pre-releases. HACS validation runs only on public repositories.

The same commands accept the increment directly. Each row assumes the version in the first column.

| Current | Command | Result |
| --- | --- | --- |
| `0.1.4b3` | `npm run release -- --preRelease=beta` | `0.1.4b4` |
| `0.1.4b4` | `npm run release -- --preRelease=rc` | `0.1.4rc1` |
| `0.1.4rc1` | `npm run release -- patch` | `0.1.4` |
| `0.1.4` | `npm run release -- patch` | `0.1.5` |
| `0.1.4` | `npm run release -- minor --preRelease=beta` | `0.2.0b1` |

If all changes to `main` require a PR, prepare the manifest and coverage badge in a release PR instead. Run `npm run coverage` and `python3 dev/coverage_badge.py` after updating the version. After merge, tag the reviewed commit with that exact version, without a `v` prefix. A tag push triggers the same draft workflow.
