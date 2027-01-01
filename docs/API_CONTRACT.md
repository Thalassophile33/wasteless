# API contract - WasteLess

Base URL: http://localhost:8000 (local), the Render backend URL when deployed. All paths start with /api.
Dates are "YYYY-MM-DD". Category values are lowercase. Errors return {"detail": "message"}.

## Shared filters (optional query params on summary, waste-by-category, waste-by-weekday, trend, records)
start, end (dates), waste_category, staff_experience, special_event (0 or 1)

## Endpoints

GET /api/health
-> {"status": "ok"}

GET /api/meta   (values for the filter dropdowns)
-> {"waste_categories": ["dairy","grains","meat","vegetables"],
    "staff_levels": ["beginner","expert","intermediate","unknown"],
    "date_min": "2022-01-01", "date_max": "2024-09-26"}

GET /api/summary
-> {"total_waste": 38900.5, "avg_waste": 44.9, "records": 867, "avg_waste_per_meal": 0.12}

GET /api/waste-by-category
-> [{"category": "meat", "total_waste": 9800.2, "avg_waste": 51.3, "records": 190}, ...]

GET /api/waste-by-weekday
-> [{"day": 0, "total_waste": 5200.1, "avg_waste": 43.0}, ...]     (day 0 = Monday, 6 = Sunday)

GET /api/trend?freq=ME      (ME = monthly, default; W = weekly)
-> [{"period": "2022-01-31", "total_waste": 1200.4, "avg_waste": 45.2}, ...]

GET /api/scatter?x=meals_served      (points for the scatter chart, max 500)
-> [{"x": 196, "y": 28.9}, ...]       (y is always food_waste_kg)

GET /api/records?page=1&page_size=15&search=&sort_by=&order=asc
-> {"total": 867, "page": 1, "rows": [{"date": "2022-12-19", "meals_served": 196,
    "kitchen_staff": 13, "temperature_c": 27.89, "humidity_percent": 45.36,
    "day_of_week": 0, "special_event": 0, "past_waste_kg": 7.74,
    "staff_experience": "intermediate", "waste_category": "dairy",
    "food_waste_kg": 28.95}, ...]}

GET /api/model-info
-> {"metrics": {"mae": 0.0, "rmse": 0.0, "r2": 0.0},
    "baseline": {"mae": 0.0, "rmse": 0.0, "r2": 0.0},
    "split": "chronological 80/20",
    "inputs": [
      {"name": "meals_served", "type": "number", "min": 100, "max": 5000},
      {"name": "kitchen_staff", "type": "number", "min": 5, "max": 19},
      {"name": "temperature_c", "type": "number", "min": 0, "max": 45},
      {"name": "humidity_percent", "type": "number", "min": 30, "max": 90},
      {"name": "day_of_week", "type": "number", "min": 0, "max": 6},
      {"name": "special_event", "type": "number", "min": 0, "max": 1},
      {"name": "past_waste_kg", "type": "number", "min": 5, "max": 50},
      {"name": "staff_experience", "type": "select", "options": ["beginner","intermediate","expert","unknown"]},
      {"name": "waste_category", "type": "select", "options": ["meat","dairy","vegetables","grains"]}]}

POST /api/predict
body: {"features": {"meals_served": 300, "kitchen_staff": 12, "temperature_c": 22,
       "humidity_percent": 60, "day_of_week": 2, "special_event": 0, "past_waste_kg": 27,
       "staff_experience": "beginner", "waste_category": "meat"}}
-> {"prediction": 41.2, "unit": "kg", "note": "Model estimate based on historical data, not a guarantee."}
(422 if an input is missing. Prediction is never negative.)

POST /api/chat
body: {"question": "How should leftovers be stored?"}
-> {"answer": "...", "sources": [{"title": "...", "snippet": "...", "url": "..."}],
    "used": ["docs"], "sufficient_evidence": true}

## Rules
- Every KPI and chart value is calculated by the backend from the cleaned data.
- The cleaned data has one row per date (867 rows). Waste percentage is NOT provided (no prepared/leftover columns).
- Changes to a response shape must be agreed by both people and updated here first.