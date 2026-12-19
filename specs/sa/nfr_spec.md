# Non-Functional Requirements

## Performance

- Catalog/dashboard API reads: p95 under 500 ms at MVP data volumes.
- Mutations: p95 under 750 ms.
- Search and combined filters: p95 under 500 ms for demo data and 10,000 certifications.
- React initial UI: usable first interaction under 3 seconds on a local demo network.

## Reliability

- Every mutation is atomic; validation or database failure leaves no partial update.
- SQLite WAL mode is enabled and foreign keys are enforced per connection.
- Startup fails closed on migration or seed errors.
- Health endpoint reflects process readiness after database initialization.
- No scheduled status job: status is derived on read/write boundaries.

## Availability

- MVP is a single native process and is not expected to provide HA or multi-instance consistency.
- SQLite database backups are a deployment responsibility.
- Application downtime must not expose a different status calendar; status always derives from server date.

## Scalability Boundary

- SQLite supports demo/MVP volumes and low concurrency.
- Unpaginated API responses are acceptable only while volume testing demonstrates no UX/performance issue.
- Enterprise concurrency or high availability requires a relational database migration and is explicitly deferred.

## Observability

- Structured JSON logs include timestamp, level, service, environment, request ID, method, path, status, and duration.
- Lifecycle mutations log employee/certification IDs and operation only, never notes or email addresses.
- Startup logs migration version and seed mode/count.
- Correlation IDs are generated at middleware and returned as `X-Request-ID`.

## Testability

- Unit-test status function for yesterday, today, 30, 31, 60, and 90 calendar days.
- API tests cover validation, conflicts, missing resources, renewal rollback, and filter AND semantics.
- E2E tests use stable `data-testid` selectors and fixed test-date fixtures.
- Dashboard counts reconcile to the underlying certification derivation query.

## Security and Accessibility

- Deployment access control is mandatory for MVP.
- Pydantic and database constraints reject invalid input; HTML/React text escaping prevents XSS.
- UI supports keyboard navigation, visible focus, accessible names, dialogs, and non-color status cues.
- No deletion, file upload, external integration, or bulk import is exposed.
