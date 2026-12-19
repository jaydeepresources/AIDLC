# 7. SQLite Operations

## Status: Accepted

## Context
SQLite is the required MVP database, but initialization and connection behavior can vary.

## Decision
Enable foreign keys and WAL for each connection, use a fixed configurable database path, and use short transactions. Apply migrations at startup and pin test database paths.

## Consequences
- Referential integrity and concurrent reads are improved.
- Multiple external writers and HA remain unsupported assumptions.
- Database lock and migration errors must be surfaced explicitly.
