"""Demo baseline auto-seeding service for first startup."""

from __future__ import annotations

import datetime as dt
import logging

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Certification, Student, StudentCertification
from app.services.status import get_today, utc_now_iso

logger = logging.getLogger(__name__)

_SEED_EMPLOYEES = [
    ("EMP-1001", "Alice Johnson", "alice.johnson@example.com", "Cloud Engineering", "Senior Cloud Architect"),
    ("EMP-1002", "Brian Chen", "brian.chen@example.com", "Security", "Security Engineer"),
    ("EMP-1003", "Clara Morales", "clara.morales@example.com", "Data Platform", "Data Engineer"),
    ("EMP-1004", "David Okafor", "david.okafor@example.com", "DevOps", "Site Reliability Engineer"),
    ("EMP-1005", "Elena Petrova", "elena.petrova@example.com", "Cloud Engineering", "Platform Engineer"),
    ("EMP-1006", "Farhan Al-Mansoor", "farhan.almansoor@example.com", "Security", "IAM Specialist"),
    ("EMP-1007", "Grace Kim", "grace.kim@example.com", "Quality Engineering", "QA Automation Lead"),
    ("EMP-1008", "Hannah Brooks", "hannah.brooks@example.com", "DevOps", "Release Engineer"),
    ("EMP-1009", "Ivan Novak", "ivan.novak@example.com", "Data Platform", "ML Infrastructure Engineer"),
    ("EMP-1010", "Jasmine Patel", "jasmine.patel@example.com", "Product Engineering", "Backend Developer"),
    ("EMP-1011", "Liam O'Connor", "liam.oconnor@example.com", "Security", "Compliance Analyst"),
    ("EMP-1012", "Maya Lin", "maya.lin@example.com", "Cloud Engineering", "Solutions Engineer"),
]


def seed_database_if_empty(db: Session, today: dt.date | None = None) -> bool:
    """Populate realistic sample employees and certifications when the database is empty.

    Returns True if seeding occurred, False if records already existed.
    """
    existing_count = db.scalar(select(func.count(Student.id))) or 0
    if existing_count > 0:
        logger.info("Database already contains %d employees; skipping auto-seed.", existing_count)
        return False

    ref_today = today or get_today()
    now = utc_now_iso()

    students_by_emp_id: dict[str, Student] = {}
    for emp_id, name, email, dept, role in _SEED_EMPLOYEES:
        student = Student(
            employee_id=emp_id,
            name=name,
            email=email,
            department=dept,
            role=role,
            created_at_utc=now,
            updated_at_utc=now,
        )
        db.add(student)
        students_by_emp_id[emp_id] = student

    db.flush()

    # (emp_id, cert_name, authority, achieved_offset_days, expiry_offset_days_or_None, manually_expired, remarks)
    seed_certs = [
        # Active (> 30 days out)
        ("EMP-1001", "AWS Certified Solutions Architect - Professional", "Amazon Web Services", -180, 540, 0, "Primary cloud architecture credential"),
        ("EMP-1002", "Certified Information Systems Security Professional (CISSP)", "ISC2", -300, 420, 0, "Annual CPE credits up to date"),
        ("EMP-1003", "Google Cloud Professional Data Engineer", "Google Cloud", -90, 640, 0, None),
        ("EMP-1004", "Certified Kubernetes Administrator (CKA)", "CNCF", -120, 240, 0, "Production cluster ops"),
        ("EMP-1010", "AWS Certified Developer - Associate", "Amazon Web Services", -60, 305, 0, None),
        # Expiring Soon (0..30 days out)
        ("EMP-1005", "HashiCorp Certified: Terraform Associate", "HashiCorp", -700, 14, 0, "Renewal exam scheduled"),
        ("EMP-1006", "Certified Ethical Hacker (CEH)", "EC-Council", -1070, 25, 0, "Needs renewal voucher"),
        ("EMP-1008", "Certified Kubernetes Security Specialist (CKS)", "CNCF", -710, 5, 0, "Urgent renewal required"),
        ("EMP-1012", "Microsoft Certified: Azure Solutions Architect Expert", "Microsoft", -335, 30, 0, "30-day boundary check"),
        # In Progress (no expiration_date)
        ("EMP-1007", "ISTQB Advanced Level Test Automation Engineer", "ISTQB", -20, None, 0, "Practical assessment pending"),
        ("EMP-1009", "Databricks Certified Machine Learning Professional", "Databricks", -15, None, 0, "Awaiting final exam score"),
        # Expired (past expiration date + 1 manually expired)
        ("EMP-1011", "ISO/IEC 27001 Lead Auditor", "PECB", -1100, -10, 0, "Lapsed; re-certification planned"),
        ("EMP-1001", "AWS Certified Security - Specialty", "Amazon Web Services", -400, 200, 1, "Manually expired after role change"),
    ]

    for emp_id, name, authority, achieved_offset, expiry_offset, manual_exp, remarks in seed_certs:
        achieved_date = (ref_today + dt.timedelta(days=achieved_offset)).isoformat()
        expiry_date = (
            (ref_today + dt.timedelta(days=expiry_offset)).isoformat()
            if expiry_offset is not None
            else None
        )
        cert = Certification(
            name=name,
            issuing_authority=authority,
            date_achieved=achieved_date,
            expiration_date=expiry_date,
            remarks=remarks,
            manually_expired=manual_exp,
            created_at_utc=now,
            updated_at_utc=now,
        )
        db.add(cert)
        db.flush()
        db.add(
            StudentCertification(
                student_id=students_by_emp_id[emp_id].id,
                certification_id=cert.id,
            )
        )

    db.commit()
    logger.info(
        "Auto-seeded %d employees and %d certifications.",
        len(_SEED_EMPLOYEES),
        len(seed_certs),
    )
    return True
