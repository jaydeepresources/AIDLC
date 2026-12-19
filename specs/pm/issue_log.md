# Issue Log

| Issue ID | Severity | Status | Summary | Assigned To | Target Resolution | Resolution/Notes |
|---|---|---|---|---|---|---|
| IL-001 | Medium | Open | Confirm the MVP deployment trust boundary and whether application login is required. | SA + IT/Application Support | Sprint 0 architecture exit | Use deployment access control for MVP; no app login unless requirements change. |
| IL-002 | Low | Open | Confirm whether list volume warrants pagination after demo and integration load. | SA + Frontend Dev | Before Sprint 2 UI sign-off | MVP uses stable ascending ordering without pagination unless volume testing requires it. |
| IL-003 | Medium | Open | Verify that date-only storage and status timestamps avoid local timezone drift. | SA + Backend Dev | Sprint 0 contract/data-model approval | Record date-only values as ISO dates and server calendar date as status authority. |
| IL-004 | Low | Open | Add explicitly representative, synthetic demo values for seed data. | Backend Dev | End of Sprint 1 | No real-person or sensitive production data may be seeded. |

