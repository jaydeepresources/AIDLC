# C4 Architecture Model

## Level 1 - System Context

```mermaid
C4Context
title Corporate Certification Tracker - System Context

Person(talent, "Talent Owner / HR Administrator", "Maintains employee certification records")
System(tracker, "Corporate Certification Tracker", "Catalogs employees and certifications; tracks renewal risk")
System_Ext(proxy, "Deployment Access Proxy", "Optional corporate or network access control")

Rel(proxy, talent, "Authenticates or restricts")
Rel(talent, tracker, "Uses")
Rel(proxy, tracker, "Reverse-proxies approved traffic")
```

## Level 2 - Container

```mermaid
C4Container
title Corporate Certification Tracker - Containers

Person(talent, "Talent Owner")

System_Boundary(app, "Corporate Certification Tracker") {
  Container(spa, "React SPA", "React 18, Vite", "Employee/catalog, lifecycle, search/filter, dashboard")
  Container(api, "FastAPI Backend", "Python 3.12, FastAPI", "REST API, validation, lifecycle, seed and status services")
  ContainerDb(sqlite, "SQLite Database", "SQLite, WAL", "Employees, certifications, and audit fields")
}

System_Ext(proxy, "Deployment Access Proxy", "Controls access")

Rel(talent, proxy, "Uses")
Rel(proxy, spa, "Serves approved UI traffic")
Rel(spa, api, "HTTPS/JSON API")
Rel(api, sqlite, "SQLAlchemy/Alembic")
```

## Level 3 - Component

```mermaid
flowchart LR
  SPA[React SPA] -->|JSON| Router[Versioned Routers]
  Router --> Schema[Pydantic Schemas]
  Router --> Service[Application Services]
  Service --> Validator[Validation and Status Rules]
  Service --> Repo[SQLAlchemy Repository]
  Repo --> DB[(SQLite)]
  Service --> Activity[Recent Activity Query]
  Service --> Dashboard[Dashboard Aggregator]
```
