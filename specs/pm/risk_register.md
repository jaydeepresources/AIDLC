# RAID Risk Register

## Risks

| RAID ID | Category | Type | Likelihood (1-5) | Impact (1-5) | Score | Description | Mitigation Strategy | Contingency Plan | Owner |
|---|---|---|---:|---:|---:|---|---|---|---|
| R-01 | Technical | Risk | 3 | 4 | 12 | SQLite file state or concurrent writes may behave differently across environments. | Pin local database path and startup behavior; add initialization and migration checks. | Rebuild demo SQLite from deterministic seed bootstrap. | SA |
| R-02 | Schedule | Risk | 3 | 4 | 12 | Date/status boundary defects may appear late. | Develop unit tests first for yesterday/today/30/31/60/90 boundaries. | Time-box lifecycle defect fix before dashboard work acceptance. | QE |
| R-03 | Technical | Risk | 3 | 3 | 9 | Contract drift can block frontend/backend integration. | Freeze OpenAPI 3.1 baseline in Sprint 0 and add contract tests. | SA arbitrates contract change; both tracks update together. | SA |
| R-04 | Resource | Risk | 2 | 4 | 8 | Parallel backend/frontend work may start before UI states are complete. | Maintain shared API schema and reusable test fixtures. | Full Stack Integration pauses and reconciles mismatches. | PM |
| R-05 | Technical | Risk | 3 | 3 | 9 | Seed dates may lose status variety as calendar time advances. | Generate seed statuses relative to server date at initialization. | Reset demo database deterministically before UAT. | Backend Dev |
| R-06 | Security | Risk | 2 | 5 | 10 | Deployment-level access may be mistaken for application authentication. | Document MVP trust boundary and prohibit exposure to untrusted networks. | Add session/authentication as a post-MVP production requirement. | SA |
| R-07 | Schedule | Risk | 3 | 3 | 9 | UAT accessibility issues may require UI rework. | Apply semantic controls and stable test hooks during initial frontend implementation. | Use targeted UAT remediation sprint before release. | PM |

## Assumptions

| RAID ID | Assumption | Validation / fallback |
|---|---|---|
| A-01 | One local/server calendar date is authoritative for status calculations. | SA defines UTC storage and local calendar-date conversion. |
| A-02 | MVP operates in a controlled environment with a single Talent Owner role. | PM enforces deployment-boundary decision; change request required for broader auth. |
| A-03 | SQLite is sufficient for demo and MVP concurrency. | Monitor concurrent operations; migrate before enterprise scale if required. |
| A-04 | Seed data is synthetic and demo-only. | Add an explicit demo-only label and avoid production seed defaults. |

## Issues

| RAID ID | Issue | Severity | Status | Owner | Resolution |
|---|---|---|---|---|---|
| I-01 | Authentication mechanism is unresolved for deployment beyond controlled access. | Medium | Open | SA | Decide MVP deployment trust boundary and document as explicit non-production assumption. |
| I-02 | Final UI content and pagination limits are not specified for search results. | Low | Open | SA/Frontend | Use ascending name/ID ordering and no MVP pagination unless volume testing requires it. |

## Dependencies

| RAID ID | Dependency | Impact | Required by | Owner |
|---|---|---|---|---|
| D-01 | BA business requirements and UAT baseline | Architecture and test traceability | Sprint 0 | BA |
| D-02 | Solutions architecture decisions | Backend and frontend implementation | Sprint 0 exit | SA |
| D-03 | OpenAPI 3.1 contract | Parallel track integration | Sprint 1 | Backend/Frontend |
| D-04 | Runnable FastAPI and React environment | E2E and smoke verification | Integration start | Full Stack |

