# User Acceptance Test Cases

## UAT-TC-01: Register Employee
- **Persona:** Talent Owner
- **Preconditions:** Application is open; Employee ID is not already in use.
- **Steps:**
  1. Open employee registration.
  2. Enter unique Employee ID, name, valid email, department/team, and role.
  3. Save.
- **Expected Business Result:** Employee is created and available for certification assignment.
- **Pass/Fail:** Pass if all entered values are visible and the employee remains after refresh.

## UAT-TC-02: Reject Duplicate or Blank Employee Values
- **Persona:** Talent Owner
- **Preconditions:** An employee record already exists.
- **Steps:**
  1. Attempt to register a duplicate Employee ID.
  2. Submit an otherwise valid profile with a required field blank.
- **Expected Business Result:** Both submissions are rejected with clear field-level errors.
- **Pass/Fail:** Pass if no invalid record is created.

## UAT-TC-03: Add Certification
- **Persona:** Talent Owner
- **Preconditions:** Employee exists.
- **Steps:**
  1. Select employee.
  2. Add certification name, authority, issue date, expiration date, status, and notes.
  3. Save.
- **Expected Business Result:** Certification is associated and visible.
- **Pass/Fail:** Pass if all values persist and the relationship is correct.

## UAT-TC-04: Reject Invalid Certification Dates
- **Persona:** Talent Owner
- **Preconditions:** Employee exists.
- **Steps:**
  1. Enter Issue Date after today.
  2. Enter Expiration Date equal to or before Issue Date.
  3. Save.
- **Expected Business Result:** Submission is rejected with date validation errors.
- **Pass/Fail:** Pass if no invalid record is stored.

## UAT-TC-05: Edit Certification
- **Persona:** Talent Owner
- **Preconditions:** Existing certification.
- **Steps:**
  1. Update authority and remarks.
  2. Save and refresh.
- **Expected Business Result:** Updated values persist and recent activity reflects the modification.
- **Pass/Fail:** Pass if data and activity are consistent.

## UAT-TC-06: Cancel Invalid Edit
- **Persona:** Talent Owner
- **Preconditions:** Existing certification.
- **Steps:**
  1. Enter an invalid date combination.
  2. Save.
- **Expected Business Result:** Save is rejected and previous stored values remain.
- **Pass/Fail:** Pass if no partial update occurs.

## UAT-TC-07: Renew Certification
- **Persona:** Talent Owner
- **Preconditions:** Existing certification, including Expired or Expiring Soon.
- **Steps:**
  1. Start renewal.
  2. Enter a new Issue Date and future Expiration Date.
  3. Submit.
- **Expected Business Result:** Certification is updated and status becomes Active.
- **Pass/Fail:** Pass if dates and status persist.

## UAT-TC-08: Reject Invalid Renewal
- **Persona:** Talent Owner
- **Preconditions:** Existing certification.
- **Steps:**
  1. Leave renewal dates blank.
  2. Enter a past Expiration Date.
  3. Submit.
- **Expected Business Result:** Renewal is rejected and original status/dates remain unchanged.
- **Pass/Fail:** Pass if no partial renewal occurs.

## UAT-TC-09: Manual Expiration
- **Persona:** Talent Owner
- **Preconditions:** Active or In Progress certification.
- **Steps:**
  1. Select manual Expire.
  2. Confirm.
- **Expected Business Result:** Status becomes Expired.
- **Pass/Fail:** Pass if status and activity update immediately.

## UAT-TC-10: Expiring Soon at 30-Day Boundary
- **Persona:** Talent Owner
- **Preconditions:** Active certification expires exactly 30 calendar days from today.
- **Steps:**
  1. Refresh or load the certification.
  2. Review status and dashboard.
- **Expected Business Result:** Status is Expiring Soon.
- **Pass/Fail:** Pass if the record appears in Expiring Soon totals and 30-day list.

## UAT-TC-11: Expiration Date Boundaries
- **Persona:** Talent Owner
- **Preconditions:** Test records expire yesterday, today, tomorrow, and 31 days from today.
- **Steps:**
  1. Load and refresh records.
  2. Compare statuses.
- **Expected Business Result:** Yesterday is Expired, today remains Active/Expiring Soon, tomorrow is Expiring Soon, and 31 days is not Expiring Soon.
- **Pass/Fail:** Pass if every boundary is correct.

