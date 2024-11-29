import logging
from datetime import datetime, date
from typing import List, Dict, Any, Optional

import requests
from bs4 import BeautifulSoup  # type: ignore

from .normalize import make_row, parse_ts


logger = logging.getLogger(__name__)

HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; AirQualityBot/1.0; +https://example.com/contact)",
}
TIMEOUT = 15
RETRIES = 2


def _get(url: str) -> Optional[str]:
    for i in range(RETRIES + 1):
        try:
            r = requests.get(url, headers=HEADERS, timeout=TIMEOUT)
            if r.status_code == 200:
                return r.text
            logger.warning("IQAir non-200: %s", r.status_code)
        except Exception as e:
            logger.warning("IQAir request failed (try %s): %s", i + 1, e)
    return None


def _guess_city_path(city: str) -> str:
    # Basic slug guess; real implementation may need mapping
    slug = city.strip().lower().replace(" ", "-")
    return f"https://www.iqair.com/{slug}"


def fetch_iqair(city: str, start: date, end: date, lat: float = None, lon: float = None) -> List[Dict[str, Any]]:
    rows: List[Dict[str, Any]] = []
    try:
        url = _guess_city_path(city)
        html = _get(url)
        if not html:
            return rows
        soup = BeautifulSoup(html, "html.parser")

        # Try to locate hourly/historical blocks; site structure may change
        # Fallback: parse current card
        candidates = []
        try:
            # Example selectors (subject to change):
            for card in soup.select('[data-testid="history"] [data-testid="hour"]'):
                ts_text = card.get("data-time") or card.get_text(" ")
