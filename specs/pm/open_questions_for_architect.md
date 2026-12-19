# Open Questions for the Solutions Architect

## OQ-SA-01: Persistence and migration
- Which SQLite schema/migration bootstrap strategy will provide repeatable startup and safe demo reset?
- How will database file location and initialization differ between local development and integration tests?
- What referential and uniqueness constraints will prevent duplicate Employee IDs and duplicate certification combinations?

## OQ-SA-02: API contract
- Use OpenAPI 3.1 for the REST contract.
- What resource and operation naming convention, response envelope, validation-error shape, and status codes will the implementation use?
- Which API operations will be read-derived versus atomic lifecycle transactions?

## OQ-SA-03: Status semantics
- How will authoritative timestamps and date-only values avoid timezone drift?
- Should derived status be recalculated in application code and persisted as an indexed field, or calculated solely at read/write boundaries?
- How will manual Expire remain Expired until a renewal occurs?

## OQ-SA-04: Renewal and edit atomicity
- What transaction boundaries ensure renewal date updates and status changes succeed or fail together?
- How are renewal history and recent activity represented if the MVP has no separate history API requirement?

## OQ-SA-05: Search and filtering
- Which backend query strategy supports case-insensitive search and AND-combined status/timeline filters?
- How will 60/90-day inclusive windows be tested against API and UI time zones?

## OQ-SA-06: Frontend testability
- Define standard `data-testid` naming for forms, tables, filters, dialogs, KPI cards, empty states, and lifecycle actions.
- How will E2E tests control or stabilize the system date for status boundary cases?

## OQ-SA-07: Authentication boundary
- What deployment-level access-control mechanism is required to keep the MVP single-role interface from being exposed beyond the intended environment?
- Is in-process application authentication deliberately excluded, or is an environment-specific authentication proxy available?

## OQ-SA-08: Deployment topology
- How are React static assets served by or alongside FastAPI?
- What CORS policy, environment variables, startup command, and health check will support local integration and smoke tests?

## OQ-SA-09: Seed data
- How will seed initialization remain demo-only and be safely reset without affecting a real deployment?
- How should seed dates be relative to the server calendar date to maintain all required statuses over time?

## OQ-SA-10: Observability and reliability
- What startup, validation, database, and request logging is sufficient for MVP support?
- How will the team detect seed-data, date-boundary, and dashboard-count regressions?
