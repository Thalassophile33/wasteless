
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
DATA_PATH = BASE / "data" / "processed" / "clean.csv"
MODEL_PATH = BASE / "app" / "ml" / "model.joblib"
META_PATH = BASE / "app" / "ml" / "model_meta.json"

COLS = {
    "date": "date",
    "category": "waste_category",
    "staff": "staff_experience",
    "target": "food_waste_kg",
}
