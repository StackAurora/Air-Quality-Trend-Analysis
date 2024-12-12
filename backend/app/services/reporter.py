import base64
import os
import io
import logging
from datetime import datetime
from typing import Dict, Any, List, Optional

from PIL import Image as PILImage  # pillow for dimension reading
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, HRFlowable, PageBreak

from ..schemas import ReportIn


logger = logging.getLogger("airq")


def _decode_base64_image(data_b64: str) -> Optional[bytes]:
    try:
        if not data_b64:
            return None
        if "," in data_b64 and data_b64.strip().lower().startswith("data:image"):
            data_b64 = data_b64.split(",", 1)[1]
        return base64.b64decode(data_b64)
    except Exception as e:
        logger.warning("Failed to decode base64 image: %s", e)
        return None


def _scaled_image(img_bytes: bytes, max_width_pts: float) -> Optional[Image]:
    try:
        with PILImage.open(io.BytesIO(img_bytes)) as pil:
            w, h = pil.size
            if w == 0 or h == 0:
                return None
            scale = max_width_pts / float(w)
            new_w = max_width_pts
            new_h = float(h) * scale
        return Image(io.BytesIO(img_bytes), width=new_w, height=new_h)
    except Exception as e:
        logger.warning("Failed to scale/embed image: %s", e)
        return None


ACCENT = os.getenv("AIRSENSE_ACCENT_HEX", "#22C55E")


def _metrics_table(metrics: Dict[str, Any]) -> Optional[Table]:
    if not metrics:
        return None
    rows = [["Metric", "Value"]]
    for k, v in metrics.items():
        rows.append([str(k).replace("_", " ").title(), str(v)])
    t = Table(rows, hAlign='LEFT')
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#111827")),
