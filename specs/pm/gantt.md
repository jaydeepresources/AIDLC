# Delivery Gantt

```mermaid
gantt
    title Corporate Certification Tracker Delivery Plan
    dateFormat YYYY-MM-DD
    section Specifications
    BA and PM baseline          :done, ba_pm, 2026-12-21, 1d
    Solutions architecture      :active, sa, after ba_pm, 2d
    OpenAPI and data model      :arch, after ba_pm, 2d
    section Sprint 1 - Core
    Backend core and validation :be_core, after arch, 4d
    Frontend employee and catalog :fe_core, after arch, 4d
    Seed data and persistence   :seed, after arch, 2d
    section Sprint 2 - Lifecycle
    Renewal and expiration      :be_lifecycle, after be_core, 3d
    Status engine               :status, after be_core, 3d
    Search and filters          :search, after be_core, 3d
    Dashboard UI                :dashboard, after fe_core, 3d
    section Integration and QA
    Full-stack integration      :integration, after be_lifecycle status search dashboard, 2d
    Unit and API verification   :qe_api, after be_lifecycle status search, 2d
    Playwright E2E suite        :qae, after integration, 2d
    UAT and accessibility       :uat, after qae, 2d
    MVP release handoff         :milestone, release, after uat, 1d
```

**Critical path:** Architecture -> backend core/status/lifecycle -> full-stack integration -> E2E -> UAT -> release.

