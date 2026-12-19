"""Employee lifecycle service operations."""

from __future__ import annotations

import logging
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import Student
from app.schemas import Employee, EmployeeCreate, EmployeeUpdate
from app.services.status import utc_now_iso

logger = logging.getLogger(__name__)


def _to_employee_schema(student: Student) -> Employee:
    return Employee(
        id=student.id,
        employee_id=student.employee_id,
        name=student.name,
        email=student.email,
        department=student.department,
        role=student.role,
        created_at_utc=student.created_at_utc,
        updated_at_utc=student.updated_at_utc,
    )


def list_employees(db: Session, search: Optional[str] = None) -> list[Employee]:
    """List employees ordered by name, then employee_id, with optional search."""
    stmt = select(Student)
    if search and search.strip():
        term = f"%{search.strip().lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(Student.name).like(term),
                func.lower(Student.employee_id).like(term),
            )
        )
    stmt = stmt.order_by(func.lower(Student.name).asc(), Student.employee_id.asc())
    rows = db.scalars(stmt).all()
    return [_to_employee_schema(row) for row in rows]


def get_employee_by_employee_id(db: Session, employee_id: str) -> Employee:
    """Fetch a single employee by public `employee_id`, or raise 404."""
    student = db.scalar(select(Student).where(Student.employee_id == employee_id))
    if student is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee '{employee_id}' not found",
        )
    return _to_employee_schema(student)


def create_employee(db: Session, payload: EmployeeCreate) -> Employee:
    """Register a new employee, rejecting duplicate `employee_id` with 409."""
    existing = db.scalar(
        select(Student).where(
            func.lower(Student.employee_id) == payload.employee_id.lower()
        )
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Employee ID '{payload.employee_id}' already exists",
        )

    now = utc_now_iso()
    student = Student(
        employee_id=payload.employee_id,
        name=payload.name,
        email=str(payload.email),
        department=payload.department,
        role=payload.role,
        created_at_utc=now,
        updated_at_utc=now,
    )
    db.add(student)
    try:
        db.commit()
        db.refresh(student)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Employee ID '{payload.employee_id}' already exists",
        ) from exc

    logger.info("Created employee employee_id=%s id=%s", student.employee_id, student.id)
    return _to_employee_schema(student)


def update_employee(
    db: Session, employee_id: str, payload: EmployeeUpdate
) -> Employee:
    """Update editable metadata for an existing employee."""
    student = db.scalar(select(Student).where(Student.employee_id == employee_id))
    if student is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee '{employee_id}' not found",
        )

    update_data = payload.model_dump(exclude_unset=True)
    if "name" in update_data and update_data["name"] is not None:
        student.name = update_data["name"]
    if "email" in update_data and update_data["email"] is not None:
        student.email = str(update_data["email"])
    if "department" in update_data and update_data["department"] is not None:
        student.department = update_data["department"]
    if "role" in update_data and update_data["role"] is not None:
        student.role = update_data["role"]

    student.updated_at_utc = utc_now_iso()
    db.commit()
    db.refresh(student)

    logger.info("Updated employee employee_id=%s", student.employee_id)
    return _to_employee_schema(student)
