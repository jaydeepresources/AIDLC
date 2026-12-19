# Open Technical Questions and Tech Debt

## Developer Considerations

1. Employee edit API must reject employee ID changes even in a partial payload.
2. Certification edit must reject status edits and remain atomic with derived status recalculation.
3. SQLite connection setup must enable foreign keys and WAL every time a connection is created.
4. Migration startup must use a lock-safe Alembic upgrade and detect conflicting manual schema changes.
5. Pagination remains deferred; if record volume exceeds 10,000, define cursor pagination before changing public contracts.
6. App test date support must be compile/runtime gated and rejected under `ENV=production`.
7. The certification and student-certification data shape must avoid duplicate certification rows while allowing one certification catalog to be associated with one employee for MVP.

## Deferred Tech Debt

| Item | Trigger | Planned Remediation |
|---|---|---|
| Application authentication and session audit actor | Production or untrusted-network deployment | Add identity provider, proxy headers, or session auth |
| SQLite concurrency migration | Sustained write contention or multiple app instances | PostgreSQL migration with connection pooling |
| Seed reset and environment tooling | Shared demo environment | Add an explicit, admin-only demo reset command |
| Pagination | Volume testing or slow catalog pages | Cursor pagination and stable sort contract |
| Separate renewal history | Audit history requirement | Renewal event table and append-only history API |
| Notification integrations | Explicit business requirement | Worker/job queue and notification provider |
| Export/reporting | Explicit business requirement | Separate export service/job |

## Remaining Decisions Requiring Change Control

- Authentication implementation and proxy trust headers.
- Public certificate data model if attachments become in scope.
- Multi-role authorization and audit actor identity.
- Certificate history retention policy.
