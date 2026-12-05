# SCRIPE HRMS — Controlled Employee Data Reset & Manual Workforce Onboarding Handoff Report

> **Document ID:** `HRMS-ONBOARDING-HANDOFF-01`  
> **Status:** Execution Complete — Environment Verified & Ready for Manual Registration  
> **Target Database:** `SCRIPE_UAT` (Isolated PostgreSQL database)  
> **Target Tenant:** `Al-Ahly Sports Academy / أكاديمية الأهلي الرياضية` (`944caec0-f3fd-454c-878a-da833a3c7c6c`)  
> **Preserved Database:** `SCRIPE_SHARED` (Untouched original containing all historical development data)  
> **Readiness State:** `READY FOR OWNER MANUAL WORKFORCE ONBOARDING`

---

## 1. Executive Summary & Verification State

Following the owner's authorization of **Option B**, an isolated database named **`SCRIPE_UAT`** was created from `SCRIPE_SHARED`, configured as the active database for the local development backend and frontend, and verified. 

A targeted, constraint-respecting data cleanup was executed exclusively on the target UAT tenant (`Al-Ahly Sports Academy`). All 19 test employee records and their dependent transactional rows were cleanly removed within an explicit transaction. All organizational master data (Branches, Departments, Job Definitions, Job Grades, Shift Templates, Work Schedules, Leave Types, Payroll Periods) and Identity administrative accounts, roles, and permissions were 100% preserved. Employees of other tenants (`Desert Falcons Tennis & Padel Club`) remain completely untouched.

Playwright verification confirmed that the target tenant's Employee Directory (`/hrms/employees`) is currently empty, displays the proper empty state, and the Quick Add modal is fully populated with organizational options and ready for manual workforce registration.

---

## 2. Environment & Database Isolation

| Component | Target / Value | Verification Status |
|---|---|---|
| **Active Target Database** | `SCRIPE_UAT` on `localhost:5432` | **VERIFIED ACTIVE** (28 active backend connections, Hangfire verified on `DB: SCRIPE_UAT`) |
| **Preserved Original Database** | `SCRIPE_SHARED` on `localhost:5432` | **VERIFIED PRESERVED** (0 active connections, all 21 original staff records intact) |
| **Backend API Host** | `http://localhost:5035` (`net10.0`, PID 22728) | **RUNNING & HEALTHY** (Connected to `SCRIPE_UAT`) |
| **Frontend Dev Server** | `http://localhost:3000` (Next.js 16.4.2 Turbopack) | **RUNNING & HEALTHY** (Connected to `http://localhost:5035`) |

---

## 3. Pre-Cleanup Assets & Recovery Procedures

Before any data deletion was committed, full physical and logical backups were captured:

### 3.1 Backup File Locations
1. **Full Database SQL Dump (17.5 MB):**  
   `docs/hrms/backups/SCRIPE_SHARED_pre_cleanup_backup_20261115.sql`  
   *Contains the full, unrestrained snapshot of the database prior to database cloning.*
2. **Pre-Cleanup SCRIPE_UAT SQL Dump (17.5 MB):**  
   `docs/hrms/backups/SCRIPE_UAT_pre_cleanup_backup_20261115.sql`  
   *Contains the full snapshot of SCRIPE_UAT prior to targeted tenant deletion.*
3. **Structured JSON Data Inventory (95 KB):**  
   `docs/hrms/backups/employee_pre_cleanup_inventory.json`  
   *Machine-readable export of all 21 employees and their associated records across all 18 tables.*

### 3.2 Recovery Instructions
If at any point the owner wishes to restore `SCRIPE_UAT` to its initial pre-cleanup state:
```bash
# Set password environment variable
$env:PGPASSWORD = "your_password"

# Restore SCRIPE_UAT from backup
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -d SCRIPE_UAT -f "docs/hrms/backups/SCRIPE_UAT_pre_cleanup_backup_20261115.sql"
```

