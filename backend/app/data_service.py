
from functools import lru_cache
from typing import Optional
import pandas as pd
from app.config import COLS, DATA_PATH


@lru_cache(maxsize=1)
def get_df() -> pd.DataFrame:
    df = pd.read_csv(DATA_PATH, parse_dates=[COLS["date"]])
    return df.sort_values(COLS["date"]).reset_index(drop=True)


def filter_df(
    start: Optional[str] = None,
    end: Optional[str] = None,
    waste_category: Optional[str] = None,
    staff_experience: Optional[str] = None,
    special_event: Optional[int] = None,
) -> pd.DataFrame:
    df = get_df()
    if start:
        df = df[df[COLS["date"]] >= pd.to_datetime(start)]
    if end:
        df = df[df[COLS["date"]] <= pd.to_datetime(end)]
    if waste_category:
        df = df[df[COLS["category"]] == waste_category]
    if staff_experience:
        df = df[df[COLS["staff"]] == staff_experience]
    if special_event is not None:
        df = df[df["special_event"] == special_event]
    return df