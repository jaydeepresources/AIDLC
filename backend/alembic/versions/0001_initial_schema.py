"""Initial schema for students, certifications, and student_certifications.

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-19
"""

from __future__ import annotations

from alembic import op
import sqlalchemy as sa

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "students",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("employee_id", sa.Text(), nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("email", sa.Text(), nullable=False),
        sa.Column("department", sa.Text(), nullable=False),
        sa.Column("role", sa.Text(), nullable=False),
        sa.Column("created_at_utc", sa.Text(), nullable=False),
        sa.Column("updated_at_utc", sa.Text(), nullable=False),
        sa.CheckConstraint("length(trim(name)) > 0", name="ck_students_name_nonblank"),
        sa.CheckConstraint("length(trim(email)) > 0", name="ck_students_email_nonblank"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("employee_id"),
    )

    op.create_table(
        "certifications",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("issuing_authority", sa.Text(), nullable=False),
        sa.Column("date_achieved", sa.Text(), nullable=False),
        sa.Column("expiration_date", sa.Text(), nullable=True),
        sa.Column("remarks", sa.Text(), nullable=True),
        sa.Column("manually_expired", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at_utc", sa.Text(), nullable=False),
        sa.Column("updated_at_utc", sa.Text(), nullable=False),
        sa.CheckConstraint("length(trim(name)) > 0", name="ck_certifications_name_nonblank"),
        sa.CheckConstraint(
            "length(trim(issuing_authority)) > 0",
            name="ck_certifications_authority_nonblank",
        ),
        sa.CheckConstraint("manually_expired IN (0, 1)", name="ck_certifications_manually_expired"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("idx_cert_status", "certifications", ["manually_expired", "expiration_date"])
    op.create_index("idx_cert_updated", "certifications", ["updated_at_utc"])

    op.create_table(
        "student_certifications",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("student_id", sa.Integer(), nullable=False),
        sa.Column("certification_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["certification_id"], ["certifications.id"], ondelete="RESTRICT"),
        sa.ForeignKeyConstraint(["student_id"], ["students.id"], ondelete="RESTRICT"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("student_id", "certification_id", name="uq_student_certification"),
    )


def downgrade() -> None:
    op.drop_table("student_certifications")
    op.drop_index("idx_cert_updated", table_name="certifications")
    op.drop_index("idx_cert_status", table_name="certifications")
    op.drop_table("certifications")
    op.drop_table("students")
