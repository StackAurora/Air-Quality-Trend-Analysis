from __future__ import annotations
import os
from datetime import timedelta
import numpy as np
import pandas as pd
from sqlalchemy import text
from sqlalchemy.orm import Session
from statsmodels.tsa.statespace.sarimax import SARIMAX
from sklearn.metrics import mean_absolute_error, mean_squared_error
from joblib import dump, load

MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "models")
os.makedirs(MODELS_DIR, exist_ok=True)

def _load_series(db: Session, city: str, days: int) -> pd.DataFrame:
    """Pull last N days from MySQL as a pandas hourly series (pm2.5 as target)."""

    rows = db.execute(text("""
                           SELECT ts, pm25
                           FROM measurements
                           WHERE city = :city
                             AND source = 'aggregated'
                             AND ts >= DATE_SUB(NOW(), INTERVAL :days DAY)
                           ORDER BY ts
                           """), {"city": city, "days": days}).mappings().all()

    if not rows:
        raise ValueError(f"No data found for {city} in last {days} days. Run /scrape first.")

    df = pd.DataFrame(rows)
    df["ts"] = pd.to_datetime(df["ts"])
    df = df.set_index("ts").sort_index()
    # Ensure hourly frequency and fill small gaps
    df = df.asfreq("H")
    # simple imputation for small gaps
    df["pm25"] = df["pm25"].interpolate(limit_direction="both")

    return df  # columns: pm25 (float), index: hourly ts

def _model_path(city: str) -> str:
    safe = city.lower().replace(" ", "_")
    return os.path.join(MODELS_DIR, f"{safe}_sarimax.joblib")

def train_sarimax(df: pd.DataFrame) -> SARIMAX:
    """
    Build a sensible default SARIMAX for hourly PM2.5.
    - Differencing (d=1) for trend
    - Seasonal weekly pattern for hourly data: 24*7=168
      -> seasonal order (P,D,Q,168)
    - Keep it modest to train fast.
    """
    # Basic sanity: drop any remaining NaNs
    y = df["pm25"].astype(float).fillna(method="ffill").fillna(method="bfill")

    # Try a simple configuration; tweak later if needed
    order = (1, 1, 1)
    seasonal_order = (1, 0, 1, 24)  # daily seasonality is often present; weekly = 168 if you have lots of data
    # If you have >= 14 days, consider (1,0,1,24) or (1,0,1,168); (24) is lighter.
