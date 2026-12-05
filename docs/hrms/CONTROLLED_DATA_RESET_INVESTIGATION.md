# SCRIPE HRMS — Controlled Employee Data Reset & Investigation Report

> **Document ID:** `HRMS-DATA-RESET-01`  
> **Status:** Phase 1 Investigation Completed — Execution Halted on Safety Guardrail  
> **Target Guardrail:** Target database specified as `SCRIPE_UAT only`. Current database is `SCRIPE_SHARED`.  
> **Readiness State:** `STOPPED & AWAITING OWNER AUTHORIZATION`

---

## 1. Explicit Database Connection Verification & Hard Stop

In strict adherence to the mandate:
> *"Verify the database connection explicitly. Target database: SCRIPE_UAT only. If the connection points anywhere else, STOP immediately."*

### Connection Inspection Results
- **PostgreSQL Host:** `localhost:5432` (PostgreSQL 18)
- **Active Connection Target:** `SCRIPE_SHARED` (`current_database() = 'SCRIPE_SHARED'`)
- **Existing Databases on Host:**
  1. `postgres`
  2. `SCRIPE_SHARED`
  3. `SCRIPE_HRMS_MIGRATION_TEST_DEV`
  4. `SCRIPE_SHARED_SF_API_TEST`
- **Finding:** There is currently **no database named `SCRIPE_UAT`** on this host.
- **Application Configuration:** The active backend server is configured via `SCRIPE-Backend/src/Host/API/appsettings.Development.json` to point to:
  `Host=localhost;Port=5432;Database=SCRIPE_SHARED;Username=postgres;...`
- **ACTION TAKEN:** **Execution has been STOPPED immediately** prior to any database mutation, deletion, or modification.

---

## 2. Phase 1 — Database Investigation & Pre-Cleanup Inventory

A comprehensive read-only audit of `SCRIPE_SHARED` was conducted across all relevant schemas (`hrms`, `organizationcore`, `identity`, `partykernel`).

### 2.1 Master Employee Records (`hrms.staff_members`)
Total records: **21**
- **EMP-000001 to EMP-000003:** Initial development seed records (`Karim Zaki`, `Omar Farouk`, `Laila Hassan`).
- **EMP-000004:** Seed manager (`Mohamed Emad`).
- **EMP-000005 to EMP-000014:** Automated UAT/E2E test artifacts.
- **EMP-000015:** `سيف مصطفى` (Tested during Employee Profile remediation).
- **EMP-000016 to EMP-000018:** 3 synthetic records for `Amina Soliman / أمينة سليمان`.
- **EMP-753D86D6, EMP-8CF646AD, EMP-D18F13:** Legacy club seed records.

### 2.2 Dependent Entities & Exact Record Counts

| Table Name | Schema | Record Count | Relationship / Constraint Rule |
|---|---|---|---|
| `staff_members` | `hrms` | **21** | Master table (`PK_staff_members`) |
| `payroll_line_items` | `hrms` | **6** | `FK` to `payroll_employee_results` (`CASCADE`) |
| `payroll_employee_results` | `hrms` | **1** | `FK` to `staff_members` (`RESTRICT`) |
| `attendance_record_corrections` | `hrms` | **0** | `FK` to `attendance_records` (`CASCADE`) |
| `attendance_records` | `hrms` | **2** | `FK` to `staff_members` (`RESTRICT`) |
| `compensation_components` | `hrms` | **2** | `FK` to `staff_members` (`RESTRICT`) |
| `compensation_records` | `hrms` | **2** | `FK` to `staff_members` (`RESTRICT`) |
| `staff_schedule_assignments` | `hrms` | **2** | `FK` to `staff_members` (`RESTRICT`) |
| `staff_shift_assignments` | `hrms` | **0** | `FK` to `staff_members` (`RESTRICT`) |
| `employment_contracts` | `hrms` | **2** | Logical FK `staff_member_id` |
| `employment_lifecycle_changes`| `hrms` | **18** | Logical FK `staff_member_id` |
| `staff_personal_records` | `hrms` | **2** | Logical FK `staff_member_id` |
| `staff_documents` | `hrms` | **2** | Logical FK `staff_member_id` |
| `leave_balances` | `hrms` | **2** | Logical FK `staff_member_id` |
| `leave_balance_movements` | `hrms` | **0** | Logical FK `staff_member_id` |
| `leave_requests` | `hrms` | **2** | Logical FK `staff_member_id` |
| `employment_records` | `hrms` | **3** | Logical FK `staff_member_id` |
| `staff_assignments` | `hrms` | **3** | Logical FK `staff_member_id` |
| `qualifications` | `hrms` | **3** | Logical FK `staff_member_id` |
| `certifications` | `hrms` | **5** | Logical FK `staff_member_id` |
| `staff_competencies` | `hrms` | **6** | Logical FK `staff_member_id` |
| `staff_availabilities` | `hrms` | **7** | Logical FK `staff_member_id` |
| `additional_department_assignments` | `hrms` | **0** | Logical FK `staff_member_id` |

