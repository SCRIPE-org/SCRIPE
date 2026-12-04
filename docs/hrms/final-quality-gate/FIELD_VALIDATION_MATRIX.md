# SCRIPE HRMS — Complete Field Validation Matrix

- **Branch:** `HRMS`
- **Scope:** Organization Departments, Recruitment & Candidates, Interviews, Employee Create & Edit, Personal Details, Contracts, Documents, Compensation & Incentives, Attendance & Schedules, Leave Management, and Payroll Fundamentals.
- **Verification Layers:** Frontend Zod / UI controls (`@core/ui/*`, `<PhoneInput defaultCountry="EG" />`), Backend FluentValidation & Command/Query handlers, PostgreSQL EF Core schemas (`organizationcore`, `hrms`), Vitest, `Hrms.Application.Tests`, and Playwright live API + UI E2E gates (`hrms-final-quality-gate.spec.ts`, `hrms-release-readiness.spec.ts`, `organization-departments-hrms.spec.ts`, `recruitment-interviews.spec.ts`).

---

## 1. Country-Aware Phone & Egyptian National ID Rules

### 1.1 Country-Aware Phone Validation
- **UI Primitive:** `<PhoneInput defaultCountry="EG" />` displaying `+20` country calling code by default with `dir="ltr"` and country selector (`EG`, `GB`, `SA`, etc.).
- **Egyptian Mobile (`EG`):** Exactly 11 national digits starting with `010`, `011`, `012`, or `015` (normalized consistently to E.164 `+201XXXXXXXXX`).
  - **Accepted:** `01012345678` -> `+201012345678`, `+201022334455`, `01115432109`, `01234567890`, `01512345678`.
  - **Rejected (`400`/`422` & UI validation):** 10-digit (`+20101234567`), 12-digit (`+2010123456789`), invalid mobile prefixes (`01312345678`, `01412345678`, `01612345678`), and alphabetic characters (`+2010123ABCD`).
- **Landlines & International Formats:** Preserves valid Egyptian landlines (`0227351234`) and international numbers (`+442079460958` UK) without enforcing the 11-digit Egyptian mobile rule on landlines or non-Egyptian countries.

### 1.2 Egyptian National ID Validation & PII Protection
- **Storage & Precision:** Stored as `string` (preserves leading zeros); never stored as numeric type.
- **Rules (for Egyptian nationality):**
  - Exactly 14 ASCII digits.
  - Valid century digit (`2` = 1900s, `3` = 2000s), valid calendar DOB (`<= today`, rejecting impossible dates such as Feb 30 or future dates), approved governorate codes (`01-04`, `11-19`, `21-29`, `31-35`, `88`). No invented undocumented checksum algorithm.
  - Non-Egyptian nationalities (e.g., `"British"` + `"UK-PP-998877"`) bypass Egyptian 14-digit NID rules cleanly.
  - Duplicate National ID within the same tenant is rejected (`400`/`409`/`422`).
- **Masking & Privacy:** `[AuditRedacted]` applied to National ID and Passport properties; API responses mask PII to last-4 format (`**********1234`).

### 1.3 Arabic Input & Bidirectional Directionality
- Supports single-part and multi-part Arabic names with diacritics (e.g., `"  مُحَمَّد عَبْدُ الرَّحْمَنِ السَّيِّد  "` -> trimmed cleanly on save), `dir="auto"` on free-text name inputs, and `dir="ltr"` on technical codes, emails, National IDs, and phone inputs.

---

## 2. Field Inventory Matrix Across All Modules

