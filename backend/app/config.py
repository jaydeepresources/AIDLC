"""Application configuration and environment settings."""

from __future__ import annotations

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DB_PATH = BASE_DIR / "cert_tracker.db"


class Settings:
    """Runtime settings loaded from environment variables."""

    def __init__(self) -> None:
        self.env: str = os.getenv("ENV", "development").strip().lower()
        self.database_url: str = os.getenv(
            "DATABASE_URL", f"sqlite:///{DEFAULT_DB_PATH}"
        )
        self.auto_seed: bool = os.getenv("AUTO_SEED", "true").strip().lower() in (
            "1",
            "true",
            "yes",
        )
        self.test_date: str | None = os.getenv("TEST_DATE") or None

        if self.env == "production" and self.test_date is not None:
            raise RuntimeError(
                "TEST_DATE injection is strictly prohibited when ENV=production."
            )


def get_settings() -> Settings:
    """Return current application settings."""
    return Settings()
