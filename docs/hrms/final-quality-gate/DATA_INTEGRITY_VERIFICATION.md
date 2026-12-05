# SCRIPE HRMS — Employee Data Integrity, Partial Update & Masked PII Verification

- **Branch:** `HRMS`
- **Database Verified:** PostgreSQL 18 (`SCRIPE_UAT`, `localhost:5432`)
- **Providers Not Executed Locally (`NOT_VERIFIED`):** SQL Server, Oracle

---

## 1. Employee `PUT` Partial Update & Concurrency Safety

### 1.1 Contract & Backend Implementation
- **Request & Command Tracking:** `UpdateStaffMemberRequest` tracks explicitly supplied JSON properties in `ProvidedFields` via property setters, alongside an optional `ClearFields` set.
- **Handler Semantics (`UpdateStaffMemberCommandHandler`):**
  - **Omitted fields** are preserved from the persisted `StaffMember` record (no accidental overwriting with `null` or defaults when a client sends a partial payload such as `{ "phone": "+201122334455" }`).
  - **Explicit clearing** remains supported where authorized (e.g., `"email": null` / `""` or `ClearFields: ["Email"]` clears `Email` without clearing omitted fields like `Phone`, `HireDate`, `HomeBranchId`, `PrimaryDepartmentId`, `JobDefinitionId`, `JobGradeId`, or `DirectManagerId`), preserving compatibility with existing `UpdateStaffMemberFieldRestrictionTests` and `DepartmentAssignmentGuardTests`.
- **Optimistic Concurrency (`RowVersion`):**
  - `StaffMemberResponse` computes a deterministic 8-byte `RowVersion` derived from `(entity.ModifiedAt ?? entity.CreatedAt).ToUniversalTime().Ticks`.
  - `UpdateStaffMemberCommandHandler` enforces `RowVersion` matching and returns **`409 Conflict`** (`ErrorCodes.ConcurrencyConflict`) when a caller submits a stale token.
- **Frontend Safety (`SCRIPE-Frontend`):**
  - `StaffMemberModel`, `StaffMember`, and `StaffMemberMapper` map `rowVersion` end-to-end and transmit it in `useEmployeeProfileViewModel` save mutations.

### 1.2 Live E2E & DB Persistence Proof (`Closure Gate 1`)
Verified against live `API` (`:5035`) and PostgreSQL `SCRIPE_UAT`:
1. Created employee with full demographics, work email, `+20` phone, branch, primary department, job definition, hire date, and compensation/personal record.
2. Sent partial `PUT /api/v1/staff-members/{id}` changing only `phone`: verified **all other fields** (`fullName`, `email`, `hireDate`, `homeBranchId`, `primaryDepartmentId`, `jobDefinitionId`, `status`) remained unchanged in response and PostgreSQL.
3. Re-submitted update using prior **stale `rowVersion`**: verified backend rejected with **`409 Conflict`**.
4. Sent explicit `PUT /api/v1/staff-members/{id}` with `"email": null`: verified `email` cleared while `phone` and all other fields remained intact.

---

## 2. Masked PII Protection (`NationalId`, Banking & Statutory Identifiers)

### 2.1 Backend Defense-in-Depth
- **`PersonalRecordMaskingHelper` & `UpsertStaffPersonalRecordCommand`:**
  - Helpers `IsMaskedPlaceholder`, `IsValidMaskedShape`, and `TryResolveSensitiveField` govern `NationalId`, `SocialInsuranceNumber`, `TaxId`, `BankAccountNumber`, and `Iban`.
  - **Masked Echo Preservation:** When a client echoes a server-masked string matching the stored suffix (e.g. `"**********1234"`, `"******789"`, `"EG12******************1234"`), the handler preserves the raw underlying database value without overwriting it with asterisks.
  - **Unauthorized Blank Preservation:** Submitting blank/`null` without `personal-records.view-sensitive` permission preserves stored raw sensitive values rather than erasing them.
  - **Forged Asterisk Fail-Closed:** Submitting mismatched/forged asterisk-masked strings (e.g., `"**********9999"`) fails validation with **`422`** (`InvalidMaskedValue`).

### 2.2 Frontend UI Form Protection
- `useEmployeeProfileViewModel` (`openEditPersonal()`) initializes sensitive inputs to empty string `""` while displaying the masked pattern (`**********1234`) strictly as the input `placeholder` alongside the localized `leaveBlankToKeep` hint (`staff-member.en.ts` / `staff-member.ar.ts`).
- `EmployeeProfileView.tsx` blocks literal `*` entry client-side so masked placeholders can never be inadvertently submitted as new raw PII.
- `#pers-nid` enforces `dir="ltr"` cleanly inside Arabic RTL mode.

### 2.3 Live E2E Proof (`Closure Gate 1`)
1. Saved Egyptian employee with 14-digit National ID `29205150101234`, SIN, Tax ID, Bank Account, and IBAN.
2. Edited an unrelated demographic field while echoing masked values (`"**********1234"`, `"******789"`, `"EG12******************1234"`): verified original raw PII values in PostgreSQL were untouched.
3. Submitted forged mismatched mask `"**********9999"`: verified API returned **`422`**.

---

## 3. Verification Results Summary
- **Backend Unit Tests (`Hrms.Application.Tests`):** `541 passed, 0 failed, 4 skipped` (includes `UpdateStaffMemberCommandHandlerTests` and `Phase02Sprint03PersonalRecordsTests`).
- **Live E2E `Closure Gate 1` (`e2e/hrms-3closure-gates.spec.ts`):** **PASS (`1.9s`)**.
- **`SCRIPE_UAT` Baseline Cleanliness:** Confirmed `0` leftover synthetic `CL-*` rows; exact match against [initial-db-snapshot.json](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/initial-db-snapshot.json).
