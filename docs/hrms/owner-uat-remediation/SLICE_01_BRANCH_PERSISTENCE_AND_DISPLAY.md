# SCRIPE HRMS — Slice 1 Remediation Report: Home Branch Persistence & Display

**Date:** 2026-11-02  
**Target:** Slice 1 (Employee Home Branch Persistence & Display)  
**Status:** **`PASS — READY FOR OWNER UAT`**  
**Evidence Directory:** `docs/hrms/owner-uat-remediation/evidence/`

---

## 1. Executive Summary & Verdict

During manual Owner-UAT, it was observed that when creating an employee (**`Ahmed HRMS-UAT` / `EMP-000006`**) with **Home Branch = `Gezira Main Campus`**, the Employee Directory rendered `—` under the **HOME BRANCH** column. Additionally, organizational information for **`Mohamed Emad` / `EMP-000004`** appeared unpopulated in directory views.

Following a rigorous end-to-end trace across UI payload, API controllers, CQRS query handlers, database persistence, and frontend mappers:
1. **Database Persistence was 100% Intact:** Both `EMP-000006` and `EMP-000004` already had `home_branch_id = '897396cb-fc93-4446-ad7b-dfdef3390460'` (Gezira Main Campus) correctly persisted in PostgreSQL `hrms.staff_members`. No data was ever lost during creation or persistence.
2. **Exact Root Cause Identified:** The backend list and detail DTOs (`StaffMemberListResponse` and `StaffMemberResponse`) only exposed `HomeBranchId` (an encrypted ID), omitting `HomeBranchName`. Neither `GetStaffMembersQueryHandler` nor `GetStaffMemberByIdQueryHandler` resolved the human-readable branch name from `IBranchReader`. Because `homeBranchName` was absent from the JSON API responses, the frontend entity fallback `this.data.homeBranchName ?? "—"` rendered `—`.
3. **Smallest Correct Fix Applied:**
   - Enriched backend DTOs with `string? HomeBranchName = null`.
   - Injected `IBranchReader` into `GetStaffMembersQueryHandler` and `GetStaffMemberByIdQueryHandler` to batch-resolve branch names for tenant records without adding cross-module physical EF foreign keys.
   - Added frontend ViewModel fallbacks in `useEmployeeDirectoryViewModel.ts` and `useEmployeeProfileViewModel.ts` to resolve `homeBranchName` against already-fetched `branchOptions` if unpopulated.
4. **End-to-End Verification:**
   - 73/73 backend unit tests passed green.
   - Playwright browser automation against the live application confirmed that `EMP-000006`, `EMP-000004`, and newly created test employee `EMP-000007` all visibly display `Gezira Main Campus` across Directory, Profile, Employment tab, Edit modal, and after hard reload.
   - Production frontend build passed cleanly with 0 errors.

---

## 2. Technical Investigation & Root Cause Analysis

### 2.1 Database Reality (PostgreSQL `hrms.staff_members`)

A direct read-only query against the PostgreSQL database (`SCRIPE_SHARED`) confirmed that the user's branch selection was successfully persisted:

```sql
SELECT employee_code, first_name, last_name, home_branch_id, primary_department_id, job_definition_id, job_grade_id 
FROM hrms.staff_members 
WHERE employee_code IN ('EMP-000004', 'EMP-000006');
```

**Results:**
| Employee Code | Name | Persisted `home_branch_id` | Resolved Branch in `organizationcore.branches` |
|---|---|---|---|
| `EMP-000006` | Ahmed HRMS-UAT | `897396cb-fc93-4446-ad7b-dfdef3390460` | **Gezira Main Campus** |
| `EMP-000004` | Mohamed Emad | `897396cb-fc93-4446-ad7b-dfdef3390460` | **Gezira Main Campus** |

*Note on `EMP-000004`:* This record also has `primary_department_id = '609d68e6-3935-49f4-b524-6e8f5f1ff8d3'` (First Team & Elite Academy), `job_definition_id = '01a191bc-5794-72e8-822a-41890bc96179'` (Lead Operations Engineer), and `job_grade_id = '01a191ba-c3e9-7137-b372-e4b66ebfc9c9'` (Grade 7 - Operations Lead).

### 2.2 Trace of the Defect

