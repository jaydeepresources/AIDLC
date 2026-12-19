# 1. Audit Trail

## Status: Accepted

## Context
The BA requires recent activity and visible modification remarks, but does not require a separate formal audit-history API.

## Decision
Every employee and certification stores `created_at_utc` and `updated_at_utc` in UTC ISO-8601. Certification mutations update `updated_at_utc`; dashboard recent activity returns the latest 10 records ordered descending by that timestamp and then ID. Remarks persist when supplied.

## Consequences
- Recent activity is reliable and easy to query.
- The MVP does not preserve every historical field value or renewal event.
- A separate append-only audit table may be added without changing public resource fields.
