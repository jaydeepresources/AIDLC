"""Shared FastAPI dependencies for routers."""

from __future__ import annotations

import datetime as dt
from typing import Optional

from fastapi import Header, HTTPException, status

from app.services.status import get_today


def get_effective_today(
    x_test_date: Optional[str] = Header(default=None, alias="X-Test-Date"),
) -> dt.date:
    """Resolve the current UTC date, respecting non-production test-date overrides."""
    try:
        return get_today(test_date_override=x_test_date)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
