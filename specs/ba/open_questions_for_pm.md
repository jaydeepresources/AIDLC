# Open Questions for Project Manager

## Confirmed Decisions

The following decisions were resolved for the BA baseline:

1. **Expiring Soon threshold:** 30 calendar days only.
2. **Renewal behavior:** Renewal requires a new Issue Date and future Expiration Date and sets status to Active.
3. **Deletion policy:** No deletion capability in MVP.
4. **Seed data:** Demo/test-only SQLite data, not a production baseline.

## High-Priority Questions

| ID | Question | Impact | Recommended Default |
|---|---|---|---|
| OQ-01 | May a Talent Owner change an existing Employee ID? | Employee identity and referential integrity | No; Employee ID is immutable after creation |
| OQ-02 | Should duplicate employee/certification combinations be prevented? | Data quality and dashboard counts | Prevent duplicate names for the same employee and authority |
| OQ-03 | Are 60/90-day timeline filters calculated as inclusive windows from today? | Search/filter correctness | Yes; today through 60/90 calendar days inclusive |
| OQ-04 | Should status be recalculated on read or by a scheduled process? | Consistency and operational complexity | Recalculate on read and data modification for MVP |
| OQ-05 | How many recent activity entries should the dashboard show? | UI sizing and test expectations | 10 most recent entries |
| OQ-06 | Is Remarks/Notes required or optional? | Data entry and audit evidence | Optional, because MVP does not define mandatory audit notes |
| OQ-07 | Which ordering and pagination rules apply to lists and search results? | Usability and API contract | Name/Employee ID ascending; add pagination later if volume requires |
| OQ-08 | What authentication mechanism protects the single Talent Owner role? | Security and deployment | Session or enterprise-auth integration; MVP login implementation not specified |
| OQ-09 | What timezone and data-reset behavior apply to demo seed data? | Date boundary and demonstration consistency | Use server local calendar date and reset seeds per demo environment |
| OQ-10 | Which fields are visible and editable on an employee profile? | Scope and acceptance criteria | Employee ID immutable; name, email, department/team, and role editable |

## Priority Trade-offs

- **OQ-11:** Should bulk import be prioritized over richer manual validation?
  - Bulk import is out of scope unless the MVP backlog explicitly adds it.
- **OQ-12:** Should manual status editing remain available, or should status be derived only from dates and operations?
  - Recommended: retain status metadata in the model but derive Expired/Expiring Soon consistently; manual Expire and Renew remain explicit actions.
