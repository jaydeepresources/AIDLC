"""Health check endpoint."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse, operation_id="getHealth")
def get_health(db: Session = Depends(get_db)) -> HealthResponse:
    """Read service health and current database schema version."""
    try:
        row = db.execute(text("SELECT version_num FROM alembic_version LIMIT 1")).first()
        schema_version = str(row[0]) if row else "unknown"
    except Exception:
        schema_version = "unknown"
    return HealthResponse(status="ok", schema_version=schema_version)
