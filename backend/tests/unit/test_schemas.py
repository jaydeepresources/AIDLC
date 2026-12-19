"""Unit tests for Pydantic request/response schema validation rules."""

from __future__ import annotations

import datetime as dt

import pytest
from pydantic import ValidationError

from app.schemas import (
    CertificationCreate,
    CertificationUpdate,
    EmployeeCreate,
    EmployeeUpdate,
)


class TestEmployeeSchemas:
    """Verify employee schema validation constraints."""

    def test_employee_create_rejects_blank_fields(self) -> None:
        with pytest.raises(ValidationError):
            EmployeeCreate(
                employee_id="   ",
                name="Alice",
                email="alice@example.com",
                department="Eng",
                role="Dev",
            )

    def test_employee_create_rejects_invalid_email(self) -> None:
        with pytest.raises(ValidationError):
            EmployeeCreate(
                employee_id="EMP-1",
                name="Alice",
                email="not-an-email",
                department="Eng",
                role="Dev",
            )

    def test_employee_update_rejects_employee_id_even_in_partial_payload(self) -> None:
        with pytest.raises(ValidationError):
            EmployeeUpdate(employee_id="EMP-999", name="Alice Updated")  # type: ignore[call-arg]

    def test_employee_update_rejects_empty_payload(self) -> None:
        with pytest.raises(ValidationError):
            EmployeeUpdate()


class TestCertificationSchemas:
    """Verify certification schema validation constraints."""

    def test_certification_create_rejects_blank_name(self) -> None:
        with pytest.raises(ValidationError):
            CertificationCreate(
                employee_id="EMP-1",
                name="   ",
                issuing_authority="AWS",
                date_achieved=dt.date(2026, 1, 1),
            )

    def test_certification_update_rejects_status_field(self) -> None:
        with pytest.raises(ValidationError):
            CertificationUpdate(status="Active")  # type: ignore[call-arg]

    def test_certification_update_rejects_employee_id(self) -> None:
        with pytest.raises(ValidationError):
            CertificationUpdate(employee_id="EMP-2", remarks="Updated")

    def test_certification_update_rejects_empty_payload(self) -> None:
        with pytest.raises(ValidationError):
            CertificationUpdate()
