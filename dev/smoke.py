"""Boot the ZIP in a fresh container. Never accepts an external HA URL or credentials."""

import argparse
import json
import secrets
import shutil
import subprocess
import time
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from zipfile import ZipFile

from package import (
    DEVELOPMENT,
    DIST,
    MARKETPLACE,
    PACKAGE,
    ROOT,
    build,
    verify,
    version,
)


def docker(*args):
    return subprocess.check_output(["docker", *args], text=True).strip()


def wait_for(predicate, timeout=15):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        try:
            if predicate():
                return
        except URLError, ConnectionError:
            pass
        time.sleep(0.2)
    raise TimeoutError(f"Home Assistant did not reach the expected state in {timeout}s")


def check(url, restart):
    token = None

    def request(path, data=None, method=None):
        headers = {"Authorization": f"Bearer {token}"} if token else {}
        if data is not None:
            data = json.dumps(data).encode()
            headers["Content-Type"] = "application/json"
        with urlopen(
            Request(url + path, data=data, headers=headers, method=method), timeout=15
        ) as result:
            return json.load(result)

    wait_for(lambda: request("/api/onboarding"), timeout=90)

    client = url + "/"
    auth = request(
        "/api/onboarding/users",
        {
            "client_id": client,
            "language": "en",
            "username": "test",
            "name": "Ephemeral test",
            "password": secrets.token_urlsafe(24),
        },
    )
    form = urlencode(
        {
            "code": auth["auth_code"],
            "client_id": client,
            "grant_type": "authorization_code",
        }
    )
    with urlopen(url + "/auth/token", data=form.encode(), timeout=15) as result:
        token = json.load(result)["access_token"]

    config = "/api/config/config_entries"
    flow = config + "/flow"

    def zone(room):
        start = request(flow, {"handler": "crono_thermostat"})
        return request(flow + "/" + start["flow_id"], {"entity_id": "climate." + room})

    def state(entity):
        return request("/api/states/" + entity)

    def call(service, **values):
        return request(
            "/api/services/crono_thermostat/" + service,
            {"climate": "climate.soggiorno", **values},
        )

    assert zone("soggiorno")["type"] == "create_entry"
    assert zone("soggiorno")["reason"] == "already_configured"
    assert zone("camera")["type"] == "create_entry"
    wait_for(lambda: state("sensor.crono_camera")["attributes"].get("week"))
    entries = request(config + "/entry?domain=crono_thermostat")
    assert len(entries) == 2 and all(e["state"] == "loaded" for e in entries)
    with urlopen(
        url + "/crono_thermostat/crono-thermostat-card.js", timeout=10
    ) as result:
        assert b"crono-thermostat-card" in result.read()
    print("Two zones, duplicate rejection and JavaScript OK")

    def options(control, room="soggiorno", *, away=None, invalid=False):
        entry = next(e["entry_id"] for e in entries if e["title"].lower() == room)
        start = request(config + "/options/flow", {"handler": entry})
        field = next(item for item in start["data_schema"] if item["name"] == "away")
        saved = state("sensor.crono_" + room)["attributes"]["levels"]["away"]
        assert field["default"] == saved
        values = {"control": control}
        if away is not None:
            values["away"] = away
        result = request(config + "/options/flow/" + start["flow_id"], values)
        if invalid:
            assert result["errors"] == {"away": "invalid_away"}
            return
        assert result["type"] == "create_entry"
        wait_for(
            lambda: (
                state("sensor.crono_" + room)["attributes"].get("control") is control
                and state("sensor.crono_" + room)["attributes"]["levels"]["away"]
                == values.get("away", saved)
            )
        )

    def data():
        return state("sensor.crono_soggiorno")["attributes"]

    def reject(service, **values):
        try:
            call(service, **values)
        except HTTPError as exc:
            assert exc.code == 400
        else:
            raise AssertionError(f"Unexpectedly accepted {service}")

    def current():
        return state("climate.soggiorno")["attributes"].get("temperature")

    def adjust_thermostat(temperature):
        request(
            "/api/services/climate/set_temperature",
            {"entity_id": "climate.soggiorno", "temperature": temperature},
        )
        wait_for(lambda: current() == temperature)
        wait_for(lambda: data()["mode"] == "manual" and data()["target"] == temperature)

    def switch_thermostat(mode):
        request(
            "/api/services/climate/set_hvac_mode",
            {"entity_id": "climate.soggiorno", "hvac_mode": mode},
        )
        wait_for(lambda: state("climate.soggiorno")["state"] == mode)

    assert not data()["control"]
    assert data()["levels"]["away"] == 16
    options(False, "camera", away=16.5, invalid=True)
    options(False, away=15.5)
    assert current() == 20.5
    call("set_program", levels={"t1": 17, "t2": 19, "t3": 20.5})
    assert data()["levels"]["away"] == 15.5
    # Existing zones and older clients can still supply all four values.
    call("set_program", levels={**data()["levels"], "away": 12})
    reject("set_program", levels={"t1": 17, "t2": 19})
    reject("set_mode", mode="off")
    reject("set_program", week=[{"00:00": "t2"}] * 6)
    reject("set_program", week=[{"00:15": "t2"}] * 7)
    reject("set_program", climate="climate.unknown", levels={})
    assert state("climate.camera")["attributes"]["target_temp_step"] == 1
    levels = state("sensor.crono_camera")["attributes"]["levels"]
    assert levels["t3"] == 21
    reject("set_program", climate="climate.camera", levels={**levels, "t3": 21.5})
    call("set_program", climate="climate.camera", levels=levels)
    print("New whole-degree zone and rejected inputs OK")
    call("set_program", week=[{"00:00": "t2"}] * 7)
    assert data()["next_change"] is None
    assert current() == 20.5
    options(True)
    assert data()["levels"]["away"] == 12
    wait_for(lambda: current() == 19)
    adjust_thermostat(23)
    deadline = data()["until"]
    assert deadline and data()["duration"] == "auto"
    call("set_program", week=[{"00:00": "t2", "10:00": "t3"}] * 7)
    assert data()["until"] == deadline
    adjust_thermostat(23.5)
    assert data()["until"] > deadline
    deadline = data()["until"]
    call("set_mode", mode="manual", duration="adjust", temperature=23.5)
    assert data()["until"] == deadline
    call("set_mode", mode="manual", duration="adjust", temperature=23)
    assert current() == 23 and data()["until"] > deadline

    call("set_mode", mode="manual", duration="1", temperature=23)
    deadline = data()["until"]
    adjust_thermostat(23.5)
    call("set_mode", mode="manual", duration="adjust", temperature=22.5)
    assert current() == 22.5 and data()["until"] == deadline
    print("Default holds renew on changes, explicit one-hour holds stay fixed")

    call("set_mode", mode="manual", duration="next", temperature=22)
    next_change = data()["until"]
    assert next_change and data()["next_change"] == next_change
    adjust_thermostat(22.5)
    assert data()["until"] == next_change
    call("set_program", week=[{"00:00": "t2"}] * 7)
    assert data()["until"] is None
    call("set_mode", mode="program")
    assert current() == 19
    print("External target change and rescheduling OK")

    switch_thermostat("off")
    wait_for(lambda: data()["mode"] == "off")
    call("set_program", week=[{"00:00": "t3"}] * 7)
    assert state("climate.soggiorno")["state"] == "off"
    url = restart()
    wait_for(
        lambda: (
            data().get("mode") == "off" and state("climate.soggiorno")["state"] == "off"
        ),
        timeout=90,
    )
    switch_thermostat("heat")
    wait_for(lambda: data()["mode"] == "program" and current() == 20.5)
    adjust_thermostat(22)
    switch_thermostat("off")
    wait_for(lambda: data()["mode"] == "off" and data()["until"] is None)
    call("set_program", week=[{"00:00": "off"}] * 7)
    switch_thermostat("heat")
    wait_for(lambda: data()["mode"] == "manual" and data()["target"] == 22)
    assert data()["duration"] == "auto" and data()["until"]
    call("set_mode", mode="program")
    assert data()["mode"] == "program" and state("climate.soggiorno")["state"] == "off"
    call("set_program", week=[{"00:00": "t2"}] * 7)
    wait_for(lambda: current() == 19 and state("climate.soggiorno")["state"] == "heat")
    assert data()["mode"] == "program"
    print("External Off survives restart, power on respects heating and Off periods")

    # Simulate lost feedback, then let the actual Generic Thermostat report again.
    request("/api/states/climate.soggiorno", {"state": "unavailable"})
    reject("set_mode", mode="manual", duration="1", temperature=20)
    call("set_mode", mode="away")
    request(
        "/api/services/climate/set_temperature",
        {"entity_id": "climate.soggiorno", "temperature": 20},
    )
    wait_for(lambda: current() == 12 and data()["mode"] == "away")
    call("set_mode", mode="program")
    print("Unavailable thermostat and recovery OK")
    call("set_mode", mode="manual", duration="auto", temperature=21.5)
    assert current() == 21.5
    deadline = data()["until"]
    assert deadline
    url = restart()
    wait_for(lambda: data().get("mode") == "manual" and current() == 21.5, timeout=90)
    assert data()["target"] == 21.5 and data()["until"] == deadline
    adjust_thermostat(22)
    assert data()["until"] > deadline
    print("HA restart preserves the automatic hold and its renewal policy")

    call("set_mode", mode="manual", duration="2", temperature=21.5)
    deadline = data()["until"]
    call("set_mode", mode="manual", duration="keep", temperature=22)
    assert current() == 22
    adjust_thermostat(22.5)
    assert data()["until"] == deadline
    url = restart()
    wait_for(lambda: data().get("mode") == "manual" and current() == 22.5, timeout=90)
    assert data()["target"] == 22.5 and data()["until"] == deadline
    adjust_thermostat(23)
    assert data()["until"] == deadline
    print("HA restart preserves an explicit end time")

    call("set_mode", mode="manual", duration="hold", temperature=20)
    call("set_mode", mode="manual", duration="keep", temperature=19.5)
    assert current() == 19.5
    adjust_thermostat(18.5)
    call("set_program", week=[{"00:00": "t2", "10:00": "t3"}] * 7)
    assert data()["until"] is None
    assert current() == 18.5
    call("set_program", week=[{"00:00": "t2"}] * 7)
    print("Card and thermostat adjustments preserve timed and indefinite holds")
    call("set_mode", mode="away")
    reject("set_mode", mode="manual", duration="adjust", temperature=20)
    reject("set_mode", mode="manual", duration="keep", temperature=20)
    reject("set_mode", mode="away", duration="keep")
    assert current() == 12
    options(True, away=15)
    wait_for(lambda: current() == 15 and data()["mode"] == "away")
    assert state("sensor.crono_camera")["attributes"]["levels"]["away"] == 16
    print("Away temperature, device step, existing settings and zone isolation OK")
    call("set_mode", mode="off")
    assert state("climate.soggiorno")["state"] == "off"
    call("set_mode", mode="program")
    assert current() == 19 and state("climate.soggiorno")["state"] == "heat"
    call("set_program", week=[{"00:00": "off"}] * 7)
    assert state("climate.soggiorno")["state"] == "off"
    options(False)
    call("set_program", week=[{"00:00": "t1"}] * 7)
    assert state("climate.soggiorno")["state"] == "off"
    assert state("climate.camera")["attributes"]["temperature"] == 18
    print("Preview, activation, four modes, scheduled off and isolation OK")
    call("set_program", climate="climate.camera", week=[{"00:00": "t3"}] * 7)
    options(True, "camera")
    wait_for(lambda: state("climate.camera")["attributes"].get("temperature") == 21)
    assert state("climate.soggiorno")["state"] == "off"
    options(False, "camera")
    print("Whole-degree control applies Comfort at 21 degrees OK")
    for entry in entries:
        request(config + "/entry/" + entry["entry_id"], method="DELETE")
    assert not request(config + "/entry?domain=crono_thermostat")
    assert zone("camera")["type"] == "create_entry"
    wait_for(lambda: state("sensor.crono_camera")["attributes"].get("control") is False)
    print("Removal and reinstall OK")


