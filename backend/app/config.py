"""Environment-backed application settings."""

from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv


ENV_FILE = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_FILE)

PROJECT_NAME: str = os.getenv("PROJECT_NAME", "BriefReady API")
API_VERSION: str = os.getenv("API_VERSION", "1.0.0")
DEBUG: bool = os.getenv("DEBUG", "false").strip().lower() in {"1", "true", "yes", "on"}
# Reserved for the later LLM integration phase. It is intentionally unused.
GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")

_raw_origins = os.getenv(
    "FRONTEND_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)
FRONTEND_ORIGINS: list[str] = [
    origin.strip().rstrip("/")
    for origin in _raw_origins.split(",")
    if origin.strip()
]
