# SCRIPE HRMS Employee Management — Data Flow & Root Cause Analysis

**Audit Date:** 2026-11-14  
**Target Focus:** `EMP-000015` (سيف مصطفى) & `EMP-000003` (Laila Hassan)  
**Status:** ROOT CAUSES CONFIRMED & PROVEN  

---

## 1. Executive Summary & Defect Statement

During Owner Manual UAT, two critical data discrepancies were uncovered:

1. **Defect 1 (`EMP-000015`):** During Quick Add, the owner entered Full Name `سيف مصطفى`, Home Branch `Gezira Main Campus`, Primary Department `First Team & Elite Academy`, Job Position `Lead Operations Engineer`, Job Grade `Grade 7 — Operations Lead`, and Direct Manager `Mohamed Emad`. In the Employee Profile Overview and Employment tabs, Home Branch rendered, but Primary Department, Job Position, Job Grade, and Direct Manager were EMPTY (`"—"` / `No Position Assigned`). When opening **Edit Employee Profile**, however, all these fields were correctly preselected.
2. **Defect 2 (`EMP-000003`):** When filtering by `First Team & Elite Academy`, `EMP-000003` (Laila Hassan) was successfully returned in the directory results, but the Department column rendered `—`. In the Profile, Primary Department also rendered EMPTY.

---

## 2. Complete Data Flow Trace

```
[Quick Add / Edit Form (Client)]
   │ (IDs sent in payload: homeBranchId, primaryDepartmentId, jobDefinitionId, jobGradeId, directManagerId)
   ▼
[CreateStaffMemberCommandHandler / UpdateStaffMemberCommandHandler (API)]
   │ (IDs validated via IBranchReader, IDepartmentReader, IJobDefinitionRepository, IJobGradeRepository, IStaffMemberRepository)
   ▼
[PostgreSQL Database: hrms.staff_members]
   │ (Values PERSISTED:
   │    home_branch_id = 897396cb-fc93-4446-ad7b-dfdef3390460
   │    primary_department_id = 609d68e6-3935-49f4-b524-6e8f5f1ff8d3
   │    job_definition_id = 01a191bc-5794-72e8-822a-41890bc96179
   │    job_grade_id = 01a191ba-c3e9-7137-b372-e4b66ebfc9c9
   │    direct_manager_id = 01a19bba-b74b-73d7-8e52-4ec81e296cf3)
   ▼
[Query Handlers: GetStaffMemberByIdQueryHandler & GetStaffMembersQueryHandler]
   │
   ├─► Home Branch: _branchReader.GetByIdAsync(...) called!
   │      ==> HomeBranchName populated in StaffMemberResponse!
   │
   ├─► Primary Department: _departmentReader was NEVER INJECTED OR CALLED!
   │      ==> StaffMemberResponse and StaffMemberListResponse had NO PrimaryDepartmentName!
   │
   ├─► Job Position Title: _jobDefinitionRepository was NEVER CALLED!
   │      ==> job_title was NULL in DB; DTO returned NULL!
   │
   ├─► Job Grade Label: _jobGradeRepository was NEVER CALLED!
   │      ==> StaffMemberResponse and StaffMemberListResponse had NO JobGradeLabel!
   │
   └─► Direct Manager: _repository was NEVER CALLED for manager name!
          ==> StaffMemberResponse and StaffMemberListResponse had NO DirectManagerName!
   ▼
[Frontend Models & Mappers]
   │ StaffMemberModel & StaffMemberJson had properties:
   │   primaryDepartmentName?: string
   │   jobGradeLabel?: string
   │   directManagerName?: string
   │   jobTitle?: string
   │ Because API omitted them, mapper set them to undefined/null.
   ▼
[Frontend Presentation Views]
   │
   ├─► Profile Overview: renders employee.primaryDepartmentName ==> displays "—" (EMPTY)!
   ├─► Profile Header: renders employee.jobTitle || "No Position Assigned" ==> displays "No Position Assigned"!
   ├─► Employment Tab: renders employee.jobGradeLabel ==> displays "—" (EMPTY)!
   ├─► Employment Tab: renders employee.directManagerName ==> displays "—" (EMPTY)!
   ├─► Directory Row: renders emp.primaryDepartmentName ==> displays "—" (EMPTY)!
   │
   └─► BUT in Edit Profile Dialog:
          Dialog binds to:
             <Select value={formData.primaryDepartmentId}>
             <Select value={formData.jobDefinitionId}>
             <Select value={formData.jobGradeId}>
             <Select value={formData.directManagerId}>
          Because the IDs WERE returned by the API, the Select components matched
          the IDs against loaded options and correctly displayed the preselected labels!
```

---

## 3. Confirmed Root Causes

### Root Cause 1: DTO Projection Gap in Backend
- `StaffMemberResponse.cs` only included `HomeBranchName`. It omitted `PrimaryDepartmentName`, `AdditionalDepartmentNames`, `JobGradeLabel`, and `DirectManagerName`.
- `StaffMemberListResponse.cs` (Directory) only included `HomeBranchName`. It omitted `PrimaryDepartmentName`, `JobGradeLabel`, and `DirectManagerName`.

### Root Cause 2: Missing Query Handler Resolvers
- `GetStaffMemberByIdQueryHandler.cs` only called `_branchReader`. It did not inject or query `IDepartmentReader`, `IJobDefinitionRepository`, `IJobGradeRepository`, or `IStaffMemberRepository` (for manager name).
- `GetStaffMembersQueryHandler.cs` (Directory) only batch-resolved `_branchReader`. It did not batch-resolve department names, job titles, or grades.

### Root Cause 3: Quick Add Payload Missing JobTitle
- `QuickAddEmployeeModal.tsx` sent `jobDefinitionId` in the creation payload, but omitted `jobTitle`.
- `CreateStaffMemberCommandHandler.cs` did not derive `JobTitle` from `jobDef.Title` when `request.JobTitle` was null.

### Root Cause 4: Document Classification Mismatch
- In `hrms.staff_documents`, `StaffDocumentType.NationalId` has enum integer value `0`, while `Passport` has value `1`.
- Seeded record `Egyptian National ID (Verified)` was inserted with `document_type = 1` (`Passport`).

---

## 4. Remediation Architecture

1. **DTOs:** Add `PrimaryDepartmentName`, `AdditionalDepartmentNames`, `JobGradeLabel`, `DirectManagerName` to `StaffMemberResponse` and `StaffMemberListResponse`.
2. **Backend Query Handlers:** Inject `IDepartmentReader`, `IJobDefinitionRepository`, and `IJobGradeRepository`. Batch-resolve and populate display names.
3. **Command Handlers:** If `string.IsNullOrWhiteSpace(request.JobTitle)` and `jobDef != null`, set `entity.JobTitle = jobDef.Title`.
4. **Frontend ViewModels:** In addition to backend DTO names, add client-side lookup fallback resolution to guarantee zero-latency UI display.
5. **Database:** Update misclassified document types where title contains "National ID".
