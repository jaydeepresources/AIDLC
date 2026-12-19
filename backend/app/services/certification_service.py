"""Certification lifecycle service operations."""

from __future__ import annotations

import datetime as dt
import logging
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models import Certification as CertificationModel
from app.models import Student, StudentCertification
from app.schemas import (
    Certification,
    CertificationCreate,
    CertificationStatus,
    CertificationUpdate,
    RenewalRequest,
)
from app.services.status import derive_certification_status, utc_now_iso

logger = logging.getLogger(__name__)


def _to_certification_schema(
    cert: CertificationModel, student: Student, today: dt.date
) -> Certification:
    date_achieved = dt.date.fromisoformat(cert.date_achieved)
    expiration_date = (
        dt.date.fromisoformat(cert.expiration_date)
        if cert.expiration_date is not None
        else None
    )
    derived_status = derive_certification_status(
        expiration_date=expiration_date,
        manually_expired=bool(cert.manually_expired),
        today=today,
    )
    return Certification(
        id=cert.id,
        employee_id=student.employee_id,
        employee_name=student.name,
        name=cert.name,
        issuing_authority=cert.issuing_authority,
        date_achieved=date_achieved,
        expiration_date=expiration_date,
        status=derived_status,
        remarks=cert.remarks,
        created_at_utc=cert.created_at_utc,
        updated_at_utc=cert.updated_at_utc,
    )


def _validate_certification_dates(
    date_achieved: dt.date,
    expiration_date: Optional[dt.date],
    today: dt.date,
) -> None:
    if date_achieved > today:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="date_achieved cannot be later than today",
        )
    if expiration_date is not None and expiration_date <= date_achieved:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="expiration_date must be strictly later than date_achieved",
        )


def _ensure_no_duplicate_for_employee(
    db: Session,
    student_id: int,
    name: str,
    issuing_authority: str,
    exclude_cert_id: Optional[int] = None,
) -> None:
    stmt = (
        select(CertificationModel)
        .join(
            StudentCertification,
            StudentCertification.certification_id == CertificationModel.id,
        )
        .where(
            StudentCertification.student_id == student_id,
            func.lower(CertificationModel.name) == name.lower(),
            func.lower(CertificationModel.issuing_authority)
            == issuing_authority.lower(),
        )
    )
    if exclude_cert_id is not None:
        stmt = stmt.where(CertificationModel.id != exclude_cert_id)

    duplicate = db.scalar(stmt)
    if duplicate is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Certification '{name}' from '{issuing_authority}' "
                "already exists for this employee"
            ),
        )


def _get_cert_and_student(
    db: Session, cert_id: int
) -> tuple[CertificationModel, Student]:
    assoc = db.scalar(
        select(StudentCertification)
        .options(
            joinedload(StudentCertification.certification),
            joinedload(StudentCertification.student),
        )
        .where(StudentCertification.certification_id == cert_id)
    )
    if assoc is None or assoc.certification is None or assoc.student is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Certification {cert_id} not found",
        )
    return assoc.certification, assoc.student


def list_certifications(
    db: Session,
    today: dt.date,
    search: Optional[str] = None,
    cert_status: Optional[CertificationStatus] = None,
    timeline: Optional[int] = None,
) -> list[Certification]:
    """List certifications ordered by name with optional search, status, and timeline filters."""
    stmt = (
        select(StudentCertification)
        .join(CertificationModel, StudentCertification.certification_id == CertificationModel.id)
        .join(Student, StudentCertification.student_id == Student.id)
        .options(
            joinedload(StudentCertification.certification),
            joinedload(StudentCertification.student),
        )
        .order_by(func.lower(CertificationModel.name).asc(), CertificationModel.id.asc())
    )
    associations = db.scalars(stmt).all()

    search_term = search.strip().lower() if search and search.strip() else None
    results: list[Certification] = []
    window_end = today + dt.timedelta(days=timeline) if timeline is not None else None

    for assoc in associations:
        cert = assoc.certification
        student = assoc.student
        if search_term is not None:
            if not (
                search_term in student.name.lower()
                or search_term in student.employee_id.lower()
                or search_term in cert.name.lower()
            ):
                continue

        schema_obj = _to_certification_schema(cert, student, today)

        if cert_status is not None and schema_obj.status != cert_status:
            continue

        if window_end is not None:
            if (
                schema_obj.expiration_date is None
                or schema_obj.expiration_date < today
                or schema_obj.expiration_date > window_end
            ):
                continue

        results.append(schema_obj)

    return results


