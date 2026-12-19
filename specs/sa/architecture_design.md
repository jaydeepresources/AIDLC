# Corporate Certification Tracker - Architecture Design

## 1. Architecture Summary

The system is a modular monolith with a React 18/Vite single-page application, a Python 3.12/FastAPI service, and SQLite. The backend is organized into routers, Pydantic schemas, a lifecycle/status service, and SQLAlchemy repositories. FastAPI serves the React static build in production; local development may use Vite on port 3000 and proxy API traffic to port 8000.

## 2. Component Model

- **Frontend:** catalog, employee forms, lifecycle dialogs, search/filter controls, dashboard, and shared API client.
- **API layer:** versioned REST routers with OpenAPI 3.1 models and centralized exception handling.
- **Application services:** validation, status derivation, renewal/expire transactions, search/filter queries, dashboard aggregation, and seed initialization.
- **Persistence:** SQLAlchemy 2.0 repositories, SQLite tables, migration/bootstrap metadata, and audit fields.
- **Operational boundary:** deployment access control is the sole MVP authentication mechanism. The application must not be exposed to untrusted networks.

## 3. Runtime Component Interaction

1. React calls `GET /api/v1/...` through the same-origin `/api` path.
2. FastAPI validates the Pydantic request and resolves the active server calendar date.
3. Routers call application services rather than embedding lifecycle rules.
4. SQLAlchemy repositories execute one atomic transaction for mutations.
5. SQLAlchemy commits the transaction and FastAPI returns a Pydantic response with derived `status`.
6. Read requests calculate status dynamically and never return a stale persisted status.

## 4. OQ-SA Decisions

### OQ-SA-01: Persistence and migration
- Use SQLAlchemy 2.0 models plus Alembic migrations. On local/demo startup, run `alembic upgrade head`; if no database exists, create it and stamp/upgrade it once.
- Default database paths: `DATABASE_URL=sqlite:///./data/certification_tracker.db` locally and `sqlite:///./data/test.db` only for test configuration. Never permit test/reset defaults in production.
- Tables enforce foreign keys, unique employee IDs, and unique `(employee_id, certification_name, issuing_authority)`. Soft deletion is not implemented.
- Demo seed is enabled only by `ENV=demo` and `SEED_DEMO=true`; it is idempotent and never runs under `ENV=production`.

### OQ-SA-02: API contract
- Use resource-first snake_case JSON field names and `api/v1` versioning.
- Success is the resource or collection directly; no wrapper envelope.
- Collections return a JSON array. Dashboard returns a named object.
- Validation errors use HTTP 422 and Pydantic's standard `detail` array. Duplicate/conflict errors use 409; missing resources use 404; invalid lifecycle or date transitions use 400.

### OQ-SA-03: Status semantics
- Persist lifecycle source fields, audit timestamps, and `manually_expired`; do not persist derived status as an authoritative enum.
- Derive status at every read and relevant mutation with the server's `date.today()`. Date-only fields use ISO `YYYY-MM-DD`.
- In Progress is not overridden by an expiration date. Active/Renewed values with an expiration date from tomorrow through today+30 are Expiring Soon. Expiration yesterday or earlier is Expired. Today is final valid day.
- `manually_expired=true` makes the record Expired until a successful renewal sets it false and status input to Active.

### OQ-SA-04: Renewal and edit atomicity
- All renewal mutations update date fields, reset `manually_expired`, and set audit timestamps in one SQLAlchemy transaction.
- No separate renewal-history table is required. Recent activity uses `certifications.updated_at`, with `id` descending as a tie-breaker.
- A renewal may add/update remarks atomically but does not create a separate business history row.

### OQ-SA-05: Search and filtering
- SQLAlchemy contains/ILIKE search is used for case-insensitive matching over employee name, employee ID, and certification name.
- Status and timeline filters are calculated before or alongside a query. SQL uses normalized values and date windows for predictable AND semantics.
- 30/60/90-day windows include today and the target date; no status filter means all derived statuses. Tests run with an injected server date.

### OQ-SA-06: Frontend testability
- Use `data-testid` in the form `entity-action-detail`, for example `employee-form-submit`, `certification-table-row`, `filter-status`, `dashboard-kpi-active`, `renewal-dialog-confirm`, `empty-state-certifications`.
- E2E receives an injected `APP_TEST_DATE` in demo/test mode; production never accepts it. Unit tests inject `today`, and Playwright can seed fixed relative date fixtures.

### OQ-SA-07: Authentication
- MVP deliberately excludes application login, cookies, bearer application auth, and session state.
- Deployment access control must restrict access to the Talent Owner network/user group, or the app must bind only to localhost. A reverse proxy may terminate corporate authentication in a future deployment.

### OQ-SA-08: Deployment
- Backend listens on `0.0.0.0:8000`. Vite listens on `127.0.0.1:3000` only during development.
- Production copies `frontend/dist` to the FastAPI static mount. The mount must not shadow `/api` or `/docs`.
- Development CORS allows only `http://localhost:3000`; production permits same-origin and optional exact allowlisted origins from `CORS_ORIGINS`.

### OQ-SA-09: Seed data
- Seed exactly 12 synthetic employees and 24 certifications in demo/test environments.
- At seed initialization, calculate issue/expiry dates relative to the server date: past, today, 7/30/31/60/90-day future, and past-due values.
- Replace seed rows transactionally only by an explicit demo reset command; application startup never resets existing demo data outside demo initialization.

### OQ-SA-10: Observability
- Emit structured JSON logs for startup, migration, seed outcome, request method/path/status/duration, validation failures, database errors, and lifecycle mutations. Never log free-text notes or PII beyond an employee/certification ID.
- Health is `/health` and reports only status plus optional schema version; it must not reveal system internals.
- Monitor tests for seed counts, status boundaries, transaction rollback, and dashboard/KPI reconciliation.

## 5. Data and API Ownership

- `Student`/`Employee` naming discrepancy: use `students` at the database boundary to satisfy the project data model, while exposing business-facing `Employee` resources. SQLAlchemy may model `Student` as the table entity only if `/api/v1/employees` is the stable public contract.
- The architecture uses `students`, `certifications`, and `student_certifications` exactly as the required physical model. Public endpoint names use employees and certifications.

## 6. Failure and Reliability Strategy

- Validation occurs before writes. Database constraints provide the final integrity boundary.
- Mutations use `BEGIN`/`COMMIT` with a rollback on any exception.
- SQLite WAL mode and foreign keys remain enabled for the process lifetime.
- No background worker or external dependency is required. Health and startup checks detect migration and database failures.
