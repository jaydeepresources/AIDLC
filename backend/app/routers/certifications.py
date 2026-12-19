"""Certification REST API endpoints."""

from __future__ import annotations

import datetime as dt
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.routers.dependencies import get_effective_today
from app.schemas import (
    Certification,
    CertificationCreate,
    CertificationStatus,
    CertificationUpdate,
    RenewalRequest,
)
from app.services import certification_service

router = APIRouter(prefix="/certifications", tags=["Certifications"])


@router.get("", response_model=list[Certification], operation_id="listCertifications")
def list_certifications(
    search: Optional[str] = Query(default=None, max_length=200),
    cert_status: Optional[CertificationStatus] = Query(default=None, alias="status"),
    timeline: Optional[int] = Query(default=None),
    today: dt.date = Depends(get_effective_today),
    db: Session = Depends(get_db),
) -> list[Certification]:
    """Search and filter certifications."""
    if timeline is not None and timeline not in (30, 60, 90):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="timeline must be one of 30, 60, or 90",
        )
    return certification_service.list_certifications(
        db=db,
        today=today,
        search=search,
        cert_status=cert_status,
        timeline=timeline,
    )


@router.post(
    "",
    response_model=Certification,
    status_code=status.HTTP_201_CREATED,
    operation_id="createCertification",
)
def create_certification(
    payload: CertificationCreate,
    today: dt.date = Depends(get_effective_today),
    db: Session = Depends(get_db),
) -> Certification:
    """Add a certification to an existing employee."""
    return certification_service.create_certification(db=db, payload=payload, today=today)


@router.get(
    "/{certification_id}",
    response_model=Certification,
    operation_id="getCertification",
)
def get_certification(
    certification_id: int = Path(..., ge=1),
    today: dt.date = Depends(get_effective_today),
    db: Session = Depends(get_db),
) -> Certification:
    """Read a certification by ID."""
    return certification_service.get_certification(
        db=db, cert_id=certification_id, today=today
    )


@router.patch(
    "/{certification_id}",
    response_model=Certification,
    operation_id="updateCertification",
)
def update_certification(
    payload: CertificationUpdate,
    certification_id: int = Path(..., ge=1),
    today: dt.date = Depends(get_effective_today),
    db: Session = Depends(get_db),
) -> Certification:
    """Edit editable certification metadata."""
    return certification_service.update_certification(
        db=db, cert_id=certification_id, payload=payload, today=today
    )


@router.post(
    "/{certification_id}/renew",
    response_model=Certification,
    operation_id="renewCertification",
)
def renew_certification(
    payload: RenewalRequest,
    certification_id: int = Path(..., ge=1),
    today: dt.date = Depends(get_effective_today),
    db: Session = Depends(get_db),
) -> Certification:
    """Renew a certification atomically."""
    return certification_service.renew_certification(
        db=db, cert_id=certification_id, payload=payload, today=today
    )


@router.post(
    "/{certification_id}/expire",
    response_model=Certification,
    operation_id="expireCertification",
)
def expire_certification(
    certification_id: int = Path(..., ge=1),
    today: dt.date = Depends(get_effective_today),
    db: Session = Depends(get_db),
) -> Certification:
    """Manually expire a certification."""
    return certification_service.expire_certification(
        db=db, cert_id=certification_id, today=today
    )
