import logging
from datetime import datetime, date, timedelta
from typing import List, Dict, Any, Optional

import requests

from .normalize import make_row, parse_ts


logger = logging.getLogger(__name__)

BASE_URL = "https://api.openaq.org/v2"
TIMEOUT = 15  # seconds
RETRIES = 2


def _req(url: str, params: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    for i in range(RETRIES + 1):
        try:
            r = requests.get(url, params=params, timeout=TIMEOUT)
            if r.status_code == 200:
                return r.json()
            logger.warning("OpenAQ non-200: %s %s", r.status_code, r.text[:200])
        except Exception as e:
            logger.warning("OpenAQ request failed (try %s): %s", i + 1, e)
    return None


def fetch_openaq(city: str, start: date, end: date, lat: float = None, lon: float = None) -> List[Dict[str, Any]]:
    rows: List[Dict[str, Any]] = []
    try:
        # OpenAQ measurements endpoint: we will fetch PM2.5 and PM10 separately and then merge by timestamp
        start_dt = datetime.combine(start, datetime.min.time())
        end_dt = datetime.combine(end + timedelta(days=1), datetime.min.time())  # inclusive end day

        params_base = {
            "limit": 100,
            "page": 1,
            "offset": 0,
            "parameter": "pm25",
            "date_from": start_dt.isoformat() + "Z",
            "date_to": end_dt.isoformat() + "Z",
            "order_by": "datetime",
            "sort": "asc",
        }
        if city:
            params_base["city"] = city
        if lat is not None and lon is not None:
            params_base["coordinates"] = f"{lat},{lon}"
            params_base["radius"] = 20000

        def fetch_param(param: str) -> List[Dict[str, Any]]:
            merged: List[Dict[str, Any]] = []
            params = dict(params_base)
            params["parameter"] = param
            page = 1
            while True:
