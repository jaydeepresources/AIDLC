# 6. Session Authentication

## Status: Accepted

## Context
The MVP defines one Talent Owner role and omits login/self-service. It does not provide an enterprise identity provider.

## Decision
Do not implement application sessions, bearer tokens, cookies, or role tables. Require network/local binding or deployment access control. A reverse proxy may terminate corporate authentication later.

## Consequences
- MVP starts without authentication dependencies.
- The trust boundary is explicit and must not be presented as application authentication.
- Production exposure requires a new authenticated architecture decision.