---

## 4. Before & After Record Inventory

### 4.1 Master Employee Records (`hrms.staff_members`)

| Tenant Scope | Before Cleanup | After Cleanup | Change | Status |
|---|---|---|---|---|
| **Al-Ahly Sports Academy (Target UAT)** | **19** | **0** | **-19** | **CLEANED FOR ONBOARDING** |
| **Desert Falcons Tennis & Padel Club** | **2** | **2** | **0** | **PRESERVED UNTOUCHED** |
| **Total in `SCRIPE_UAT`** | **21** | **2** | **-19** | **VERIFIED** |
| **Total in `SCRIPE_SHARED`** | **21** | **21** | **0** | **100% PRESERVED** |

### 4.2 Dependent Entities Cleanup Breakdown (Target Tenant Only)

| Table Name | Schema | Deleted Rows | Preserved Rows (Other Tenants) | Deletion Rule Applied |
|---|---|---|---|---|
| `payroll_line_items` | `hrms` | **6** | 0 | Scoped to target employee results (`CASCADE`) |
| `payroll_employee_results` | `hrms` | **1** | 0 | Scoped to target employees (`RESTRICT`) |
| `payroll_runs` | `hrms` | **1** (Draft) | 0 | Unfinalized test draft run pruned |
| `attendance_records` | `hrms` | **2** | 0 | Scoped to target employees (`RESTRICT`) |
| `compensation_components` | `hrms` | **2** | 0 | Scoped to target employees (`RESTRICT`) |
| `compensation_records` | `hrms` | **2** | 0 | Scoped to target employees (`RESTRICT`) |
| `staff_schedule_assignments` | `hrms` | **2** | 0 | Scoped to target employees (`RESTRICT`) |
| `employment_contracts` | `hrms` | **2** | 0 | Scoped to target employees (Logical FK) |
| `employment_lifecycle_changes`| `hrms` | **18** | 0 | Scoped to target employees (Logical FK) |
| `staff_personal_records` | `hrms` | **2** | 0 | Scoped to target employees (Logical FK) |
| `staff_documents` | `hrms` | **2** | 0 | Scoped to target employees (Logical FK) |
| `leave_balances` | `hrms` | **2** | 0 | Scoped to target employees (Logical FK) |
| `leave_requests` | `hrms` | **2** | 0 | Scoped to target employees (Logical FK) |
| `employment_records` | `hrms` | **1** | **2** (Desert Falcons) | Scoped to target employees |
| `staff_assignments` | `hrms` | **1** | **2** (Desert Falcons) | Scoped to target employees |
| `qualifications` | `hrms` | **1** | **2** (Desert Falcons) | Scoped to target employees |
| `certifications` | `hrms` | **2** | **3** (Desert Falcons) | Scoped to target employees |
| `staff_competencies` | `hrms` | **2** | **4** (Desert Falcons) | Scoped to target employees |
| `staff_availabilities` | `hrms` | **3** | **4** (Desert Falcons) | Scoped to target employees |

---

## 5. Preserved Master Data & Identity Verification

The following organizational master data, system configurations, and administrative identities remain 100% intact and available:

| Master Entity | Table | Preserved Count | Verification Detail |
|---|---|---|---|
| **Branches** | `organizationcore.branches` | **5** | Gezira Main Campus, Zayed Campus, etc. |
| **Departments** | `organizationcore.departments` | **5** | First Team & Elite Academy, Sports Medicine, etc. |
| **Sites** | `organizationcore.sites` | **6** | All campus physical facilities |
| **Job Positions** | `hrms.job_definitions` | **1** | Lead Operations Engineer (`UAT-ENG-01`) |
| **Job Grades** | `hrms.job_grades` | **2** | Grade 7 (`UAT-GRD-07`), Grade 9 (`UAT-GRD-09`) |
| **Shift Templates** | `hrms.shift_templates` | **1** | Standard Morning Shift |
| **Work Schedules** | `hrms.work_schedules` | **1** | Standard 40h Weekly Schedule |
| **Leave Types** | `hrms.leave_types` | **1** | Annual Leave |
| **Payroll Periods** | `hrms.payroll_periods` | **1** | October 2026 Regular Period |
| **Tenants** | `identity.tenants` | **5** | Al-Ahly Sports Academy, Desert Falcons, etc. |
| **Administrators** | `identity.admins` | **313** | All administrative accounts, passwords, and tokens |
| **Roles & Permissions**| `identity.roles` / `permissions` | **309 / 461** | Full PBAC matrix and operational scopes |

