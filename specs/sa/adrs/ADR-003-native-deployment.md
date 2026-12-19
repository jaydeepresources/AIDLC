# 3. Native Deployment

## Status: Accepted

## Context
The MVP is a demo/controlled application and must remain easy to start and test. Containerization adds operational overhead without a stated requirement.

## Decision
Run FastAPI on native port 8000 and serve the React build from FastAPI. Use Vite port 3000 only for development with a proxy. No container is required for MVP.

## Consequences
- One native process and one database simplify integration and smoke tests.
- Deployment must manage Python, Node build artifacts, and process supervision.
- Container packaging remains feasible later.
