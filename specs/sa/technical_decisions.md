# Technical Decisions

1. **Architecture:** modular monolith with React/Vite and FastAPI.
2. **Persistence:** SQLite + SQLAlchemy 2.0 + Alembic.
3. **Status:** derived from date-only fields and a manual-expired flag at read/write boundaries.
4. **Renewal:** atomic update of issue/expiration dates, manual-expired flag, and audit timestamps.
5. **Frontend:** React 18/Vite with Tailwind CSS or an equivalent lightweight utility system.
6. **API:** OpenAPI 3.1, versioned `/api/v1` endpoints, direct resource/array responses.
7. **Deployment:** native process on port 8000, static assets same-origin, no container requirement.
8. **Auth:** deployment/environment access control only for MVP.
9. **Seed:** demo-only, synthetic, relative date initialization under explicit environment flags.
10. **Observability:** structured request/startup/mutation logs, health check, and deterministic test-date injection.
