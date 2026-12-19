# 4. Timezone Handling

## Status: Accepted

## Context
Date-only certification rules must not drift across browser or server time zones.

## Decision
Store lifecycle dates as ISO `YYYY-MM-DD` date-only strings. Evaluate status using the configured server calendar date. Store audit timestamps as UTC ISO-8601. Display date values in the user's locale while keeping API values date-only.

## Consequences
- Exact yesterday/today/30/60/90 boundary behavior is deterministic.
- Browser timezone never alters lifecycle decisions.
- Test date injection must be environment-gated.
