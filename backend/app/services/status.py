"""Deterministic certification status calculation and date utilities."""

from __future__ import annotations

import datetime as dt
import os
from typing import Optional

from app.schemas import CertificationStatus

EXPIRING_SOON_WINDOW_DAYS = 30


def utc_now_iso() -> str:
    """Return current UTC timestamp formatted as YYYY-MM-DDTHH:mm:ss.sssZ."""
    now = dt.datetime.now(dt.timezone.utc)
    return now.strftime("%Y-%m-%dT%H:%M:%S.") + f"{now.microsecond // 1000:03d}Z"


def get_today(test_date_override: Optional[str] = None) -> dt.date:
    """Return the effective current UTC calendar date.

    Supports deterministic test-date injection via `test_date_override` or
    `TEST_DATE` environment variable when `ENV != 'production'`.
    """
    env = os.getenv("ENV", "development").strip().lower()
    env_test_date = os.getenv("TEST_DATE") or None

    if env == "production":
        if test_date_override is not None or env_test_date is not None:
            raise ValueError("Test date injection is not permitted when ENV=production")
        return dt.datetime.now(dt.timezone.utc).date()

    raw_date = test_date_override if test_date_override is not None else env_test_date
    if raw_date is not None:
        try:
            return dt.date.fromisoformat(raw_date.strip())
        except ValueError as exc:
            raise ValueError(
                f"Invalid test date '{raw_date}'. Expected ISO YYYY-MM-DD format."
            ) from exc

    return dt.datetime.now(dt.timezone.utc).date()


def derive_certification_status(
    expiration_date: Optional[dt.date],
    manually_expired: bool,
    today: dt.date,
) -> CertificationStatus:
    """Compute the deterministic lifecycle status for a certification.

    Rules:
    1. Manually expired certifications are always `Expired`.
    2. Certifications without an expiration date are `In Progress`.
    3. Certifications with `expiration_date < today` are `Expired`.
    4. Certifications expiring within 0..30 calendar days (inclusive) are `Expiring Soon`.
    5. Certifications expiring in 31+ calendar days are `Active`.
    """
    if manually_expired:
        return CertificationStatus.EXPIRED
    if expiration_date is None:
        return CertificationStatus.IN_PROGRESS
    if expiration_date < today:
        return CertificationStatus.EXPIRED
    if (expiration_date - today).days <= EXPIRING_SOON_WINDOW_DAYS:
        return CertificationStatus.EXPIRING_SOON
    return CertificationStatus.ACTIVE
