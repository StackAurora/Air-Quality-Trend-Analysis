import os
import logging
from typing import List, Dict, Any, Tuple, Optional


logger = logging.getLogger(__name__)


def _parse_weights(env_val: Optional[str]) -> Dict[str, float]:
    weights: Dict[str, float] = {}
    if not env_val:
        return weights
    try:
        parts = [p.strip() for p in env_val.split(',') if p.strip()]
        for part in parts:
            if '=' in part:
                k, v = part.split('=', 1)
                k = k.strip()
                try:
                    weights[k] = float(v)
                except Exception:
                    pass
    except Exception:
        logger.warning("Failed to parse AGG_WEIGHTS: %r", env_val)
    return weights


def _zscore_trim(values: List[Tuple[float, float]], z: float) -> List[Tuple[float, float]]:
    # values as (x, weight)
    if not values:
        return values
    xs = [x for x, _ in values]
    mean = sum(xs) / len(xs)
    var = sum((x - mean) ** 2 for x in xs) / max(1, len(xs) - 1)
    std = var ** 0.5
    if std == 0:
        return values
    kept: List[Tuple[float, float]] = []
    for x, w in values:
        if abs((x - mean) / std) <= z:
            kept.append((x, w))
    return kept


def _iqr_trim(values: List[Tuple[float, float]], k: float) -> List[Tuple[float, float]]:
    if not values:
        return values
    xs = sorted(x for x, _ in values)
    n = len(xs)
    if n < 4:
        return values
    q1 = xs[n // 4]
    q3 = xs[(3 * n) // 4]
    iqr = q3 - q1
    lo = q1 - k * iqr
    hi = q3 + k * iqr
    kept: List[Tuple[float, float]] = []
    for x, w in values:
        if lo <= x <= hi:
            kept.append((x, w))
    return kept


def _maybe_trim(values: List[Tuple[float, float]]) -> List[Tuple[float, float]]:
    # Config: AGG_TRIM (0/1), AGG_TRIM_METHOD (zscore|iqr), AGG_Z (default 3.0), AGG_IQR_K (default 1.5)
    if not values:
        return values
    try:
        do_trim = os.getenv('AGG_TRIM', '0') in ('1', 'true', 'True')
        if not do_trim:
            return values
