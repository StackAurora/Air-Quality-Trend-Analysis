# forecast_prophet.py (service)
from __future__ import annotations
import os
from datetime import datetime, timedelta
import numpy as np
import pandas as pd
from sqlalchemy import text
from sqlalchemy.orm import Session
from prophet import Prophet
from sklearn.metrics import mean_absolute_error, mean_squared_error
from joblib import dump, load
import logging

logger = logging.getLogger(__name__)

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
    # Simple imputation for small gaps
    df["pm25"] = df["pm25"].interpolate(limit_direction="both")

    return df  # columns: pm25 (float), index: hourly ts

def _model_path(city: str) -> str:
    """Generate safe filesystem path for model storage."""
    safe = city.lower().replace(" ", "_")
    return os.path.join(MODELS_DIR, f"{safe}_prophet.joblib")

def train_prophet(df: pd.DataFrame) -> Prophet:
    """
    Build a Prophet model for hourly PM2.5 forecasting.
    Prophet expects DataFrame with 'ds' (datetime) and 'y' (target) columns.

    Configuration:
    - Daily seasonality enabled (24-hour pattern)
    - Weekly seasonality enabled (7-day pattern)
    - Yearly seasonality disabled (not enough data typically)
    - Changepoint prior scale: controls flexibility (0.05 = moderate)
    - Seasonality prior scale: controls seasonality strength (10.0 = default)
    """
