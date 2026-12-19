# User Stories

## US-101: Register Employee
**As a** Talent Owner
**I want to** register an employee profile
**So that** certifications can be associated with one identifiable employee.

#### Preconditions
- The Talent Owner is authorized to access the application.

#### Acceptance Criteria (Gherkin format)
- **Scenario 1: Happy Path**
  - Given a new employee with a unique Employee ID, name, valid email, department/team, and role
  - When the Talent Owner submits the employee profile
  - Then the employee is saved and available for certification assignment.
- **Scenario 2: Validation Failure**
  - Given an Employee ID that is already in use or a required field that is blank
  - When the Talent Owner submits the profile
  - Then the system rejects it and identifies the invalid field.

## US-102: Add Certification
**As a** Talent Owner
**I want to** add certification metadata to an employee
**So that** the organization has a complete certification record.

#### Preconditions
- The employee exists.

#### Acceptance Criteria (Gherkin format)
- **Scenario 1: Happy Path**
  - Given a selected employee and valid certification details
  - When the Talent Owner adds the certification
  - Then it is associated with the employee and appears in the catalog.
- **Scenario 2: Invalid Dates**
  - Given a Date Achieved later than today or an Expiration Date not later than Date Achieved
  - When the Talent Owner submits the record
  - Then the system rejects the record and explains the date rule.

## US-103: Edit Certification
**As a** Talent Owner
**I want to** edit certification details and remarks
**So that** records remain accurate over time.

#### Preconditions
- The certification exists.

#### Acceptance Criteria (Gherkin format)
- **Scenario 1: Update Record**
  - Given an existing certification
  - When the Talent Owner updates allowed fields and saves
  - Then the updated values are displayed and the modification appears in recent activity.
- **Scenario 2: Invalid Status or Date**
  - Given invalid status or date values
  - When the Talent Owner saves
  - Then the system rejects the change and retains the previous values.

## US-104: Renew Certification
**As a** Talent Owner
**I want to** record a renewal
**So that** the certification can continue as current without losing its history.

#### Preconditions
- The certification exists.

#### Acceptance Criteria (Gherkin format)
- **Scenario 1: Successful Renewal**
  - Given a certification and a new Issue Date and future Expiration Date
  - When the Talent Owner records the renewal
  - Then the system updates the dates and status to Active.
- **Scenario 2: Invalid Renewal**
  - Given missing renewal dates or an expiration date in the past
  - When the Talent Owner submits renewal
  - Then renewal is rejected and the existing status remains unchanged.

## US-105: Mark Certification Expired
**As a** Talent Owner
**I want to** manually expire a certification
**So that** its status accurately reflects that it is no longer current.

#### Preconditions
- The certification exists.

#### Acceptance Criteria (Gherkin format)
- **Scenario 1: Manual Expiration**
  - Given an Active or In Progress certification
  - When the Talent Owner marks it expired
  - Then its status becomes Expired.
- **Scenario 2: Automatic Expiration Boundary**
  - Given a certification with an expiration date before today
  - When the status is calculated or refreshed
  - Then the status becomes Expired.

## US-106: Search Certifications
**As a** Talent Owner
**I want to** search by employee name, Employee ID, or certification name
**So that** I can quickly find a specific record.

#### Preconditions
- Certification records exist.

#### Acceptance Criteria (Gherkin format)
- **Scenario 1: Matching Search**
  - Given records exist
  - When the Talent Owner enters a search value
  - Then matching employee or certification records are returned immediately.
- **Scenario 2: No Matches**
  - Given no record matches the search
  - When the Talent Owner submits the search
  - Then an empty-result state is displayed.

## US-107: Filter by Status and Timeline
**As a** Talent Owner
**I want to** filter records by status and expiry timeline
**So that** I can prioritize renewal work.

#### Preconditions
- Certification records with varied statuses and expiration dates exist.

#### Acceptance Criteria (Gherkin format)
- **Scenario 1: Combined Filters**
  - Given the Talent Owner selects Active status and 30-day timeline
  - When the filters are applied
  - Then only Active certifications expiring within 30 calendar days are returned.
- **Scenario 2: No Results**
  - Given filters with no matching records
  - When applied
  - Then the system displays no matching records clearly.

## US-108: Review Dashboard
**As a** Talent Owner
**I want to** review KPI cards, upcoming expirations, and recent activity
**So that** I can monitor certification risk at a glance.

#### Preconditions
- The demo database contains varied certification records.

#### Acceptance Criteria (Gherkin format)
- **Scenario 1: Dashboard Summary**
  - Given existing certification records
  - When the Talent Owner opens the dashboard
  - Then it shows total Active, In Progress, and Expiring Soon counts.
- **Scenario 2: Upcoming and Recent Lists**
  - Given upcoming and recently modified certifications
  - When the dashboard loads
  - Then it lists upcoming expirations and recent certification activity.

## US-109: Track Expiring Soon
**As a** Talent Owner
**I want to** have approaching expirations identified automatically
**So that** renewal work is prioritized before credentials expire.

#### Preconditions
- A certification has an Active or Renewed status.

#### Acceptance Criteria (Gherkin format)
- **Scenario 1: 30-Day Boundary**
  - Given today plus 30 calendar days equals the expiration date
  - When status is calculated
  - Then the certification status is Expiring Soon.
- **Scenario 2: Past Due and Future Boundary**
  - Given the expiration date is yesterday
  - Then status is Expired; given 31 days remain
  - Then status is not Expiring Soon.

## US-110: Load Demonstration Baseline
**As a** Talent Owner
**I want to** have realistic demo records available
**So that** I can validate and demonstrate the application immediately.

#### Preconditions
- A demo/test SQLite database is initialized.

#### Acceptance Criteria (Gherkin format)
- **Scenario 1: Seeded Records**
  - Given the demo database is initialized
  - When the Talent Owner opens the application
  - Then at least 10 employees and multiple certification records are available.
- **Scenario 2: Status Variety**
  - Given seeded records
  - When the records are viewed
  - Then they include Active, In Progress, Expiring Soon, and Expired examples.
