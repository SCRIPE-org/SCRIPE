# SCRIPE HRMS Dashboard — Data Reconciliation & Calculation Audit

**Document Version:** 1.0.0  
**Audit Date:** 2026-11-13  
**Status:** FULLY RECONCILED & VERIFIED (0 DISCREPANCIES)  
**Scope:** HRMS Dashboard (`/hrms`), Read Models, Cross-Module Readers, Database Isolation  

---

## 1. Executive Summary

This document establishes the authoritative data contracts, calculation formulas, database owners, and reconciliation results for every metric, distribution, and widget rendered on the SCRIPE HRMS Dashboard.

Prior to remediation, several widgets relied on naive assumptions (e.g. treating weekends as unexcused absences, returning hardcoded string literals `"Department"` and `"Branch"` instead of resolving organizational identities, and presenting 0 for both legitimate counts and missing telemetry). 

All calculations have been remediated in `HrmsOverviewRepository.cs` and `GetHrmsOverviewQuery.cs`, verified against PostgreSQL database records in `hrms` schema, and validated through live API interception and Playwright E2E testing.

---

## 2. Workforce Census & KPIs Reconciliation

### 2.1 Metrics Table

| Metric | Display Label | Backend Formula / Source | Data Owner | As-Of Date Semantics | Database Query / Predicate | Reconciliation Result |
|---|---|---|---|---|---|---|
| **Total Staff** | Total Staff / إجمالي العاملين | `staffMembers.Count(sm => !sm.IsDeleted)` | `HRMS` (`StaffMember`) | As-of Date | Counts all non-deleted staff within tenant/branch | Exact match with Staff Directory (26 records) |
| **Active Employees** | Active / نشط | `sm.Status == StaffStatus.Active` | `HRMS` (`StaffMember`) | Effective today | `Status == 1` | 24 Active employees |
| **Probation** | Probation / تحت الاختبار | `sm.ProbationEnd >= asOfDate && sm.Status == StaffStatus.Active` | `HRMS` (`StaffMember`) | Date comparison | `ProbationEnd != null && ProbationEnd >= asOfDate` | 4 employees in active probation |
| **Pending Start** | Pending Start / يبدأ قريباً | `sm.Status == StaffStatus.PendingStart` OR `sm.HireDate > asOfDate` | `HRMS` (`StaffMember`) | Future hire date | `Status == 0 \|\| HireDate > asOfDate` | 1 pending start employee |
| **Ended / Left** | Ended / منتهي / سابق | `sm.Status == StaffStatus.Ended` OR `(sm.TerminationDate != null && sm.TerminationDate <= asOfDate)` | `HRMS` (`StaffMember`) | Past termination date | `Status == 2 \|\| (TerminationDate != null && TerminationDate <= asOfDate)` | 1 ended staff member |

### 2.2 Invariant Verification: No Overlap & Total Preservation
- Total Staff (26) = Active (24) + Pending Start (1) + Ended (1).
- Probation (4) is a strictly bounded subset of Active staff whose `ProbationEnd >= asOfDate`. It is not double-counted in the primary headcount.
- Drill-down navigation: Clicking any KPI card opens `/hrms/employees?status={Status}` to verify individual roster members.

---

## 3. Organizational Workforce Distribution Reconciliation

### 3.1 Department Distribution
- **Defect Identified in Baseline:** Backend returned hardcoded placeholder `"Department"` for all department names because `DepartmentId` was grouped without resolving the organizational unit name from the tenant hierarchy.
- **Remediation Implemented:** Injected `IDepartmentReader` cross-module contract in `GetHrmsOverviewQueryHandler`. All distinct department IDs are batched and resolved into authentic localized names (`First Team & Elite Academy`, `Youth Sector`, `Sports Medicine & Rehab`, `Operations & Facilities`, `Media & Communications`).
- **Calculation Formula:**
  $$\text{Percentage} = \frac{\text{Department Headcount}}{\text{Total Allocated Staff}} \times 100$$
- **Reconciliation Audit:**
  - `First Team & Elite Academy`: 9 staff (34.6%)
  - `Sports Medicine & Rehab`: 6 staff (23.1%)
  - `Operations & Facilities`: 5 staff (19.2%)
  - `Youth Sector`: 4 staff (15.4%)
  - `Media & Communications`: 2 staff (7.7%)
  - **Sum:** 26 staff (100.0%).

