
import json
from functools import lru_cache
from typing import Any

import joblib
import pandas as pd
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.config import META_PATH, MODEL_PATH

router = APIRouter(tags=["predict"])


class PredictRequest(BaseModel):
    features: dict[str, Any]


@lru_cache(maxsize=1)
def _load_model():
    if not MODEL_PATH.exists():
        raise HTTPException(
            status_code=503,
            detail="model.joblib not found yet. Merge feature/model or place it in backend/app/ml/.",
        )
    return joblib.load(MODEL_PATH)


@lru_cache(maxsize=1)
def _load_meta() -> dict[str, Any]:
    if not META_PATH.exists():
        raise HTTPException(
            status_code=503,
            detail="model_meta.json not found yet. Merge feature/model or place it in backend/app/ml/.",
        )
    with META_PATH.open("r", encoding="utf-8") as f:
        return json.load(f)


@router.get("/model-info")
def model_info():
    meta = _load_meta()
    return {k: meta[k] for k in ("metrics", "baseline", "split", "inputs") if k in meta}


@router.post("/predict")
def predict(req: PredictRequest):
    meta = _load_meta()
    model = _load_model()

    expected_features = meta.get("features") or [
        item["name"] for item in meta.get("inputs", [])
    ]
    missing = [f for f in expected_features if req.features.get(f) is None]
    if missing:
        raise HTTPException(status_code=422, detail=f"Missing inputs: {missing}")

    for spec in meta.get("inputs", []):
        name = spec.get("name")
        if spec.get("type") == "select":
            options = spec.get("options", [])
            if options and req.features.get(name) not in options:
                raise HTTPException(
                    status_code=422,
                    detail=f"{name} must be one of {options}",
                )

    row = pd.DataFrame([req.features])[expected_features]
    raw_pred = float(model.predict(row)[0])
    clip_min = float(meta.get("clip_min", 0.0))
    pred = max(raw_pred, clip_min, 0.0)

    return {
        "prediction": round(pred, 2),
        "unit": "kg",
        "note": "Model estimate based on historical data, not a guarantee.",
    }