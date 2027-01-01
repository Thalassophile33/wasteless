
import json
from typing import Literal, Optional

import numpy as np
import pandas as pd
from fastapi import APIRouter, Query

from app.config import COLS
from app.data_service import filter_df, get_df

router = APIRouter(tags=["analytics"])

D = COLS["date"]
C = COLS["category"]
S = COLS["staff"]
T = COLS["target"]


def _apply_filters(
    start: Optional[str] = None,
    end: Optional[str] = None,
    waste_category: Optional[str] = None,
    staff_experience: Optional[str] = None,
    special_event: Optional[int] = None,
) -> pd.DataFrame:
    return filter_df(
        start=start,
        end=end,
        waste_category=waste_category,
        staff_experience=staff_experience,
        special_event=special_event,
    )


@router.get("/health")
def health():
    return {"status": "ok"}


@router.get("/meta")
def meta():
    df = get_df()
    categories = (
        sorted(df[C].dropna().astype(str).unique().tolist()) if C in df.columns else []
    )
    staff_levels = (
        sorted(df[S].dropna().astype(str).unique().tolist()) if S in df.columns else []
    )
    dates = pd.to_datetime(df[D], errors="coerce").dropna()
    return {
        "waste_categories": categories,
        "staff_levels": staff_levels,
        "date_min": dates.min().strftime("%Y-%m-%d") if len(dates) else None,
        "date_max": dates.max().strftime("%Y-%m-%d") if len(dates) else None,
    }


@router.get("/summary")
def summary(
    start: Optional[str] = None,
    end: Optional[str] = None,
    waste_category: Optional[str] = None,
    staff_experience: Optional[str] = None,
    special_event: Optional[int] = None,
):
    df = _apply_filters(start, end, waste_category, staff_experience, special_event)
    count = int(len(df))
    if count == 0:
        return {"total_waste": 0.0, "avg_waste": 0.0, "records": 0}
    return {
        "total_waste": round(float(df[T].sum()), 2),
        "avg_waste": round(float(df[T].mean()), 2),
        "records": count,
    }


@router.get("/waste-by-category")
def waste_by_category(
    start: Optional[str] = None,
    end: Optional[str] = None,
    waste_category: Optional[str] = None,
    staff_experience: Optional[str] = None,
    special_event: Optional[int] = None,
):
    df = _apply_filters(start, end, waste_category, staff_experience, special_event)
    if df.empty:
        return []
    grouped = (
        df.groupby(C, dropna=False)[T]
        .agg(total_waste="sum", avg_waste="mean", records="count")
        .reset_index()
        .rename(columns={C: "category"})
        .sort_values("total_waste", ascending=False)
    )
    grouped["total_waste"] = grouped["total_waste"].round(2)
    grouped["avg_waste"] = grouped["avg_waste"].round(2)
    grouped["records"] = grouped["records"].astype(int)
    return json.loads(grouped.to_json(orient="records"))


@router.get("/waste-by-weekday")
def waste_by_weekday(
    start: Optional[str] = None,
    end: Optional[str] = None,
    waste_category: Optional[str] = None,
    staff_experience: Optional[str] = None,
    special_event: Optional[int] = None,
):
    df = _apply_filters(start, end, waste_category, staff_experience, special_event).copy()
    if df.empty:
        return []
    dt = pd.to_datetime(df[D], errors="coerce")
    df["day_of_week"] = dt.dt.dayofweek
    df["weekday"] = dt.dt.day_name()
    grouped = (
        df.groupby(["day_of_week", "weekday"], as_index=False)[T]
        .agg(total_waste="sum", avg_waste="mean", records="count")
        .sort_values("day_of_week")
    )
    grouped["total_waste"] = grouped["total_waste"].round(2)
    grouped["avg_waste"] = grouped["avg_waste"].round(2)
    return json.loads(grouped.to_json(orient="records"))


@router.get("/trend")
def trend(
    freq: str = "W",
    start: Optional[str] = None,
    end: Optional[str] = None,
    waste_category: Optional[str] = None,
    staff_experience: Optional[str] = None,
    special_event: Optional[int] = None,
):
    df = _apply_filters(start, end, waste_category, staff_experience, special_event).copy()
    if df.empty:
        return []
    df[D] = pd.to_datetime(df[D], errors="coerce")
    series = df.set_index(D)[T].resample(freq).sum().round(2)
    return [
        {"period": idx.strftime("%Y-%m-%d"), "total_waste": float(val)}
        for idx, val in series.items()
        if pd.notna(val)
    ]


@router.get("/scatter")
def scatter(
    x: str = "meals_served",
    y: str = T,
    limit: int = Query(500, ge=1, le=5000),
    start: Optional[str] = None,
    end: Optional[str] = None,
    waste_category: Optional[str] = None,
    staff_experience: Optional[str] = None,
    special_event: Optional[int] = None,
):
    df = _apply_filters(start, end, waste_category, staff_experience, special_event)
    if df.empty or x not in df.columns or y not in df.columns:
        return []
    cols = [col for col in [D, C, x, y] if col in df.columns and col not in {x, y}]
    subset = df[[x, y] + cols].dropna(subset=[x, y]).head(limit).copy()
    if D in subset.columns:
        subset[D] = pd.to_datetime(subset[D], errors="coerce").dt.strftime("%Y-%m-%d")
    return json.loads(subset.to_json(orient="records"))


@router.get("/records")
def records(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=500),
    search: str = "",
    sort_by: str = "",
    order: Literal["asc", "desc"] = "asc",
    start: Optional[str] = None,
    end: Optional[str] = None,
    waste_category: Optional[str] = None,
    staff_experience: Optional[str] = None,
    special_event: Optional[int] = None,
):
    df = _apply_filters(start, end, waste_category, staff_experience, special_event).copy()

    if search.strip():
        needle = search.strip()
        mask = df.astype(str).apply(
            lambda col: col.str.contains(needle, case=False, na=False, regex=False)
        ).any(axis=1)
        df = df[mask]

    if sort_by and sort_by in df.columns:
        df = df.sort_values(sort_by, ascending=(order == "asc"), na_position="last")

    total = int(len(df))
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    part = df.iloc[start_idx:end_idx].copy()

    if D in part.columns:
        part[D] = pd.to_datetime(part[D], errors="coerce").dt.strftime("%Y-%m-%d")

    part = part.replace({np.nan: None})
    return {
        "total": total,
        "page": page,
        "rows": json.loads(part.to_json(orient="records")),
    }