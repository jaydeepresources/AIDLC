# Minimum Viable Product (MVP) Specification: Corporate Certification Tracker

## 1. Executive Summary & Objective
The **Corporate Certification Tracker** is an organization-wide web application designed to serve as a single source of truth for employee certification records. The primary objective is to empower the organization-wide talent owner to centrally manage, track, and monitor employee certifications and status changes in a simple, structured, and reliable manner.

By streamlining certification record-keeping, the solution eliminates manual spreadsheet tracking, prevents missed renewal windows, and establishes an auditable baseline for talent development.

---

## 2. Core User Persona & Access Control
* **Primary Persona:** Talent Owner / HR Administrator
  * Responsible for recording, maintaining, auditing, and updating certification data across all employees.
* **Access Model:** Basic single-role access control tailored for the Talent Owner (administrative viewing and management capabilities).

---

## 3. Scope of Requirements

### 3.1 Data Management & Metadata Tracking
The system must capture and maintain structured metadata for employees and their associated certifications:

* **Employee Metadata:**
  * Employee Identifier (Employee ID)
  * Employee Name
  * Email Address
  * Department / Team / Role
* **Certification Metadata:**
  * Certification Name
  * Issuing Authority / Organization
  * Date Achieved (Issue Date)
  * Renewal / Expiration Date
  * Status: `In Progress`, `Active`, `Expiring Soon`, `Expired`, `Renewed`
  * Remarks / Notes (Free-text notes for audit trail, milestones, or verification details)

### 3.2 Core Functional Features
* **CRUD & Lifecycle Operations:**
  * **Add:** Create new employee profiles and assign certification entries.
  * **Edit:** Update certification details, status, or notes.
  * **Renew:** Record updated renewal/expiry dates and transition status to `Renewed` / `Active`.
  * **Expire:** Manually or automatically mark past-due certifications as `Expired`.
* **Search & Filter Capabilities:**
  * Real-time search by Employee Name, Employee ID, or Certification Name.
  * Multi-attribute filtering by Status (`In Progress`, `Active`, `Expiring Soon`, `Expired`) and Expiry Timeline (e.g., expiring in 30, 60, or 90 days).
* **Summary Dashboard:**
  * **KPI Summary Cards:** Total active certifications, certifications in progress, and certifications nearing expiry.
  * **Upcoming Expirations / Renewals:** Focused table or alert list showing certifications approaching expiration.
  * **Recent Activity Feed:** Stream of recently added or modified certification records.

---

## 4. Pre-seeded Data Baseline
To facilitate immediate validation, end-user demonstrations, and user testing without requiring initial manual input:
* The database must be pre-populated with **at least 10 realistic employee records**.
* Each employee must be associated with **one or more certification records**.
* The sample data must represent diverse statuses (`Active`, `In Progress`, `Expiring Soon`, `Expired`) across various issuing authorities and realistic dates.

---

## 5. Scope Boundaries

### In-Scope (MVP)
* Centralized certification catalog and employee-to-certificate mapping.
* Full certification lifecycle operations (Add, Edit, Renew, Expire).
* Search, filter, and alert summary dashboard.
* Pre-seeded baseline dataset (10+ employees with realistic certification records).
* Single-role Talent Owner interface.

### Out of Scope
* **Employee Self-Service Portal:** Employees will not log in or self-report certifications.
* **Document / File Attachments:** No upload/storage of PDF certificates, scans, or verification assets (metadata-only tracking).
* **Automated External Notifications:** No automated email/SMS dispatch or calendar pushes.
* **Approval & Verification Workflows:** No multi-step approval chains.
* **Third-Party Integrations:** No direct integration with external verification providers (e.g., Credly, LinkedIn) or enterprise HRIS platforms.
* **Advanced Analytics & Export:** No custom report builders or multi-format data export engines.

---

## 6. Architecture & Technology Stack
* **Frontend:** React (powered by Vite, modern component-based UI)
* **Backend:** Python with FastAPI (RESTful API architecture)
* **Database:** SQLite (lightweight, zero-configuration embedded relational storage)

---

## 7. Expected Business Outcomes
* **Operational Efficiency:** Substantially reduces administrative effort and human error associated with manual tracking.
* **Visibility & Compliance:** Delivers clear, organization-wide visibility into skill acquisition, ongoing progress, and expiring credentials.
* **Extensibility:** Establishes a clean, production-ready foundation for future enhancements (e.g., employee portals, notification pipelines, credential verification).
