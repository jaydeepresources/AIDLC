# MVP Kickoff Brief

## Executive summary
The Corporate Certification Tracker MVP establishes a centralized, metadata-only catalog for employee certifications. The primary user is the Talent Owner/HR Administrator. The release includes employee and certification management, renewal and expiration, status visibility, real-time search, filters, dashboard summaries, and a demo dataset.

## Goals
- Replace spreadsheet tracking with structured employee/certification records.
- Apply consistent lifecycle and date rules.
- Make renewal risk visible in dashboards and filtered lists.
- Deliver a runnable, testable React/FastAPI/SQLite demonstration.

## Non-negotiables
- Employee IDs are unique and immutable after creation.
- Certification duplicate combinations for the same employee are rejected.
- Date Achieved cannot be later than today.
- Expiration must be later than Date Achieved.
- Renewal requires a new Issue Date and future Expiration Date.
- Today is the final valid day of a certification.
- Expiring Soon includes expiration dates from tomorrow through today + 30 calendar days.
- Status is derived; manual Status editing is not allowed.
- Past-due certifications are Expired.
- There is no delete capability.
- No certificates, attachments, notifications, HRIS integrations, approvals, exports, or bulk import.
- Demo seed data is synthetic and separate from production data.

## Working agreements
- Sprint 0 freezes architecture and API behavior before implementation.
- Backend and frontend use the same OpenAPI 3.1 contract and fixture IDs.
- Date/status boundary tests are required before dashboard acceptance.
- Recent activity has a 10-record dashboard limit.
- 60/90-day timeline windows are inclusive and combine with status using AND.
- The MVP uses deployment/environment access control rather than application authentication.
- All PRs/changes must update the relevant traceability and test evidence.

## Team contacts and accountabilities
- **BA:** business interpretation and acceptance clarification.
- **PM:** scope, sequence, risks, decisions, UAT coordination, and release readiness.
- **SA:** architecture, data model, API contract, security boundary, and technical decisions.
- **Backend Dev:** FastAPI services, SQLite persistence, validation, lifecycle engine, and seed data.
- **Frontend Dev:** React/Vite flows, responsive UI, and stable `data-testid` hooks.
- **Full Stack Dev:** unified startup, static integration, CORS/environment parity, and smoke checks.
- **QE:** test strategy, unit/API test matrix, defect triage, and UAT support.
- **QAE:** deterministic Playwright end-to-end coverage.

## Immediate next step
Complete Sprint 0 architecture and resolve the open questions in `open_questions_for_architect.md`.