## UAT-TC-12: Search by Employee Name or ID
- **Persona:** Talent Owner
- **Preconditions:** Searchable records exist.
- **Steps:**
  1. Search by full employee name.
  2. Search by exact Employee ID.
- **Expected Business Result:** Relevant records are returned.
- **Pass/Fail:** Pass if all and only expected matches appear.

## UAT-TC-13: Search by Certification Name and Empty Result
- **Persona:** Talent Owner
- **Preconditions:** Records exist.
- **Steps:**
  1. Search for an existing certification name.
  2. Search for text with no matches.
- **Expected Business Result:** Matching records appear; unmatched search shows a clear empty state.
- **Pass/Fail:** Pass if expected matching and no-match behavior is delivered.

## UAT-TC-14: Combined Status and Timeline Filter
- **Persona:** Talent Owner
- **Preconditions:** Records cover all statuses and timelines.
- **Steps:**
  1. Select Expiring Soon status.
  2. Select 30-day timeline.
  3. Apply.
- **Expected Business Result:** Only matching Expiring Soon records expire within 30 days.
- **Pass/Fail:** Pass if no record outside the combined filter appears.

## UAT-TC-15: 60/90-Day Timeline Filter
- **Persona:** Talent Owner
- **Preconditions:** Records expire within 30, 60, and 90 days.
- **Steps:**
  1. Apply 60-day timeline.
  2. Apply 90-day timeline.
- **Expected Business Result:** Timeline logic uses the organization-approved inclusive window.
- **Pass/Fail:** Pass once explicit window semantics are configured; pending PM decision if otherwise unspecified.

## UAT-TC-16: Dashboard KPI Cards
- **Persona:** Talent Owner
- **Preconditions:** Seeded or test records vary by status.
- **Steps:**
  1. Open dashboard.
  2. Compare cards to record counts.
- **Expected Business Result:** Active, In Progress, and Expiring Soon totals match underlying records.
- **Pass/Fail:** Pass if every KPI is accurate.

## UAT-TC-17: Upcoming Expirations
- **Persona:** Talent Owner
- **Preconditions:** Future and past expiration records exist.
- **Steps:**
  1. Open dashboard.
  2. Review upcoming expirations.
- **Expected Business Result:** The focused table includes current upcoming renewals in chronological order and excludes already expired records.
- **Pass/Fail:** Pass if list and ordering are correct.

## UAT-TC-18: Recent Activity
- **Persona:** Talent Owner
- **Preconditions:** Certification records are recently added or edited.
- **Steps:**
  1. Open dashboard.
  2. Add or edit a certification.
  3. Reopen dashboard.
- **Expected Business Result:** Recent activity reflects the latest certification change.
- **Pass/Fail:** Pass if activity is fresh and accurate.

## UAT-TC-19: Seed 10+ Employee Records
- **Persona:** Talent Owner
- **Preconditions:** Demo/test database is initialized.
- **Steps:**
  1. Open employee/certification list.
  2. Count unique employees.
- **Expected Business Result:** At least 10 realistic employee records are available.
- **Pass/Fail:** Pass if threshold is met.

## UAT-TC-20: Seed Status Variety
- **Persona:** Talent Owner
- **Preconditions:** Demo/test database is initialized.
- **Steps:**
  1. Review status counts.
  2. Verify each status category with records.
- **Expected Business Result:** Seed data includes Active, In Progress, Expiring Soon, and Expired certifications.
- **Pass/Fail:** Pass if all four categories exist.

## UAT-TC-21: Single-Role Talent Owner Access
- **Persona:** Talent Owner
- **Preconditions:** Application is running.
- **Steps:**
  1. Access employee and certification functions.
  2. Attempt add, edit, renew, and expire operations.
- **Expected Business Result:** One administrative role can complete all MVP administrative operations.
- **Pass/Fail:** Pass if the Talent Owner can execute all in-scope operations.

## UAT-TC-22: No Deletion Capability
- **Persona:** Talent Owner
- **Preconditions:** Existing employee/certification records.
- **Steps:**
  1. Inspect available employee/certification actions.
  2. Attempt to delete if exposed.
- **Expected Business Result:** No hard or soft deletion workflow is offered.
- **Pass/Fail:** Pass if records cannot be deleted from the MVP interface.
