# Work Breakdown Structure

## 1.0 Project setup and architecture

1.1 **1.0.1** Confirm scope and MVP boundaries - PM/BA.
1.2 **1.0.2** Define application architecture, data model, API contract, and deployment topology - SA.
1.3 **1.0.3** Create backend and frontend project structure - Backend/Frontend.
1.4 **1.0.4** Establish test, seed-data, and startup conventions - QE/QAE/Full Stack.

## 2.0 Backend core

2.1 **2.0.1 Employee registration** - US-101.
  - Employee CRUD fields, unique Employee ID, validation, and immutable ID.
2.2 **2.0.2 Certification creation** - US-102.
  - Employee association, required metadata, date validation, and duplicate prevention.
2.3 **2.0.3 Certification editing** - US-103.
  - Allowed field updates, remarks preservation, validation, and atomic updates.
2.4 **2.0.4 OpenAPI, persistence, and seed baseline** - US-101, US-102, US-110.
  - SQLite schema, migrations/bootstrap, and 10+ realistic demo employees.

## 3.0 Lifecycle and frontend

3.1 **3.0.1 Renewal workflow** - US-104.
  - Future dates, status-to-Active transition, and atomic renewal.
3.2 **3.0.2 Expiration workflows** - US-105.
  - Manual Expire and derived past-due expiration.
3.3 **3.0.3 Status engine** - US-109.
  - UTC/server calendar date evaluation, In Progress, Active, Expiring Soon, Expired, and Renewed rules.
3.4 **3.0.4 Employee and certification UI** - US-101, US-102, US-103.
  - Registration, catalog/detail, edit, validation states, and no-delete controls.
3.5 **3.0.5 Renewal and expiration UI** - US-104, US-105.
  - Confirmation and field-level validation states.

## 4.0 Search, dashboard, and integration

4.1 **4.0.1 Real-time search** - US-106.
  - Employee name, Employee ID, and certification name, case-insensitive.
4.2 **4.0.2 Status and timeline filtering** - US-107.
  - AND semantics, inclusive 30/60/90-day windows, and empty state.
4.3 **4.0.3 Dashboard and activity** - US-108.
  - KPI cards, upcoming renewal table, and 10 latest modifications.
4.4 **4.0.4 Demo readiness** - US-110.
  - Status diversity and demo environment reset behavior.
4.5 **4.0.5 Full-stack integration** - US-101 through US-110.
  - Unified startup, static asset mounting, CORS/environment parity, and smoke checks.

## 5.0 QA and verification

5.1 **5.0.1 Test strategy and matrix** - US-101 through US-110.
5.2 **5.0.2 Unit and API tests** - US-101 through US-110.
5.3 **5.0.3 Playwright E2E suite** - US-101 through US-110.
5.4 **5.0.4 UAT execution** - UAT-TC-01 through UAT-TC-22.
5.5 **5.0.5 Usability and accessibility review** - Dashboard and lifecycle flows.
5.6 **5.0.6 Release handoff** - All MVP work packages.
  - Startup instructions, known issues, acceptance evidence, and traceability completion.

