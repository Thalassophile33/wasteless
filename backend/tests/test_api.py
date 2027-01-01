
from fastapi.testclient import TestClient
from app.main import app
from app.stats_tool import run_stat

client = TestClient(app)


def test_health():
    r = client.get("/api/health")
    assert r.status_code == 200


def test_summary_records():
    r = client.get("/api/summary")
    assert r.status_code == 200
    data = r.json()
    assert data.get("records") == 867 or data.get("total_records") == 867

def test_waste_by_category():
    r = client.get("/api/waste-by-category")
    assert r.status_code == 200
    rows = r.json()
    assert isinstance(rows, list) and len(rows) > 0
    assert all(isinstance(row, dict) for row in rows)
    if "count" in rows[0]:
        assert all(isinstance(row.get("count"), int) for row in rows)


def test_model_info():
    r = client.get("/api/model-info")
    assert r.status_code == 200
    assert "metrics" in r.json()


def test_predict_valid_and_invalid():
    payload = {
        "features": {
            "meals_served": 300,
            "kitchen_staff": 12,
            "temperature_c": 22,
            "humidity_percent": 60,
            "day_of_week": 2,
            "special_event": 0,
            "past_waste_kg": 27,
            "staff_experience": "beginner",
            "waste_category": "meat",
        }
    }
    ok = client.post("/api/predict", json=payload)
    assert ok.status_code == 200
    assert ok.json()["prediction"] >= 0

    bad = client.post("/api/predict", json={"features": {}})
    assert bad.status_code == 422


def test_stats_tool_safe_error():
    res = run_stat("does_not_exist")
    assert "error" in res