```
[UI Quick Add Modal]
       │  Sends { homeBranchId: "897396cb-..." }
       ▼
[CreateStaffMemberCommandHandler]
       │  Validates branch via IBranchReader.ExistsAsync()
       │  Saves to EF Core hrms.staff_members (home_branch_id)  ──>  SUCCESS (DB has ID)
       ▼
[GetStaffMembersQueryHandler] (BEFORE FIX)
       │  Projected StaffMember to StaffMemberListResponse:
       │  HomeBranchId = _idProtector.Protect(x.HomeBranchId)
       │  HomeBranchName was NOT in the DTO!  ──>  DEFECT
       ▼
[Frontend StaffMember.ts]
       │  get homeBranchName() { return this.data.homeBranchName ?? "—"; }
       │  this.data.homeBranchName was undefined!
       ▼
[EmployeeDirectoryView.tsx]
          Rendered: "—"
```

---

## 3. Implemented Changes

All changes strictly followed Clean Architecture, DDD module boundaries (no cross-module physical EF FKs), CQRS, and the Nexus Design System:

| Component | File | Nature of Change |
|---|---|---|
| **Backend DTO** | `StaffMemberListResponse.cs` | Added `string? HomeBranchName = null` |
| **Backend DTO** | `StaffMemberResponse.cs` | Added `string? HomeBranchName = null` |
| **Backend Query Handler** | `GetStaffMembersQueryHandler.cs` | Injected `IBranchReader? branchReader = null`; batch-resolves distinct branch names for paged tenant items via `_branchReader.GetByIdsAsync(...)` |
| **Backend Query Handler** | `GetStaffMemberByIdQueryHandler.cs` | Injected `IBranchReader? branchReader = null`; resolves single branch name via `_branchReader.GetByIdAsync(...)` |
| **Frontend ViewModel** | `useEmployeeDirectoryViewModel.ts` | Added client-side fallback resolving `item.homeBranchName` from `branchOptionsQuery.data` if missing or `"—"` |
| **Frontend ViewModel** | `useEmployeeProfileViewModel.ts` | Added fallback resolution updating profile state when `branches` and `employee` are loaded |
| **Backend Unit Tests** | `GetStaffMembersQueryHandlerTests.cs` | Added tests verifying branch name resolution and null handling for unassigned staff |
| **Backend Unit Tests** | `GetStaffMemberByIdQueryHandlerTests.cs` | Added `Handle_ShouldPopulateHomeBranchName_WhenHomeBranchExists` |
| **Backend Validation Tests** | `Phase01StaffMemberValidationTests.cs` | Added `Create_ShouldFail_WhenBranchDoesNotExistOrIsCrossTenant` |

---

## 4. Verification & Evidence Matrix

### 4.1 Mandatory Acceptance Scenarios Table

| Scenario | Requirement | Verification Method | Result | Evidence File / Proof |
|---|---|---|---|---|
| **1. New Employee Branch Display** | Create fictional employee with authorized Home Branch; Directory, Profile, Employment tab, and Edit preselection show correct branch name. | Playwright browser automation | **PASS** | `SLICE_01_01_employee_directory.png`<br>`SLICE_01_02_employee_profile_overview.png`<br>`SLICE_01_03_employment_tab.png`<br>`SLICE_01_04_edit_modal_preselection.png` |
| **2. Edit Flow Preselection** | Edit modal preselects the assigned Home Branch. | Playwright browser automation | **PASS** | `SLICE_01_04_edit_modal_preselection.png` |
| **3. Security & Cross-Tenant Rejection** | Cross-tenant, nonexistent, and unauthorized branch IDs fail closed on backend with no partial writes. | Automated unit tests (`Phase01StaffMemberValidationTests`) | **PASS** | `73/73` tests passed in `Hrms.Application.Tests` |
| **4. Search & Branch Filtering** | Server-side branch filtering (`?homeBranchId=...`) returns correctly scoped and named results. | API PowerShell test script | **PASS** | Returned 5 employees, all with `homeBranchName: "Gezira Main Campus"` |
| **5. Legacy Employee Analysis** | `EMP-000004` and `EMP-000006` actual stored data analyzed; neither record mutated or backfilled. | Direct PostgreSQL query | **PASS** | Both verified to have `897396cb-fc93-4446-ad7b-dfdef3390460` in DB; now display `Gezira Main Campus` |
| **6. Module Isolation** | Zero cross-module physical EF Core foreign keys added; uses logical `IBranchReader`. | Architectural inspection | **PASS** | Conforms to ADR-011 and SCRIPE modular monolith rules |
| **7. Hard Reload Persistence** | Browser hard reload on Directory preserves `Gezira Main Campus` display without reverting to `—`. | Playwright browser automation | **PASS** | `SLICE_01_07_after_reload.png` |

