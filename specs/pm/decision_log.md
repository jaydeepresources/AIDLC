# Project Manager Decision Log

## D-01 - Employee ID mutability
- **Date:** 2026-12-19
- **Decision:** Employee ID is immutable after employee creation.
- **Rationale:** Preserves identity and referential integrity and reduces migration complexity.
- **Stakeholders:** BA, PM, SA.
- **Scope/timeline impact:** Employee edit UI/API exposes name, email, department/team, and role only.

## D-02 - Duplicate certifications
- **Decision:** Prevent duplicate certification name plus issuing authority combinations for the same employee.
- **Rationale:** Avoid duplicate lifecycle records and misleading KPI/dashboard counts.
- **Stakeholders:** BA, PM, SA, Backend Dev.
- **Scope/timeline impact:** Adds uniqueness validation and a clear conflict response in Sprint 1.

## D-03 - Timeline filters
- **Decision:** 60-day and 90-day filters use inclusive windows from today through today + 60 or today + 90 calendar days. They combine with status filters using AND semantics.
- **Rationale:** Matches the BA recommended default and makes filter behavior deterministic.
- **Stakeholders:** BA, PM, SA, QE.
- **Scope/timeline impact:** Requires shared date-window logic across list and dashboard views.

## D-04 - Status recalculation
- **Decision:** Recalculate derived status on read and relevant data modification; no scheduled background job is included.
- **Rationale:** Keeps the MVP consistent without operational scheduling complexity.
- **Stakeholders:** PM, SA, Backend Dev.
- **Scope/timeline impact:** Status is authoritative at API/UI read and write boundaries.

## D-05 - Recent activity count
- **Decision:** Dashboard shows the 10 most recently added or modified certification records.
- **Rationale:** Supports the stated UI sizing and test expectations.
- **Stakeholders:** BA, PM, Frontend Dev.
- **Scope/timeline impact:** Fixed dashboard limit with descending modification timestamp and tie-breaking record ID.

## D-06 - Remarks/Notes
- **Decision:** Remarks/Notes remains optional.
- **Rationale:** The MVP requires visible remarks when supplied but does not define mandatory audit prose.
- **Stakeholders:** BA, PM, SA.
- **Scope/timeline impact:** No required-field validation; notes persist and appear in edit/detail views.

## D-07 - Ordering and pagination
- **Decision:** Employee and certification lists use Employee Name/Employee ID or certification name ascending where available. Pagination is deferred unless volume testing demonstrates a requirement.
- **Rationale:** Provides stable, usable ordering with minimal MVP complexity.
- **Stakeholders:** PM, SA, Backend/Frontend.
- **Scope/timeline impact:** API responses may be unpaginated for MVP data volumes.

## D-08 - Authentication
- **Decision:** MVP has one administrative role and relies on deployment/environment access control. No application login, session, or enterprise-auth workflow is implemented.
- **Rationale:** The BA leaves authentication unspecified and the MVP scope excludes broader access control.
- **Stakeholders:** PM, SA, IT/Application Support.
- **Scope/timeline impact:** Application must not be exposed to untrusted networks; authentication becomes a production hardening requirement.

## D-09 - Timezone and seed reset
- **Decision:** Store date-only values as ISO dates and use the server calendar date for status calculations. Demo seed data is reset only as part of demo environment initialization and is never a production seed.
- **Rationale:** Prevents timezone drift for date-only lifecycle rules and keeps seed behavior deterministic.
- **Stakeholders:** PM, SA, Backend Dev.
- **Scope/timeline impact:** SA must define UTC storage for timestamps and no date-reset UI.

## D-10 - Editable employee fields
- **Decision:** Employee ID is immutable; name, email, department/team, and role are editable.
- **Rationale:** Retains stable identity while allowing core metadata maintenance.
- **Stakeholders:** BA, PM, SA.
- **Scope/timeline impact:** Editing requires employee validation and atomic persistence.

## D-11 - Bulk import
- **Decision:** Bulk import is out of MVP scope.
- **Rationale:** Manual creation and validation satisfy the MVP requirements.
- **Stakeholders:** BA, PM.
- **Scope/timeline impact:** No import format, mapping UI, or batch validation work.

## D-12 - Status editing
- **Decision:** Status is derived and is not freely editable. Renew and Expire are the only explicit status-changing actions.
- **Rationale:** Prevents inconsistent status values while retaining valid lifecycle operations.
- **Stakeholders:** BA, PM, SA.
- **Scope/timeline impact:** Status fields are display-only except through Renew or Expire workflows.