| Area / Form | Field | Req / Opt | Type & Constraints | FE + BE Validation | DB Persistence & Edge Cases Verified |
|---|---|---|---|---|---|
| **Departments** | `code` | Required | `string`, `<=50`, `/^[A-Za-z0-9][A-Za-z0-9_-]*$/`, unique per tenant, `dir="ltr"` | `DepartmentFormDialog` + FluentValidation | Create/Edit/Reload OK; duplicate code rejected (`400`/`409`) |
| **Departments** | `name` / `nameEn` / `nameAr` | `name` Req | `string`, `<=200`, trimmed | `DepartmentFormDialog` + FluentValidation | Arabic RTL + English names persisted cleanly |
| **Departments** | `branchId` / `parentDepartmentId` | Optional | Encrypted ID mapped to `Guid` | Dropdown + backend branch/cycle check | Parent/child hierarchy persisted (`DEPT-QG-ROOT` -> `DEPT-QG-SUB`) |
| **Departments** | `description` / `isActive` | Optional | `description <=500`; `bool` toggle | Form dialog + backend toggle command | Status activation/deactivation persisted & filtered |
| **Candidates** | `fullName`, `email` | Required | `fullName` trimmed `<=200`; valid unique email | `CandidateFormDialog` + Backend validator | Verified in `recruitment-interviews.spec.ts` |
| **Candidates** | `phone` | Optional | E.164 `+20` default / intl | `<PhoneInput defaultCountry="EG" />` + Backend | EG mobile, landline, intl accepted; invalid mobile rejected |
| **Candidates** | `intendedDepartmentId`, `cvFile` | Optional | Valid dept ref; whitelist & size check | FileService + Backend | CV attach + download verified; converted via `IStaffMemberCreationService` |
| **Interviews** | `scheduledAtUtc`, `roundNumber` | Required | ISO UTC datetime, `roundNumber >= 1` | Interview modal + Backend handler | Multi-round scheduling, rescheduling, recommendation persisted |
| **Employee Create** | `fullName` | Required | `string`, trimmed, Arabic diacritics & EN | `QuickAddEmployeeModal` + `CreateStaffMemberCommandValidator` | Verified whitespace trim & Arabic diacritics save/reload |
| **Employee Create** | `workEmail` (`email`) | Optional | Valid email format, `dir="ltr"`, unique per tenant | Modal + Backend validator | Persisted & reloaded; unique check enforced |
| **Employee Create** | `phone` | Optional | `<PhoneInput defaultCountry="EG" />`, EG mobile/landline/intl | Modal + Backend validator | Rejects `013...`, 10/12 digits, letters (`RR-1`, `Gate 2`) |
| **Employee Create** | `homeBranchId`, `hireDate` | Required | Valid tenant branch, ISO date (`future -> PendingStart`) | Modal + `CreateStaffMemberCommandHandler` | Future `+14d` -> `PendingStart`; past -> `Active` (`Gate 1`) |
| **Employee Create** | `primaryDepartmentId`, `jobPosition`, `jobGrade`, `directManagerId`, `isActive` | Optional | Valid FK refs; auto-generated `EMP-NNNNNN` | Unified `StaffMemberCreationService` | Persisted & visible across directory & profile tabs |
| **Employee Edit** | `fullName`, `email`, `phone`, `departmentId`, `branchId`, `managerId`, `jobTitle` | PUT-style edit | UI prepopulates all existing fields; direct API PUT requires full editable DTO | `EmployeeProfileView` + `UpdateStaffMemberCommandValidator` | UI single-field edit preserves email/phone/dept (`RR-1`); direct API omitted `Email = null` clears `Email` per `UpdateStaffMemberFieldRestrictionTests` |
| **Personal Details** | `nationality`, `nationalId`, `passportNumber`, `dateOfBirth`, `gender`, `maritalStatus`, `emergencyContactPhone`, `address` | Conditional | Egyptian -> 14-digit NID; non-Egyptian bypass; Emergency phone EG/intl | `useEmployeeProfileViewModel` + `UpsertStaffPersonalRecordCommandValidator` | Duplicate NID rejected; impossible date `2990230...` rejected; `[AuditRedacted]` + masking verified (`Gate 2`) |
| **Contracts** | `contractType`, `startDate`, `endDate`, `probationEndDate`, `baseSalary`, `notes` | `contractType`, `startDate` Req | `endDate >= startDate`, `baseSalary >= 0` | Contract form + Backend | Verified in Employee Profile Contracts tab (`Gate 1`) |
| **Documents** | `title`, `documentType`, `file`, `expiryDate` | `title`, `file` Req | Extension & MIME whitelist, size cap | Documents tab + `FileService` | Verified in Profile Documents & Recruitment CV |
| **Compensation** | `wageBasis`, `baseRate`, `currency`, `effectiveFrom`, `effectiveTo`, `changeReason` | `wageBasis`, `baseRate`, `effectiveFrom` Req | `baseRate >= 0` (`< 0` rejected); non-overlapping ranges (`400`/`409`/`422`) | `RegisterCompensationModal` + Backend | Monthly 12000 / Daily 500 / Hourly 150 verified (`Gate 3`, `RR-1`) |
| **Comp Components** | `category`, `frequency`, `title`, `amount`, `isTaxable`, `isSubjectToSocialInsurance` | Required | `amount >= 0`; taxable & SI flags respected | Compensation tab + Backend | Allowance, Bonus, Commission, Deduction reflected in Payroll (`Gate 3`) |
| **Work Schedules** | `name`, `code`, `days[0..6]`, `graceLateMinutes`, `graceEarlyDepartureMinutes`, `weeklyHours` | `name`, times Req | Unique code per tenant; `weeklyHours > 0` | `WorkScheduleModal` + Backend | Sun-Thu working / Fri-Sat rest created & used in Leave calculation (`RR-1`) |
| **Attendance** | `staffMemberId` / `employeeCode`, `date`, `checkInTime`, `checkOutTime`, `timezone`, Correction `reason`, `approvedMinutes` | `date` Req; Correction `reason` Req | `checkOut >= checkIn`; omitted `checkOutTime` -> `Incomplete`; UTC normalized | `ManualPunchModal`, `AttendanceCorrectionModal`, `AttendanceCommandHandlers` | Incomplete (`checkIn` only) & `OnLeave` statuses verified (`RR-1`); **Legacy note:** `ManualPunchModal` & `ScheduleAssignmentModal` accept raw `Guid` (`Phase03Sprint02AttendanceTests` contract dependency) |
| **Leave Requests** | `staffMemberId`, `leaveTypeId`, `startDate`, `endDate`, `reason`, `confirmedTotalDays` | Req | `endDate >= startDate`; overlap rejected; schedule-aware rest day exclusion; insufficient balance refused; `ScheduleReviewRequired` safety gate | `SubmitLeaveRequestModal` + `LeaveSprint03Queries` + `ScheduleAwareLeaveCalculator` | `RR-1` verified Fri/Sat rest days excluded (`restDaysCount: 2, workingDaysCount: 2`); `Gate 3` verified balance `21 -> 18` |
| **Payroll** | Period (`year`, `month`, `name`, `startDate`, `endDate`), Run (`payrollPeriodId`, `notes`), Finalize (`forceOverrideReviewAlerts`), Payment (`referenceNumber`, `paymentMethod`) | Period `year`/`month`/`dates`, Payment `referenceNumber` Req | `year` 2020-2100, `month` 1-12; duplicate period conflict; finalized run immutable (`recalculate` rejected); Egyptian SI 11%/18.75% + 0.05% Martyrs Fund | `CreatePeriodModal`, `FinalizeRunModal`, `PayrollService`, `GenerateDraftPayrollRunCommand`, `GetPayrollRunByIdQuery` | Fixed `FinalizedAtUtc` reload loss + AR empty-state text (`RR-1`, `RR-2`, `Gate 3`) |
