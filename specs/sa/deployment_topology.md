# Deployment Topology

## Local Development

- Frontend: Vite, `http://127.0.0.1:3000`
- Backend: Uvicorn/FastAPI, `http://127.0.0.1:8000`
- API base: `/api/v1`
- Database: `data/certification_tracker.db`
- Vite proxies `/api` to `http://127.0.0.1:8000`.

## Integration/Test

- Backend: `http://127.0.0.1:8000`
- SQLite: `data/test.db`
- Demo seed: disabled by default
- Test date: `APP_TEST_DATE=YYYY-MM-DD` only in test configuration
- CORS: exact Vite origin `http://127.0.0.1:3000`

## MVP Production/Demo

- One native process hosts `/` static React assets and `/api/v1`.
- Bind to `127.0.0.1` or a deployment access proxy. Do not expose directly to untrusted networks.
- Backend port: `8000`.
- Frontend port: `3000` only for development; production is same-origin on `8000`.

## Environment Variables

| Variable | Required | Default | Rules |
|---|---:|---|---|
| `DATABASE_URL` | Yes | `sqlite:///./data/certification_tracker.db` | Production/test explicit; SQLite path must be writable |
| `ENV` | Yes | `development` | `development`, `demo`, `test`, or `production` |
| `CORS_ORIGINS` | No | `http://127.0.0.1:3000,http://localhost:3000` | Exact origins only; no wildcard in production |
| `SEED_DEMO` | No | `false` | `true` permitted only with `ENV=demo` |
| `APP_TEST_DATE` | No | unset | Test/demo tooling only; never production |
| `LOG_LEVEL` | No | `INFO` | `DEBUG`, `INFO`, `WARNING`, `ERROR` |

## Startup

```bash
mkdir -p data
alembic upgrade head
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Frontend build:

```bash
npm --prefix frontend ci
npm --prefix frontend run build
```

Frontend build output is copied or mounted at the FastAPI static root. `/api` is registered before the static catch-all.

## Health and Smoke

- `GET /health` returns `200 {"status":"ok","schema_version":"1"}`.
- Startup fails for missing migrations, inaccessible database, invalid environment, or production seed configuration.
- Smoke checks: health, employee list, certification list, dashboard summary, and a read-only database integrity check.
