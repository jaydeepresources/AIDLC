# 5. ORM and Migrations

## Status: Accepted

## Context
SQLite needs repeatable schema setup and test-safe database initialization.

## Decision
Use SQLAlchemy 2.0 for typed models and parameterized repositories, Alembic for migrations, and startup migration validation. Local/demo database location is configurable by `DATABASE_URL`; test databases use an isolated path.

## Consequences
- Schema changes are reviewable and repeatable.
- Startup has more setup than raw SQLite, but is safer.
- SQLite migrations must remain small and transactional where supported.
