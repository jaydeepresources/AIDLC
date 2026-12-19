# Security Architecture

## Security Boundary

The MVP has one administrative role and no in-process authentication. Access must be enforced by the deployment network, localhost binding, or an approved reverse proxy. It is not safe to expose directly to untrusted networks.

## Threat Model

| Threat | Impact | Control |
|---|---|---|
| Unauthorized browser access | Confidential employee metadata exposure | Deployment access control and localhost/private network binding |
| SQL injection | Data theft or corruption | SQLAlchemy parameter binding; no raw client SQL |
| Invalid lifecycle writes | Inconsistent records | Pydantic validation, service rules, and database constraints |
| XSS | Browser compromise | React escaping, strict CSP, no `dangerouslySetInnerHTML` |
| CSRF | Unauthorized same-origin mutation | Same-origin SPA plus deployment proxy; add CSRF protection if cookies/auth are introduced |
| Oversized or malformed input | Availability/logic degradation | Request size limits, max string lengths, and Pydantic validation |
| Demo reset in production | Production data loss | Environment gate and a separate demo reset command |
| Information leakage | PII or internals disclosure | Generic 4xx/5xx responses and sanitized structured logs |

## Input Validation

- Employee ID: trimmed, required, immutable, and unique.
- Employee name: required, 1-200 characters.
- Email: required and syntactically valid, maximum 320 characters.
- Department, role: required, 1-100 characters.
- Certification name/authority: required, 1-200 characters.
- Remarks: optional, maximum 2,000 characters.
- Date Achieved: `YYYY-MM-DD`, not later than server today.
- Expiration: `YYYY-MM-DD`, later than date achieved.
- Renewal: both dates required; expiration must be future and later than issue date.

## OWASP Safeguards

- A01 broken access control: deployment boundary and no API actions intended for public exposure.
- A02 cryptographic failures: no secrets stored in app config or source; HTTPS is enforced by deployment proxy.
- A03 injection: SQLAlchemy parameter binding and strict Pydantic types.
- A04 insecure design: derived status and lifecycle state machines prevent arbitrary status writes.
- A05 security misconfiguration: exact CORS origins, no wildcard production CORS, migration validation, no debug mode.
- A06 vulnerable components: lock dependencies and scan in CI.
- A07 authentication failures: deliberately deferred and documented; do not misrepresent deployment restrictions as application authentication.
- A08 integrity failures: immutable employee ID and atomic database transactions.
- A09 logging failures: structured startup/request/mutation logs without sensitive free text.
- A10 SSRF: no server-side external integrations.

## CORS and Headers

- Development: exact Vite origin.
- Production: same origin, or exact origins listed in `CORS_ORIGINS`.
- Never use `*` with credentials or production APIs.
- CSP recommendation: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'`.

## Security Follow-Up

Application authentication, user identities, authorization, password handling, audit actors, encryption at rest, and secrets management are post-MVP hardening items.
