"""Integration tests for health endpoint, SQLite PRAGMAs, and auto-seed behavior."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.services.seed_service import seed_database_if_empty


def test_health_endpoint_returns_ok_and_schema_version(client: TestClient) -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["schema_version"] == "0001_initial_schema"


def test_sqlite_pragmas_enabled_on_connection(db_session: Session) -> None:
    fk_mode = db_session.execute(text("PRAGMA foreign_keys;")).scalar_one()
    journal_mode = db_session.execute(text("PRAGMA journal_mode;")).scalar_one()
    assert fk_mode == 1
    assert str(journal_mode).lower() == "wal"


def test_auto_seed_populates_employees_and_varied_cert_statuses(
    client: TestClient, db_session: Session
) -> None:
    seeded = seed_database_if_empty(db_session)
    assert seeded is True

    # Verify idempotency: second call does not re-seed
    assert seed_database_if_empty(db_session) is False

    emp_resp = client.get("/api/v1/employees")
    assert emp_resp.status_code == 200
    employees = emp_resp.json()
    assert len(employees) >= 10

    cert_resp = client.get("/api/v1/certifications")
    assert cert_resp.status_code == 200
    certs = cert_resp.json()
    statuses = {c["status"] for c in certs}
    assert {"Active", "In Progress", "Expiring Soon", "Expired"}.issubset(statuses)


def test_production_env_rejects_test_date_header(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("ENV", "production")
    response = client.get(
        "/api/v1/certifications",
        headers={"X-Test-Date": "2026-06-15"},
    )
    assert response.status_code == 400
    assert "ENV=production" in response.json()["detail"]