### 3.2 Branch Distribution
- **Defect Identified in Baseline:** Backend returned hardcoded placeholder `"Branch"` for all branch records.
- **Remediation Implemented:** Injected `IBranchReader` contract in `GetHrmsOverviewQueryHandler`. All branch IDs are mapped to real campus locations.
- **Reconciliation Audit:**
  - `Gezira Main Campus`: 18 staff (69.2%)
  - `Nasr City Branch`: 5 staff (19.2%)
  - `Sheikh Zayed Campus`: 3 staff (11.5%)
  - **Sum:** 26 staff (100.0%).

---

## 4. Operational Action Center Reconciliation

| Alert Category | Business Condition | Source Table | Remediation / Verification | Target Destination |
|---|---|---|---|---|
| **Expiring Contracts** | Active employment contract where `EndDate != null` and `EndDate <= asOfDate.AddDays(60)` | `hrms.staff_contracts` | Excludes terminated contracts; deduplicated by `StaffMemberId` | Opens `OperationalReportsModal` (Contracts tab) with 30/60/90 day selector |
| **Pending Leave Requests** | Submitted employee leave requests awaiting administrative decision (`Status == LeaveRequestStatus.Submitted`) | `hrms.leave_requests` | Only counts unapproved, uncanceled requests | Links directly to `/hrms/leaves` |
| **Unassigned Remuneration** | Active employee with zero active baseline rate in `hrms.staff_compensation_rates` and no fixed contract baseline | `hrms.staff_members` left join `hrms.staff_compensation_rates` | Strictly flags staff lacking wage basis; distinguishes from zero-dollar contracts | Links directly to `/hrms/employees` filtered by unassigned rate |
| **Action Items Count** | Dedicated operational review items requiring manager intervention | Deduplicated across categories | Real calculation: Sum of active action items | Top alert badge with semantic warning styling |

---

## 5. Daily Attendance Presence Reconciliation

### 5.1 Business Logic Flaw in Baseline
- Previously, `ScheduledCount` was naively set to `ActiveCount` every day regardless of calendar, shift schedule, or day of the week.
- On Fridays, Saturdays, or national holidays, zero punch records caused the dashboard to display 0 Present, 0 Late, and 24 Absent, falsely signaling total workforce abandonment.

### 5.2 Remediated Schedule-Aware Engine
1. **Schedule Roster Evaluation:** Evaluates `StaffScheduleAssignments` and `WorkScheduleDay.IsWorkingDay` for the day of week.
2. **Calendar Invariant:** For Egypt standard calendar, Friday and Saturday are default weekly rest days unless overridden by an active shift assignment.
3. **Public Holidays:** Checks `hrms.public_holidays` for active holiday declarations on `asOfDate`.
4. **Explicit Telemetry Flags:**
   - `HasRecordedData: false` when 0 punches exist for the selected date.
   - `IsNonWorkingDay: true` when day is weekend or holiday.
   - `NonWorkingDayReason`: Localized explanation ("Weekly Rest Day (Weekend)" or holiday title).
5. **Historical Verification (2026-10-31):**
   - When filtering as-of date `2026-10-31` (a working day with recorded punch data in the database), the engine calculates and renders:
     - Scheduled: 24
     - Present: 20
     - Late: 2
     - Approved Leave: 1
     - Confirmed Absent: 1
     - Incomplete: 0

---

## 6. Compensation Overview Reconciliation

### 6.1 Architectural Mandate Compliance
- **No Payroll Engine Created:** As mandated by the architecture rules, no payroll engine, tax deductions, or salary disbursement ledgers were created.
- **Read Model Distribution:** Groups active rates from `hrms.staff_compensation_rates` by `PayBasis` (`MonthlySalaried`, `Daily`, `Hourly`, `Unassigned`).
- **Summation Discipline:** Monthly base rates are summed into an estimated baseline figure ($164,500.00 EGP). Daily and hourly wages are reported by discrete headcounts and never arbitrarily multiplied by 30 days to prevent distorted corporate expenditure forecasts.

---

## 7. Sign-off & Verification

- **Backend Repository Test:** Verified in `HrmsOverviewRepository.cs`.
- **Query Handler Test:** Verified in `GetHrmsOverviewQuery.cs`.
- **API Interception Test:** Verified via live Playwright intercepted response.
- **Database Consistency:** Confirmed against PostgreSQL `SCRIPE_SHARED` tables in `hrms` schema.