def coverage_args(directory):
    import coverage

    # Use the same coverage.py version on both sides, without installing into HA.
    tools = directory / "tools"
    shutil.copytree(Path(coverage.__file__).parent, tools / "coverage")
    metrics = directory / "metrics"
    metrics.mkdir()
    return [
        "-v",
        f"{tools}:/tools:ro",
        "-v",
        f"{metrics}:/metrics",
        "-e",
        "COVERAGE_CORE=pytrace",
        "-e",
        "PYTHONPATH=/tools",
        "--entrypoint",
        "python3",
    ]


def check_marketplace(image, directory):
    # 1.1.1 was the last release installed directly from the repository tree.
    fixtures = directory / "fixtures"
    fixtures.mkdir()
    subprocess.run(
        [
            "git",
            "archive",
            "--format=zip",
            "-o",
            str(fixtures / "previous.zip"),
            "1.1.1",
            "hacs.json",
            "custom_components/crono_thermostat",
        ],
        cwd=ROOT,
        check=True,
    )
    for source in (ROOT / "hacs.json", PACKAGE / "manifest.json", DIST / MARKETPLACE):
        shutil.copy(source, fixtures)
    print(
        docker(
            "run",
            "--rm",
            "--network",
            "none",
            "--entrypoint",
            "python3",
            "-v",
            f"{fixtures}:/fixtures:ro",
            "-v",
            f"{ROOT}/tests/ha_marketplace.py:/tests/ha_marketplace.py:ro",
            image,
            "/tests/ha_marketplace.py",
            version(),
        )
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--coverage", action="store_true")
    args = parser.parse_args()
    image = docker(
        "compose", "-f", str(ROOT / "dev/compose.yaml"), "config", "--images"
    )
    with TemporaryDirectory() as tmp:
        directory = Path(tmp)
        archive = build()
        verify()
        if version() != DEVELOPMENT:
            check_marketplace(image, directory)
        with ZipFile(archive) as bundle:
            bundle.extractall(directory)
        extra = coverage_args(directory) if args.coverage else []
        measure = (
            [
                "-m",
                "coverage",
                "run",
                "--branch",
                "--parallel-mode",
                "--source=/config/custom_components/crono_thermostat",
                "--data-file=/metrics/.coverage",
            ]
            if args.coverage
            else []
        )
        command = (
            [*measure, "-m", "homeassistant", "--config", "/config"]
            if args.coverage
            else []
        )
        container = docker(
            "run",
            "--rm",
            "-d",
            "-p",
            "127.0.0.1::8123",
            "-e",
            "CRONO_LAB_STEP=1",
            "-v",
            f"{ROOT}/dev/configuration.yaml:/config/configuration.yaml:ro",
            "-v",
            f"{directory}/custom_components:/config/custom_components:ro",
            "-v",
            f"{ROOT}/tests/ha_coordinator.py:/tests/ha_coordinator.py:ro",
            *extra,
            image,
            *command,
        )

        def address():
            return "http://" + docker("port", container, "8123/tcp")

        def restart():
            docker("restart", "--signal", "SIGINT", container)
            return address()

        try:
            check(address(), restart)
            docker("exec", container, "python3", *measure, "/tests/ha_coordinator.py")
        finally:
            docker("stop", "--signal", "SIGINT", container)
        if args.coverage:
            reports = list((directory / "metrics").glob(".coverage.*"))
            assert len(reports) >= 3, "Missing HA or coordinator coverage"
            for report in reports:
                shutil.copyfile(report, ROOT / report.name)


if __name__ == "__main__":
    main()
