# Epic Breakdown and Delivery Themes

## Theme 1: Employee and Certification Lifecycle Management

**EPIC-01: Employee and Certification Catalog**
- BR-01, BR-02, BR-03
- US-101, US-102, US-103
- Deliver employee registration and certification CRUD.
- Preserve metadata-only records and no-delete MVP policy.

**EPIC-02: Certification Renewal and Expiration**
- BR-04, BR-05
- US-104, US-105, US-109
- Deliver renew, manual expire, and automatic status transitions.

## Theme 2: Expiration Tracking and Alerting

**EPIC-03: Status Engine and Renewal Visibility**
- BR-05, BR-08, BR-09
- US-105, US-108, US-109
- Implement 30-calendar-day Expiring Soon logic.
- Build expiry KPI and upcoming-renewal views.
- No external notifications are included.

## Theme 3: Search, Verification, and Audit Readiness

**EPIC-04: Search and Filtering**
- BR-06, BR-07
- US-106, US-107
- Implement real-time search and status/timeline filters.
- Keep filter behavior deterministic and testable.

**EPIC-05: Dashboard and Demo Readiness**
- BR-08, BR-09, BR-10, BR-11
- US-108, US-110
- Implement KPI cards, recent activity, and seeded demo data.
- Provide at least 10 employees and varied statuses.

## MVP Release Packaging

### Milestone M1: Core Data Foundation
- Employee and certification schema
- CRUD operations
- Basic validation
- SQLite persistence
- Seed data

**Exit criteria:** M1 passes employee/certification happy-path and validation tests.

### Milestone M2: Lifecycle and Dashboard
- Renewal and expiration
- Status calculation
- Search/filter
- Dashboard KPIs and upcoming expirations

**Exit criteria:** M2 passes status boundary and dashboard tests.

### Milestone M3: Demonstration and MVP Acceptance
- End-to-end Talent Owner flow
- Pre-seeded demo environment
- UAT execution
- Basic usability/accessibility review

**Exit criteria:** All MVP UAT cases pass or have documented accepted deviations.
