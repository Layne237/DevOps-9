# ocr-service

| | |
|---|---|
| Owner | **ATANGA KING DAVID** (`atanga`) |
| Port | 8000 |
| Stack | Python 3.12, FastAPI, Tesseract OCR (Google Cloud Vision as fallback) |
| Requirements | FR-S04 |
| Stitch screens | Scan notebook (OCR camera), Review OCR drafts |
| Events | Publishes `ocr.drafts_ready` |

## Endpoints to build
- `POST /ocr/scan` (multipart image) -> list of drafts `{crop, quantity, unit, price, confidence}`
- `GET /ocr/jobs/:id`

Already done: `GET /health`, `GET /metrics`. Sample input photo: `docs/design/stitch/ocr-sample-notebook.png`.

## Run locally
```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000
pytest
ruff check . && ruff format --check .
```
