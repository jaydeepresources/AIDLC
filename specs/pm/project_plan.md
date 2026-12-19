# Corporate Certification Tracker - Project Plan

## 1. Scope Baseline

### Release objective
Deliver the MVP as a single-role, metadata-only Corporate Certification Tracker using React/Vite, FastAPI, and SQLite. The release replaces spreadsheet tracking with a reliable catalog, lifecycle status engine, renewal workflow, search/filter experience, dashboard, and demo baseline.

### MVP includes
- Employee registration and immutable Employee ID.
- Certification creation and editing for an existing employee.
- Renewal and manual/automatic expiration workflows.
- Derived certification statuses and 30/60/90-calendar-day timeline filters.
- Real-time search, dashboard KPIs, upcoming renewals, and 10-entry recent activity.
- At least 10 realistic, demo-only employees and varied certification statuses.
- No hard or soft deletion in the MVP user experience or API.

### MVP excludes
- Employee self-service, attachments, external notifications, approval workflows, HRIS/provider integrations, exports, and custom reports.
- Bulk import and manual status editing.
- Enterprise authentication and scheduled background status processing.

## 2. Success metrics

| Metric | Target | Verification |
|---|---:|---|
| MVP UAT pass rate | 100% of 22 UAT cases | UAT execution report |
| Seeded employees | >=10 unique employees | Data-count check |
| Seeded status variety | 4 required status examples | Demo-data verification |
| Search/filter accuracy | 100% of happy, empty, and combined-filter cases | Automated API/UI tests |
| Date/status boundary accuracy | 100% of boundary cases | Unit tests for yesterday, today, 30, 31, 60, and 90 days |
| Record persistence | No lost updates after refresh | E2E tests |
| Dashboard count accuracy | 100% reconciliation with record data | Dashboard/API integration tests |

## 3. Milestones and sprint plan

| Milestone | Timing | Outcomes | Exit gate |
|---|---|---|---|
| Sprint 0 - Architecture and Setup | 2026-12-21 to 2026-12-23 | Architecture decisions, OpenAPI 3.1 baseline, data model, project setup, test design | SA and PM approve design; DoR met |
| Sprint 1 - Parallel Backend and Frontend | 2026-12-24 to 2026-12-29 | Backend models/API and frontend catalog/dashboard flows | M1 core data foundation passes employee/certification happy-path and validation tests |
| Sprint 2 - Lifecycle, Integration, and QA | 2026-12-30 to 2027-01-04 | Renewal, expiration, status engine, search/filter, dashboard, integration, and UAT | M2 and M3 tests pass or deviations are explicitly accepted |

The delivery assumes calendar timing and one working stream for BA/PM/SA and parallel engineering streams for backend and frontend.

## 4. Workstreams

1. **Architecture and setup:** stack, persistence, API contract, validation, testability, and security baseline.
2. **Employee and certification core:** employee registration, certification catalog, editing, and seed data.
3. **Lifecycle and dashboard:** renew, expire, derived statuses, timeline filters, KPIs, upcoming renewals, and activity.
4. **Integration and verification:** static asset mounting, startup, CORS/environment parity, smoke tests, UAT, and accessibility review.

## 5. Definition of Ready

An item is ready when:
- It has a US/BR mapping and acceptance criteria.
- Data fields, validation, status behavior, and UI states are specified.
- API/open contract impacts are identified.
- Test cases and expected data are known.
- Dependencies and out-of-scope boundaries are documented.

## 6. Definition of Done

An item is done when:
- Code and focused unit/integration tests are complete.
- Accessibility-sensitive UI controls have stable test hooks.
- API behavior conforms to the OpenAPI contract.
- No partial writes occur after validation or lifecycle failures.
- Existing behavior is not regressed.
- Traceability IDs are updated in implementation/test artifacts.
- The implementation is reviewed and available in the runnable application.

## 7. Team rhythm

- PM runs a short daily delivery sync for blockers and dependency decisions.
- SA resolves technical questions in writing before implementation where possible.
- Backend and Frontend work in parallel after the contract and data model are agreed.
- QE adds test cases before implementation handoff and participates in sprint exit review.
- QAE implements repeatable Playwright coverage after integration is locally runnable.
- Full Stack Integration owns unified startup and smoke verification.