---

## 6. Manual Onboarding Verification Results

A non-destructive automated browser verification (`SCRIPE-Frontend/uat-runner/verify_empty_and_onboarding_ready.js`) was executed against `http://localhost:3000`:

1. **Authentication:** Successfully logged in as HR Admin (`ahly.admin@scripe-dev.local`).
2. **Directory Empty State:** Navigated to `/hrms/employees`. Table rendered **0 employee rows** and displayed the empty state message:
   > *"No employees found. Get started by adding your first employee to the workspace."*
   Visual proof: `docs/hrms/evidence/empty_directory_verified.png`.
3. **Quick Add Modal:** Clicked "Add Employee" / "إضافة موظف". Modal opened cleanly with 2-column layout and sticky footer.
   Visual proof: `docs/hrms/evidence/quick_add_modal_ready.png`.
4. **Validation Enforcement:** Submitted empty form; required-field markers and validation messages appeared for Full Name, Home Branch, and Hire Date.
5. **Dropdown Options Verified:**
   - **Home Branch:** Loaded `Gezira Main Campus` (and active tenant branches).
   - **Primary Department:** Loaded `First Team & Elite Academy`.
   - **Job Position:** Loaded `Lead Operations Engineer (UAT-ENG-01)`.
   - **Job Grade:** Loaded `Grade 7 - Operations Lead` and `Grade 9 - Lead Architect`.
   - **Direct Manager:** Correctly empty (since no employees currently exist in the tenant).
6. **No Test Artifacts Injected:** Closed the modal with the "Cancel" button. Confirmed that directory row count remained strictly at **0**.
7. **Automatic Employee Number Sequencing:** Confirmed that `StaffMemberRepository.GetNextEmployeeCodeAsync()` will automatically generate **`EMP-000001`** for the first real employee registered by the owner.

---

## 7. Step-by-Step Owner Instructions for Manual Workforce Onboarding

You are now ready to begin registering your actual workforce:

1. **Access SCRIPE Application:**
   - Open your browser at `http://localhost:3000/login`.
   - Log in using your HR Admin credentials:
     * **Email:** `ahly.admin@scripe-dev.local`
     * **Password:** `P@ssw0rd`
2. **Navigate to Employee Directory:**
   - Click **Staff Management > Employees** (`/hrms/employees`).
   - Notice the clean slate with **0 employees**.
3. **Register Your First Employee:**
   - Click the **Add Employee** (أو **إضافة موظف**) button.
   - Enter your first employee's details:
     * **Full Name (الاسم بالكامل):** e.g., your actual staff member's name.
     * **Work Email (البريد المهني):** (optional or actual email).
     * **Home Branch (الفرع الأساسي):** Select from dropdown (e.g., Gezira Main Campus).
     * **Department (القسم):** Select from dropdown.
     * **Position & Grade:** Select job role and grade.
     * **Hire Date (تاريخ التعيين):** Select hire date.
   - Click **Save / حفظ**.
4. **Confirm Automatic Numbering & Profile Navigation:**
   - Your first employee will automatically receive Employee Code **`EMP-000001`**.
   - The Employee Profile opens immediately with all 8 tabs (`Overview`, `Employment`, `History`, `Contracts`, `Personal Details`, `Documents`, `Leaves`, `Compensation`) ready to populate.