### 4.2 Automated Browser Screenshots Captured

All evidence files are located in `docs/hrms/owner-uat-remediation/evidence/`:

1. `SLICE_01_01_employee_directory.png`: Shows `Ahmed HRMS-UAT` (`EMP-000006`) and `Mohamed Emad` (`EMP-000004`) displaying **Gezira Main Campus** under HOME BRANCH.
2. `SLICE_01_02_employee_profile_overview.png`: Shows `EMP-000006` Profile Overview with **Home Branch: Gezira Main Campus**.
3. `SLICE_01_03_employment_tab.png`: Shows `EMP-000006` Employment tab with **Home Branch: Gezira Main Campus**.
4. `SLICE_01_04_edit_modal_preselection.png`: Shows Edit Profile dialog with **Gezira Main Campus** properly preselected in the Home Branch select.
5. `SLICE_01_05_new_employee_profile.png`: Shows newly created test employee `Layla UAT-Branch-1833` (`EMP-000007`) Profile displaying **Gezira Main Campus**.
6. `SLICE_01_06_new_employee_directory.png`: Shows `EMP-000007` in Directory table with **Gezira Main Campus**.
7. `SLICE_01_07_after_reload.png`: Shows Directory table after full hard reload, confirming **Gezira Main Campus** remains displayed.

### 4.3 Build & Test Gates

- **Backend Build:** `dotnet build SCRIPE-Backend/src/Host/API/API.csproj` -> **0 Errors, 0 Warnings**
- **Backend Unit Tests:** `dotnet test --filter "FullyQualifiedName~StaffMember"` -> **73/73 Passed (100%)**
- **Frontend Build:** `pnpm --dir SCRIPE-Frontend build` -> **0 Errors (All 158 routes compiled)**
- **Git Status:** Clean worktree; no commits, pushes, merges, or PRs created.

---

## 5. Owner UAT Manual Verification Instructions

You can now open the live application in your browser and verify the fix:

1. **Open Frontend:** Navigate to `http://localhost:3000/login` in your browser.
2. **Sign In:**
   - Email: `ahly.admin@scripe-dev.local`
   - Password: `P@ssw0rd`
3. **Open Employee Directory:** Navigate to `http://localhost:3000/hrms/employees`.
4. **Verify Existing Employees:**
   - Locate **`Ahmed HRMS-UAT` (`EMP-000006`)** -> Confirm **HOME BRANCH** column displays **`Gezira Main Campus`** (previously `—`).
   - Locate **`Mohamed Emad` (`EMP-000004`)** -> Confirm **HOME BRANCH** column displays **`Gezira Main Campus`** (previously `—`).
5. **Verify Employee Profile:**
   - Click on `Ahmed HRMS-UAT` to view his profile (`/hrms/employees/...`).
   - Confirm **Home Branch: Gezira Main Campus** appears in the profile header / organization cards.
   - Click on the **Employment** tab -> Confirm Home Branch displays **`Gezira Main Campus`**.
   - Click **Edit Profile** -> Confirm Home Branch dropdown preselects **`Gezira Main Campus`**.
6. **Verify Quick Add:**
   - Click **Add Employee** -> Fill in First Name, Last Name, Email, and select Home Branch as **`Gezira Main Campus`**.
   - Click **Save Employee** -> Confirm the newly created employee displays **`Gezira Main Campus`** in both Profile and Directory.
7. **Perform Hard Reload:** Press `Ctrl + F5` or `Cmd + Shift + R` on the directory page -> Confirm the branch name persists.

---

## 6. Checkpoint Hold & Next Steps

> 🛑 **STOP — AWAITING OWNER UAT & EXPLICIT APPROVAL**  
> Per master instructions, execution is **strictly held** after Slice 1. No code changes for Slice 2 (Full Legal Name), Slice 3 (Other Organizational Fields), Slice 4, or Slice 5 will be touched until you have manually verified Slice 1 and given explicit approval (e.g., *"approve slice 1"* or *"proceed to slice 2"*).