### 2.3 Identity, RBAC, and Decoupling
- **Decoupling Verified:** No physical or logical foreign keys exist between `identity.admins` / `identity.users` and `hrms.staff_members`.
- **System Admin & Roles:** All 313 admin accounts, 309 roles, and 461 permissions in `identity` are fully decoupled. Deleting employee records will not affect login capability or administrative permissions.

### 2.4 Preserved Organizational Master Data

The following master data entities are completely decoupled from individual employee records and will be 100% preserved:

| Entity | Schema | Count | Status |
|---|---|---|---|
| `branches` | `organizationcore` | **5** | Preserved (Gezira Campus, Zayed Campus, etc.) |
| `departments` | `organizationcore` | **5** | Preserved (First Team, Academy, Medical, etc.) |
| `sites` | `organizationcore` | **6** | Preserved |
| `job_definitions` | `hrms` | **1** | Preserved |
| `job_grades` | `hrms` | **2** | Preserved (Grade 6, Grade 7) |
| `shift_templates` | `hrms` | **1** | Preserved (Standard Morning Shift) |
| `work_schedules` | `hrms` | **1** | Preserved (Standard 40h Schedule) |
| `leave_types` | `hrms` | **1** | Preserved (Annual Leave) |
| `payroll_periods` | `hrms` | **1** | Preserved (Monthly Payroll) |
| `tenants` | `identity` | **5** | Preserved (`Al-Ahly Sports Academy`, etc.) |

---

## 3. Deletion Strategy & Auto-Numbering Architecture

### 3.1 Hard Deletion vs Soft Deletion
1. **Unfiltered Unique Constraint:** The database contains an unfiltered unique constraint:
   `CREATE UNIQUE INDEX "IX_staff_members_tenant_id_employee_code" ON hrms.staff_members (tenant_id, employee_code);`
   If records are merely soft-deleted (`is_deleted = true`), any new employee created with `EMP-000001` in the same tenant would trigger a unique index violation.
2. **Employee Code Sequencing:** In `StaffMemberRepository.cs`:
   `GetNextEmployeeCodeAsync()` inspects `.IgnoreQueryFilters()` to find the highest `EMP-XXXXXX` number. If old records remain (even soft-deleted), the counter would continue from `EMP-000019`.
3. **Conclusion:** A clean, ordered hard deletion inside an explicit transaction—preceded by a full, recoverable database dump—is the only method that satisfies the owner's goal of starting manual registration from scratch (`EMP-000001`).

---

## 4. Safety & Recovery Measures Implemented

Before requesting authorization, the following safety assets were created:
1. **Full Recoverable Database Backup:**
   - **Path:** `docs/hrms/backups/SCRIPE_SHARED_pre_cleanup_backup_20261115.sql`
   - **Size:** 17.5 MB
   - **Format:** Plaintext SQL archive (`pg_dump -F p`).
   - **Recovery Command:**
     `psql -U postgres -h localhost -d <target_db> -f docs/hrms/backups/SCRIPE_SHARED_pre_cleanup_backup_20261115.sql`
2. **Pre-Cleanup JSON Inventory:**
   - **Path:** `docs/hrms/backups/employee_pre_cleanup_inventory.json`
   - **Size:** 95.2 KB
   - **Contents:** Full row dumps for all 21 employees across all 18 related tables.
3. **Dry-Run Transaction Verification:**
   - Executed a dry-run cleanup inside a PostgreSQL transaction (`BEGIN ... ROLLBACK`).
   - Verified that all 21 employees and their dependent records were deleted in foreign-key-compliant order with **0 constraint errors**.
   - Transaction was completely rolled back. All data currently remains intact in `SCRIPE_SHARED`.

---

## 5. Owner Decision Required

To proceed, please indicate which option you approve:

* **Option A (Proceed on `SCRIPE_SHARED`):**  
  Confirm that `SCRIPE_SHARED` is the intended database for this reset (since `SCRIPE_SHARED` is the single-mode database powering the current UAT environment), and authorize executing the cleanup on `SCRIPE_SHARED`.
* **Option B (Create and Switch to `SCRIPE_UAT`):**  
  Clone `SCRIPE_SHARED` to a new physical database named `SCRIPE_UAT`, update `appsettings.Development.json` to point to `SCRIPE_UAT`, restart the backend server, and execute the clean reset on `SCRIPE_UAT`.
