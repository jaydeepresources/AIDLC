"""SQLAlchemy 2.0 database engine, session management, and SQLite PRAGMA setup."""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Generator

from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import BASE_DIR, get_settings

logger = logging.getLogger(__name__)


class Base(DeclarativeBase):
    """Declarative base for all ORM models."""


def _configure_sqlite_connection(dbapi_connection, _connection_record) -> None:
    """Enable foreign keys and WAL journal mode on every SQLite connection."""
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON;")
    cursor.execute("PRAGMA journal_mode=WAL;")
    cursor.close()


def build_engine(database_url: str | None = None) -> Engine:
    """Create a SQLAlchemy engine with SQLite PRAGMA hooks registered."""
    url = database_url or get_settings().database_url
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    eng = create_engine(url, connect_args=connect_args, future=True)
    if url.startswith("sqlite"):
        event.listen(eng, "connect", _configure_sqlite_connection)
    return eng


engine: Engine = build_engine()
SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
    class_=Session,
)


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def run_migrations(database_url: str | None = None) -> str:
    """Run Alembic upgrade to head and return the current schema version."""
    alembic_ini = BASE_DIR / "alembic.ini"
    alembic_cfg = Config(str(alembic_ini))
    alembic_cfg.set_main_option("script_location", str(BASE_DIR / "alembic"))
    url = database_url or get_settings().database_url
    alembic_cfg.set_main_option("sqlalchemy.url", url)

    logger.info("Running Alembic migrations to head...")
    command.upgrade(alembic_cfg, "head")
    return get_schema_version(database_url=url)


def get_schema_version(database_url: str | None = None) -> str:
    """Read the current Alembic revision from the database."""
    from sqlalchemy import text

    eng = engine if database_url is None else build_engine(database_url)
    try:
        with eng.connect() as conn:
            result = conn.execute(text("SELECT version_num FROM alembic_version LIMIT 1"))
            row = result.first()
            return str(row[0]) if row else "unknown"
    except Exception:
        return "unknown"
    finally:
        if database_url is not None:
            eng.dispose()
