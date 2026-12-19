# Data Model

## Entity Relationship Diagram

```mermaid
erDiagram
  STUDENTS ||--o{ STUDENT_CERTIFICATIONS : has
  CERTIFICATIONS ||--o{ STUDENT_CERTIFICATIONS : assigned_to

  STUDENTS {
    integer id PK
    text employee_id UK
    text name
    text email
    text department
    text role
    text created_at_utc
    text updated_at_utc
  }

  CERTIFICATIONS {
    integer id PK
    text name
    text issuing_authority
    text date_achieved
    text expiration_date
    text remarks
    integer manually_expired
    text created_at_utc
    text updated_at_utc
  }

  STUDENT_CERTIFICATIONS {
    integer id PK
    integer student_id FK
    integer certification_id FK
  }
```

## Physical Tables

### students

- `id`: internal immutable integer primary key.
- `employee_id`: public immutable identifier, unique and nonblank.
- `name`, `email`, `department`, `role`: required or nullable according to the API.
- `created_at_utc`, `updated_at_utc`: UTC ISO-8601 timestamps.
- No delete column or soft-delete workflow.

### certifications

- `name`, `issuing_authority`: required.
- `date_achieved`, `expiration_date`: ISO date-only `YYYY-MM-DD`.
- `remarks`: optional free text.
- `manually_expired`: source flag for manual Expire. Renewal sets false.
- `created_at_utc`, `updated_at_utc`: UTC timestamps.

### student_certifications

- Enforces employee/certification association.
- Unique pair `(student_id, certification_id)`.

## DDL

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    email TEXT NOT NULL CHECK (length(trim(email)) > 0),
    department TEXT NOT NULL,
    role TEXT NOT NULL,
    created_at_utc TEXT NOT NULL,
    updated_at_utc TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS certifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    issuing_authority TEXT NOT NULL CHECK (length(trim(issuing_authority)) > 0),
    date_achieved TEXT NOT NULL,
    expiration_date TEXT,
    remarks TEXT,
    manually_expired INTEGER NOT NULL DEFAULT 0 CHECK (manually_expired IN (0,1)),
    created_at_utc TEXT NOT NULL,
    updated_at_utc TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cert_status
    ON certifications(manually_expired, expiration_date);
CREATE INDEX IF NOT EXISTS idx_cert_updated
    ON certifications(updated_at_utc DESC);
CREATE UNIQUE INDEX IF NOT EXISTS uq_cert_employee_name_authority
    ON certifications(name COLLATE NOCASE, issuing_authority COLLATE NOCASE);
```

The final unique index requires association context and is represented correctly through `student_certifications` rather than global certification uniqueness:

```sql
CREATE UNIQUE INDEX IF NOT EXISTS uq_student_certification_name_authority
    ON student_certifications(student_id, certification_id);

CREATE TABLE IF NOT EXISTS student_certifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    certification_id INTEGER NOT NULL,
    FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE RESTRICT,
    FOREIGN KEY(certification_id) REFERENCES certifications(id) ON DELETE RESTRICT,
    UNIQUE(student_id, certification_id)
);
```

Duplicate name/authority for one employee is enforced in application validation plus a student association query. If data volume requires a denormalized name/authority index, it must remain association-scoped and not global.

## Timestamp Rules

- UTC timestamps use ISO-8601 `YYYY-MM-DDTHH:mm:ss.sssZ`.
- Date-only lifecycle fields use ISO-8601 `YYYY-MM-DD`.
- `today` is evaluated from `datetime.now(timezone.utc).date()` only after converting to the deployment's configured calendar date. No browser timezone is used for lifecycle decisions.
