"""Employee REST API endpoints."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, Path, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import Employee, EmployeeCreate, EmployeeUpdate
from app.services import employee_service

router = APIRouter(prefix="/employees", tags=["Employees"])


@router.get("", response_model=list[Employee], operation_id="listEmployees")
def list_employees(
    search: Optional[str] = Query(default=None, max_length=200),
    db: Session = Depends(get_db),
) -> list[Employee]:
    """List employees ordered by name, then Employee ID."""
    return employee_service.list_employees(db, search=search)


@router.post(
    "",
    response_model=Employee,
    status_code=status.HTTP_201_CREATED,
    operation_id="createEmployee",
)
def create_employee(
    payload: EmployeeCreate,
    db: Session = Depends(get_db),
) -> Employee:
    """Register a new employee."""
    return employee_service.create_employee(db, payload)


@router.get(
    "/{employee_id}",
    response_model=Employee,
    operation_id="getEmployee",
)
def get_employee(
    employee_id: str = Path(..., min_length=1, max_length=100),
    db: Session = Depends(get_db),
) -> Employee:
    """Read an employee by Employee ID."""
    return employee_service.get_employee_by_employee_id(db, employee_id)


@router.patch(
    "/{employee_id}",
    response_model=Employee,
    operation_id="updateEmployee",
)
def update_employee(
    payload: EmployeeUpdate,
    employee_id: str = Path(..., min_length=1, max_length=100),
    db: Session = Depends(get_db),
) -> Employee:
    """Update editable employee metadata."""
    return employee_service.update_employee(db, employee_id, payload)
