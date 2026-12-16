# Contributing to Crono Thermostat

Issues and pull requests are welcome in English or Italian. For a bug report, include your Home Assistant and Crono versions, thermostat integration and steps to reproduce it. Remove personal details and credentials from logs and screenshots.

1. Start a branch from `main` and keep the change focused on one issue.
2. Follow the [local development guide](dev/README.md) to work with two simulated thermostats. Add a test that reproduces the problem before fixing it.
3. For a card change, commit the rebuilt JavaScript and check the result on a narrow screen. Update the English and Italian text together.
4. Open a pull request against `main`. Tell us what you tested and include before and after screenshots for visual changes.

Maintainers handle version numbers, tags and release notes. The checks run on the pull request. The draft release workflow runs on a tag push.
