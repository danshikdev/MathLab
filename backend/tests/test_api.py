"""HTTP tests against a real uvicorn server (no extra test dependencies)."""
import json
import os
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

import pytest

from conftest import KEY

ROOT = Path(__file__).resolve().parent.parent


def _free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


@pytest.fixture(scope="module")
def base(tmp_path_factory):
    port = _free_port()
    env = {**os.environ, "MATHLAB_DATA_DIR": str(tmp_path_factory.mktemp("data"))}
    p = subprocess.Popen([sys.executable, "-m", "uvicorn", "app.main:app", "--port", str(port)],
                         cwd=ROOT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    url = f"http://127.0.0.1:{port}"
    for _ in range(100):
        try:
            urllib.request.urlopen(url + "/api/health", timeout=1)
            break
        except OSError:
            time.sleep(0.1)
    yield url
    p.terminate()
    p.wait(5)


def call(base, method, path, body=None, token=None, headers=None):
    h = {"Content-Type": "application/json", **(headers or {})}
    if token:
        h["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(base + path, method=method, headers=h,
                                 data=json.dumps(body).encode() if body is not None else None)
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.status, json.loads(r.read() or b"null"), dict(r.headers)
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"null"), dict(e.headers)


def test_health(base):
    s, b, _ = call(base, "GET", "/api/health")
    assert s == 200 and b["questions"] == 50


def test_quiz_over_http(base):
    H = {"X-Player-Id": "player-http-0001"}
    assert call(base, "POST", "/api/attempts", {"testId": "mixed"})[0] == 400, "player id required"
    s, tests, _ = call(base, "GET", "/api/tests")
    assert s == 200 and len(tests) == 6
    assert call(base, "POST", "/api/attempts", {"testId": "no-such-test"}, headers=H)[0] == 404
    s, a, _ = call(base, "POST", "/api/attempts", {"testId": "mixed"}, headers=H)
    assert s == 200 and "correctIndex" not in json.dumps(a)
    for i, q in enumerate(a["questions"]):
        pick = KEY[q["id"]] if i != 0 else (KEY[q["id"]] + 1) % 4
        s, r, _ = call(base, "POST", f"/api/attempts/{a['attemptId']}/answers", {"questionId": q["id"], "selectedIndex": pick}, headers=H)
        assert s == 200
    assert r["finished"] and r["score"] == 9
    s, res, _ = call(base, "GET", f"/api/attempts/{a['attemptId']}", headers=H)
    assert (res["score"], res["percentage"]) == (9, 90)
    assert call(base, "POST", f"/api/attempts/{a['attemptId']}/answers", {"questionId": "x", "selectedIndex": 7}, headers=H)[0] == 422
    assert len(call(base, "GET", "/api/results", headers=H)[1]) == 1
    assert call(base, "GET", f"/api/attempts/{a['attemptId']}", headers={"X-Player-Id": "someone-else-01"})[0] == 404
    assert call(base, "DELETE", "/api/results", headers=H)[1]["deleted"] == 1


def test_cors_for_local_frontend(base):
    req = urllib.request.Request(base + "/api/health", method="OPTIONS", headers={
        "Origin": "http://localhost:3001", "Access-Control-Request-Method": "GET"})
    with urllib.request.urlopen(req) as r:
        assert r.headers["access-control-allow-origin"] == "http://localhost:3001"

