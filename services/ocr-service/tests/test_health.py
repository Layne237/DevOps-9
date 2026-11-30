from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_ok():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_metrics_exposed():
    res = client.get("/metrics")
    assert res.status_code == 200
    assert "python_info" in res.text
