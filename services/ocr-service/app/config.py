import os

SERVICE_NAME = os.getenv("SERVICE_NAME", "ocr-service")
SERVICE_VERSION = os.getenv("SERVICE_VERSION", "0.1.0")
PORT = int(os.getenv("PORT", "8000"))
