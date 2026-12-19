"""SQLAlchemy 2.0 ORM models matching the Corporate Certification Tracker data model."""

from __future__ import annotations

from typing import Optional

from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Student(Base):
    """Represents an employee profile in the `students` table."""

    __tablename__ = "students"
    __table_args__ = (
        CheckConstraint("length(trim(name)) > 0", name="ck_students_name_nonblank"),
        CheckConstraint("length(trim(email)) > 0", name="ck_students_email_nonblank"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    employee_id: Mapped[str] = mapped_column(Text, nullable=False, unique=True)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    email: Mapped[str] = mapped_column(Text, nullable=False)
    department: Mapped[str] = mapped_column(Text, nullable=False)
    role: Mapped[str] = mapped_column(Text, nullable=False)
    created_at_utc: Mapped[str] = mapped_column(Text, nullable=False)
    updated_at_utc: Mapped[str] = mapped_column(Text, nullable=False)

    student_certifications: Mapped[list[StudentCertification]] = relationship(
        "StudentCertification",
        back_populates="student",
        cascade="save-update, merge",
    )


class Certification(Base):
    """Represents a certification record in the `certifications` table."""

    __tablename__ = "certifications"
    __table_args__ = (
        CheckConstraint("length(trim(name)) > 0", name="ck_certifications_name_nonblank"),
        CheckConstraint(
            "length(trim(issuing_authority)) > 0",
            name="ck_certifications_authority_nonblank",
        ),
        CheckConstraint("manually_expired IN (0, 1)", name="ck_certifications_manually_expired"),
        Index("idx_cert_status", "manually_expired", "expiration_date"),
        Index("idx_cert_updated", "updated_at_utc"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    issuing_authority: Mapped[str] = mapped_column(Text, nullable=False)
    date_achieved: Mapped[str] = mapped_column(Text, nullable=False)
    expiration_date: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    manually_expired: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at_utc: Mapped[str] = mapped_column(Text, nullable=False)
    updated_at_utc: Mapped[str] = mapped_column(Text, nullable=False)

    student_certification: Mapped[Optional[StudentCertification]] = relationship(
        "StudentCertification",
        back_populates="certification",
        uselist=False,
        cascade="save-update, merge",
    )


class StudentCertification(Base):
    """Association table linking one employee (`students`) to one certification (`certifications`)."""

    __tablename__ = "student_certifications"
    __table_args__ = (
        UniqueConstraint("student_id", "certification_id", name="uq_student_certification"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    student_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("students.id", ondelete="RESTRICT"),
        nullable=False,
    )
    certification_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("certifications.id", ondelete="RESTRICT"),
        nullable=False,
    )

    student: Mapped[Student] = relationship("Student", back_populates="student_certifications")
    certification: Mapped[Certification] = relationship(
        "Certification", back_populates="student_certification"
    )