def get_certification(
    db: Session, cert_id: int, today: dt.date
) -> Certification:
    """Fetch a single certification by ID, or raise 404."""
    cert, student = _get_cert_and_student(db, cert_id)
    return _to_certification_schema(cert, student, today)


def create_certification(
    db: Session, payload: CertificationCreate, today: dt.date
) -> Certification:
    """Create a certification and associate it with an existing employee."""
    student = db.scalar(
        select(Student).where(Student.employee_id == payload.employee_id)
    )
    if student is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee '{payload.employee_id}' not found",
        )

    _validate_certification_dates(
        date_achieved=payload.date_achieved,
        expiration_date=payload.expiration_date,
        today=today,
    )
    _ensure_no_duplicate_for_employee(
        db=db,
        student_id=student.id,
        name=payload.name,
        issuing_authority=payload.issuing_authority,
    )

    now = utc_now_iso()
    cert = CertificationModel(
        name=payload.name,
        issuing_authority=payload.issuing_authority,
        date_achieved=payload.date_achieved.isoformat(),
        expiration_date=(
            payload.expiration_date.isoformat()
            if payload.expiration_date is not None
            else None
        ),
        remarks=payload.remarks,
        manually_expired=0,
        created_at_utc=now,
        updated_at_utc=now,
    )
    db.add(cert)
    db.flush()

    assoc = StudentCertification(student_id=student.id, certification_id=cert.id)
    db.add(assoc)
    db.commit()
    db.refresh(cert)

    logger.info(
        "Created certification id=%s name=%s employee_id=%s",
        cert.id,
        cert.name,
        student.employee_id,
    )
    return _to_certification_schema(cert, student, today)


def update_certification(
    db: Session, cert_id: int, payload: CertificationUpdate, today: dt.date
) -> Certification:
    """Edit certification metadata atomically and recalculate derived status."""
    cert, student = _get_cert_and_student(db, cert_id)
    update_data = payload.model_dump(exclude_unset=True)

    new_name = update_data.get("name", cert.name)
    new_authority = update_data.get("issuing_authority", cert.issuing_authority)
    new_date_achieved = update_data.get(
        "date_achieved", dt.date.fromisoformat(cert.date_achieved)
    )
    if "expiration_date" in update_data:
        new_expiration_date = update_data["expiration_date"]
    else:
        new_expiration_date = (
            dt.date.fromisoformat(cert.expiration_date)
            if cert.expiration_date is not None
            else None
        )

    _validate_certification_dates(
        date_achieved=new_date_achieved,
        expiration_date=new_expiration_date,
        today=today,
    )
    _ensure_no_duplicate_for_employee(
        db=db,
        student_id=student.id,
        name=new_name,
        issuing_authority=new_authority,
        exclude_cert_id=cert.id,
    )

    cert.name = new_name
    cert.issuing_authority = new_authority
    cert.date_achieved = new_date_achieved.isoformat()
    cert.expiration_date = (
        new_expiration_date.isoformat() if new_expiration_date is not None else None
    )
    if "remarks" in update_data:
        cert.remarks = update_data["remarks"]

    cert.updated_at_utc = utc_now_iso()
    db.commit()
    db.refresh(cert)

    logger.info("Updated certification id=%s", cert.id)
    return _to_certification_schema(cert, student, today)


def renew_certification(
    db: Session, cert_id: int, payload: RenewalRequest, today: dt.date
) -> Certification:
    """Renew a certification atomically, clearing `manually_expired`."""
    cert, student = _get_cert_and_student(db, cert_id)

    if payload.date_achieved > today:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Renewal date_achieved cannot be later than today",
        )
    if payload.expiration_date <= today:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Renewal expiration_date must be in the future",
        )
    if payload.expiration_date <= payload.date_achieved:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Renewal expiration_date must be strictly later than date_achieved",
        )

    cert.date_achieved = payload.date_achieved.isoformat()
    cert.expiration_date = payload.expiration_date.isoformat()
    if "remarks" in payload.model_fields_set:
        cert.remarks = payload.remarks
    cert.manually_expired = 0
    cert.updated_at_utc = utc_now_iso()

    db.commit()
    db.refresh(cert)

    logger.info("Renewed certification id=%s", cert.id)
    return _to_certification_schema(cert, student, today)


def expire_certification(
    db: Session, cert_id: int, today: dt.date
) -> Certification:
    """Manually mark a certification as Expired."""
    cert, student = _get_cert_and_student(db, cert_id)
    cert.manually_expired = 1
    cert.updated_at_utc = utc_now_iso()

    db.commit()
    db.refresh(cert)

    logger.info("Manually expired certification id=%s", cert.id)
    return _to_certification_schema(cert, student, today)
