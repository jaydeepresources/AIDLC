"""Pytest configuration and shared fixtures for isolated SQLite testing."""

from __future__ import annotations

from pathlib import Path
from typing import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session, sessionmaker

from app.database import build_engine, get_db, run_migrations
from app.main import app


@pytest.fixture()
def db_url(tmp_path: Path) -> str:
    """Return a unique temporary SQLite database URL for each test."""
    db_file = tmp_path / "test_cert_tracker.db"
    return f"sqlite:///{db_file}"


@pytest.fixture()
def db_session(db_url: str, monkeypatch: pytest.MonkeyPatch) -> Generator[Session, None, None]:
    """Provide a migrated SQLAlchemy session bound to an isolated SQLite DB."""
    monkeypatch.setenv("DATABASE_URL", db_url)
    monkeypatch.setenv("AUTO_SEED", "false")
    monkeypatch.setenv("ENV", "test")
    monkeypatch.delenv("TEST_DATE", raising=False)

    run_migrations(db_url)
    eng = build_engine(db_url)
    TestingSessionLocal = sessionmaker(
        bind=eng,
        autocommit=False,
        autoflush=False,
        expire_on_commit=False,
        class_=Session,
    )
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        eng.dispose()


@pytest.fixture()
def client(db_session: Session, db_url: str, monkeypatch: pytest.MonkeyPatch) -> Generator[TestClient, None, None]:
    """Provide a FastAPI TestClient wired to the isolated test DB (unseeded)."""
    monkeypatch.setenv("DATABASE_URL", db_url)
    monkeypatch.setenv("AUTO_SEED", "false")
    monkeypatch.setenv("ENV", "test")
    monkeypatch.delenv("TEST_DATE", raising=False)

    def _override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = _override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
