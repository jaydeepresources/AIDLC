# Business Requirements Document

## Document Control
- **Product:** Corporate Certification Tracker
- **Source:** MVP.md
- **Version:** 1.0
- **Status:** Proposed BA baseline

## 1. Executive Summary and Business Context

The Corporate Certification Tracker is an organization-wide web application and the single source of truth for employee certification records. It enables the Talent Owner / HR Administrator to centrally add, maintain, search, renew, and monitor certifications.

The business needs to replace spreadsheet-based tracking, reduce missed renewal windows, and maintain an auditable baseline for talent development. The MVP is a simple React/Vite frontend, FastAPI backend, and SQLite database with one administrative role.

## 2. Goals and Success Measures

- Record all employee and certification metadata in one system.
- Keep certification status current using validated lifecycle rules.
- Identify employees and certifications that need renewal.
- Provide a reliable pre-seeded demonstration dataset.
- Preserve metadata-only tracking; no certificates or external records are stored or retrieved.

## 3. Stakeholders

| Stakeholder | Responsibility | Primary Interest |
|---|---|---|
| Talent Owner / HR Administrator | Create, maintain, renew, and audit records | Accurate organization-wide compliance visibility |
| Organization Leadership | Review certification coverage and renewal risk | KPI visibility |
| Employees | Subjects of certification records | Correct employee and certification information |
| IT / Application Support | Operate and maintain the application | Reliable startup, data integrity, and supportability |

## 4. Scope

### In scope

- Create employee profiles and certification entries.
- Edit employee and certification metadata.
- Renew certifications and update lifecycle status.
- Manually or automatically expire past-due certifications.
- Search and filter records.
- Show summary KPIs, upcoming renewals, and recent activity.
- Pre-seed at least 10 employee records in a demo/test SQLite database.
- Single-role Talent Owner access.

### Out of scope

- Employee self-service login or employee self-reporting.
- Document or file attachments.
- Automated email, SMS, calendar, or webhook notifications.
- Approval, verification, or multi-step workflows.
- External provider or HRIS integrations.
- Custom report builders or export engines.
- Public certificate verification.

## 5. Domain Glossary

| Term | Definition |
|---|---|
| Employee | A person tracked in the system and identified by Employee ID. |
| Certification | A credential associated with an employee. |
| Issuing Authority | Organization that issued the certification. |
| Date Achieved | Date the certification was issued or achieved. |
| Expiration Date | Date after which the certification is no longer current. |
| Talent Owner | Single administrative role for viewing and managing the system. |
| Recent Activity | Record of recently added or modified certification records. |

## 6. Status Model

| Status | Meaning |
|---|---|
| In Progress | Certification is being pursued and is not yet achieved. |
| Active | Certification has been achieved and has not reached renewal risk or expiration. |
| Expiring Soon | Certification has an expiration date within the next 30 calendar days. |
| Expired | Certification expiration date is in the past or is manually marked expired. |
| Renewed | A completed renewal transaction recorded against an existing certification. |

Status precedence:

1. A manually expired certification remains Expired until renewed.
2. A renewal sets the certification to Active and requires a new Issue Date and Expiration Date.
3. Past-due certifications are Expired regardless of their previous status.
4. Active or Renewed certifications with an expiration date 30 calendar days from the current date or less, but not past due, become Expiring Soon.

An expiration date equal to the current date is the final valid day and does not become Expired until the next calendar day.

## 7. Business Rules

- BR-01: Employee ID must be present, unique, and non-blank.
- BR-02: Employee Name and Email Address must be present and validly formatted.
- BR-03: Department / Team / Role must be retained as structured employee metadata.
- BR-04: Certification Name and Issuing Authority must be present.
- BR-05: Date Achieved cannot be later than the current date.
- BR-06: Expiration Date must be after Date Achieved.
- BR-07: The system must reject past-due renewal values unless the explicit Expire operation is used.
- BR-08: Valid statuses are In Progress, Active, Expiring Soon, Expired, and Renewed.
- BR-09: Expiring Soon includes any future expiration date 30 or fewer calendar days away.
- BR-10: A renewal requires a new Issue Date and future Expiration Date and changes the status to Active.
- BR-11: Employee and certification records are not deleted in the MVP; records remain available for audit visibility.
- BR-12: Seed data is demo/test-only and should not be deployed as production baseline data.
- BR-13: Real-time search applies to Employee Name, Employee ID, and Certification Name.
- BR-14: Filter combinations use AND semantics; each status or timeline control narrows the same result set.
- BR-15: Dashboard totals and upcoming lists use the same status and date rules as record views.
- BR-16: Recent activity includes the most recently added or modified certification records.
- BR-17: All record changes must retain visible notes or remarks when supplied.

## 8. Functional Requirements

| Req ID | Requirement |
|---|---|
| BR-01 | Register an employee profile with all required employee metadata. |
| BR-02 | Register a certification and associate it with an employee. |
| BR-03 | Edit employee and certification metadata. |
| BR-04 | Renew a certification and update issue/expiration dates. |
| BR-05 | Expire an overdue certification automatically or manually. |
| BR-06 | Search employees/certifications by name, ID, or certification name. |
| BR-07 | Filter records by status and 30/60/90-day expiry timelines. |
| BR-08 | Display KPI totals for active, in-progress, and near-expiry certifications. |
| BR-09 | Display a focused upcoming expiration/renewal table. |
| BR-10 | Display recent certification additions or modifications. |
| BR-11 | Pre-seed at least 10 realistic employees and one or more certification records. |
| BR-12 | Enforce one-role Talent Owner access and administrative capabilities. |

## 9. Assumptions and Constraints

- The MVP uses calendar days and the system date for status calculations.
- SQLite is a development/MVP persistence choice and is not assumed to provide enterprise-grade concurrency.
- No external notification or integration dependency is part of MVP.
- Email format validation is required, but domain and deliverability validation is not.
- Text search is case-insensitive.
- Seed data is representative and does not contain real-person information.
- An employee profile can have multiple certifications.
- No deletion capability is exposed in MVP.

## 10. Open Policy Decisions

The following items remain implementation decisions and are tracked in `open_questions_for_pm.md`:
- Whether edits may alter employee ID.
- Whether duplicate certification combinations are prevented.
- Whether status is calculated only on data access or persists from scheduled/background operations.
- Whether 60/90-day filters are inclusive and whether they combine with status filters.
- How many recent activity entries are shown.
