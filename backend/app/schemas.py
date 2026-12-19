"""Pydantic v2 request and response schemas conforming to specs/sa/api_design.yaml."""

from __future__ import annotations

import datetime as dt
from enum import Enum
from typing import Any, Literal, Optional, Union

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator


def _require_non_blank(value: str, field_name: str) -> str:
    """Strip surrounding whitespace and reject blank strings."""
    stripped = value.strip()
    if not stripped:
        raise ValueError(f"{field_name} must not be blank")
    return stripped


class CertificationStatus(str, Enum):
    """Allowed derived certification lifecycle statuses."""

    IN_PROGRESS = "In Progress"
    ACTIVE = "Active"
    EXPIRING_SOON = "Expiring Soon"
    EXPIRED = "Expired"
    RENEWED = "Renewed"


class HealthResponse(BaseModel):
    """Health check response schema."""

    model_config = ConfigDict(extra="forbid")

    status: Literal["ok"]
    schema_version: str


class EmployeeCreate(BaseModel):
    """Request payload for registering a new employee."""

    model_config = ConfigDict(extra="forbid")

    employee_id: str = Field(..., min_length=1, max_length=100)
    name: str = Field(..., min_length=1, max_length=200)
    email: EmailStr = Field(..., max_length=320)
    department: str = Field(..., min_length=1, max_length=100)
    role: str = Field(..., min_length=1, max_length=100)

    @field_validator("employee_id", "name", "department", "role")
    @classmethod
    def validate_non_blank(cls, v: str, info) -> str:
        return _require_non_blank(v, info.field_name)


class EmployeeUpdate(BaseModel):
    """Request payload for updating editable employee metadata.

    `extra="forbid"` rejects `employee_id` changes even in partial payloads.
    """

    model_config = ConfigDict(extra="forbid")

    name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    email: Optional[EmailStr] = Field(default=None, max_length=320)
    department: Optional[str] = Field(default=None, min_length=1, max_length=100)
    role: Optional[str] = Field(default=None, min_length=1, max_length=100)

    @field_validator("name", "department", "role")
    @classmethod
    def validate_non_blank_optional(cls, v: Optional[str], info) -> Optional[str]:
        if v is None:
            return None
        return _require_non_blank(v, info.field_name)

    @model_validator(mode="after")
    def check_at_least_one_field(self) -> EmployeeUpdate:
        if all(
            getattr(self, field) is None
            for field in ("name", "email", "department", "role")
        ):
            raise ValueError("At least one field must be provided for update")
        return self


class Employee(BaseModel):
    """Employee response schema."""

    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: int = Field(..., ge=1)
    employee_id: str = Field(..., min_length=1, max_length=100)
    name: str = Field(..., min_length=1, max_length=200)
    email: EmailStr = Field(..., max_length=320)
    department: str = Field(..., min_length=1, max_length=100)
    role: str = Field(..., min_length=1, max_length=100)
    created_at_utc: str
    updated_at_utc: str


class CertificationCreate(BaseModel):
    """Request payload for adding a certification to an employee."""

    model_config = ConfigDict(extra="forbid")

    employee_id: str = Field(..., min_length=1, max_length=100)
    name: str = Field(..., min_length=1, max_length=200)
    issuing_authority: str = Field(..., min_length=1, max_length=200)
    date_achieved: dt.date
    expiration_date: Optional[dt.date] = None
    remarks: Optional[str] = Field(default=None, max_length=2000)

    @field_validator("employee_id", "name", "issuing_authority")
    @classmethod
    def validate_non_blank(cls, v: str, info) -> str:
        return _require_non_blank(v, info.field_name)


class CertificationUpdate(BaseModel):
    """Request payload for editing certification metadata.

    `extra="forbid"` rejects `status` or unknown fields.
    `employee_id` is explicitly prohibited in MVP and rejected if supplied.
    """

    model_config = ConfigDict(extra="forbid")

    name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    issuing_authority: Optional[str] = Field(default=None, min_length=1, max_length=200)
    date_achieved: Optional[dt.date] = None
    expiration_date: Optional[dt.date] = None
    remarks: Optional[str] = Field(default=None, max_length=2000)
    employee_id: Optional[str] = Field(
        default=None,
        description="Employee reassignment is out of MVP and prohibited",
    )

    @field_validator("name", "issuing_authority")
    @classmethod
    def validate_non_blank_optional(cls, v: Optional[str], info) -> Optional[str]:
        if v is None:
            return None
        return _require_non_blank(v, info.field_name)

    @model_validator(mode="after")
    def validate_update_payload(self) -> CertificationUpdate:
        if "employee_id" in self.model_fields_set:
            raise ValueError("employee_id reassignment is prohibited in MVP")
        if not self.model_fields_set:
            raise ValueError("At least one field must be provided for update")
        return self


class Certification(BaseModel):
    """Certification response schema."""

    model_config = ConfigDict(extra="forbid")

    id: int = Field(..., ge=1)
    employee_id: str
    employee_name: Optional[str] = None
    name: str
    issuing_authority: str
    date_achieved: dt.date
    expiration_date: Optional[dt.date] = None
    status: CertificationStatus
    remarks: Optional[str] = None
    created_at_utc: str
    updated_at_utc: str


class RenewalRequest(BaseModel):
    """Request payload for atomically renewing a certification."""

    model_config = ConfigDict(extra="forbid")

    date_achieved: dt.date
    expiration_date: dt.date
    remarks: Optional[str] = Field(default=None, max_length=2000)


class ErrorResponse(BaseModel):
    """Standard API error response schema."""

    model_config = ConfigDict(extra="forbid")

    detail: Union[str, list[Any], None]
