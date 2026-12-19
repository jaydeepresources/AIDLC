# 8. Status Derivation

## Status: Accepted

## Context
Status can become stale as calendar dates advance, and manual status editing creates invalid state transitions.

## Decision
Do not accept status in normal certification writes. Derive status on read/write boundaries. Store `manually_expired`. Past-due or manually expired is Expired; Active/Renewed is Expiring Soon in the next 30 calendar days; tomorrow is included and today remains final valid day. Renewal sets dates and returns Active.

## Consequences
- Status is consistent without a scheduler.
- Manual expire remains authoritative until renewal.
- Renewal is represented as an atomic lifecycle transaction rather than an editable status enum.
