"""AgroLink OCR service: turns a photo of a handwritten stock/price list into draft listings."""

import time

from fastapi import FastAPI, Response
from prometheus_client import CONTENT_TYPE_LATEST, generate_latest

from app.config import SERVICE_NAME, SERVICE_VERSION

app = FastAPI(title="AgroLink OCR service", version=SERVICE_VERSION)
_started = time.time()


@app.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "service": SERVICE_NAME,
        "version": SERVICE_VERSION,
        "uptime": round(time.time() - _started),
    }


@app.get("/metrics")
def metrics() -> Response:
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)


# TODO (FR-S04): POST /ocr/scan  -> accept an image, run Tesseract, parse lines such as
# "Tomates 40 caisses 14000F" into {crop, quantity, unit, price, confidence} drafts,
# then publish `ocr.drafts_ready` for product-service.
