
from typing import Optional
from app.config import COLS
from app.data_service import get_df

DATE = COLS["date"]
CAT = COLS["category"]
TARGET = COLS["target"]


def total_waste(start: Optional[str] = None, end: Optional[str] = None) -> dict:
    df = get_df()
    if start:
        df = df[df[DATE] >= start]
    if end:
        df = df[df[DATE] <= end]
    return {
        "total_waste_kg": round(float(df[TARGET].sum()), 2),
        "records": int(len(df)),
    }


def top_categories(n: int = 3) -> dict:
    n = max(1, int(n))
    s = get_df().groupby(CAT)[TARGET].sum().sort_values(ascending=False).head(n)
    return {str(k): round(float(v), 2) for k, v in s.items()}


def average_waste_by_category() -> dict:
    s = get_df().groupby(CAT)[TARGET].mean().sort_values(ascending=False)
    return {str(k): round(float(v), 2) for k, v in s.items()}


def highest_waste_day() -> dict:
    df = get_df()
    row = df.sort_values(TARGET, ascending=False).iloc[0]
    date_val = row[DATE]
    date_str = date_val.strftime("%Y-%m-%d") if hasattr(date_val, "strftime") else str(date_val)
    return {
        "date": date_str,
        "waste_kg": round(float(row[TARGET]), 2),
    }


def waste_on_special_events() -> dict:
    df = get_df()
    if "special_event" not in df.columns:
        return {"error": "special_event column not found"}
    s = df.groupby("special_event")[TARGET].mean()
    return {
        "average_on_event_days_kg": round(float(s.get(1, 0.0)), 2),
        "average_on_normal_days_kg": round(float(s.get(0, 0.0)), 2),
    }


def average_waste_by_staff_experience() -> dict:
    df = get_df()
    if "staff_experience" not in df.columns:
        return {"error": "staff_experience column not found"}
    s = df.groupby("staff_experience")[TARGET].mean().sort_values(ascending=False)
    return {str(k): round(float(v), 2) for k, v in s.items()}


TOOLS = {
    "total_waste": {
        "fn": total_waste,
        "description": "Total waste in kg, optional start and end date (YYYY-MM-DD).",
    },
    "top_categories": {
        "fn": top_categories,
        "description": "Top n waste categories by total waste. arg: n",
    },
    "average_waste_by_category": {
        "fn": average_waste_by_category,
        "description": "Average waste per record for each waste category.",
    },
    "highest_waste_day": {
        "fn": highest_waste_day,
        "description": "The single day with the most waste.",
    },
    "waste_on_special_events": {
        "fn": waste_on_special_events,
        "description": "Average waste on special-event days versus normal days.",
    },
    "average_waste_by_staff_experience": {
        "fn": average_waste_by_staff_experience,
        "description": "Average waste for each staff experience level.",
    },
}


def tool_descriptions() -> str:
    return "\n".join(f"- {k}: {v['description']}" for k, v in TOOLS.items())


def run_stat(name: str, args: Optional[dict] = None) -> dict:
    if name not in TOOLS:
        return {"error": f"unknown tool {name}"}
    try:
        return TOOLS[name]["fn"](**(args or {}))
    except Exception as e:
        return {"error": str(e)}