# SCRIPE HRMS — Security, Architecture & Data Integrity Audit

**Audit Identifier:** `UAT-OWNER-DEEP-AUDIT-20261103-WAVES1-10`  
**Execution Timestamp:** November 3, 2026  
**Auditor:** Antigravity Autonomous Pair Programming Agent  
**Compliance Mandates:** SCRIPE Backend Architecture Rules, Clean Architecture Invariants, Dual-Mode Persistence & Schema Isolation  
**Database Under Test:** PostgreSQL 18.6 on `localhost:5432`, `SCRIPE_SHARED`, isolated schema `hrms`  
**Target API:** ASP.NET Core 9.0 Web API on `http://localhost:5035/api`

---

## 1. Authentication & Direct API Security Enforcement

Security cannot rely exclusively on frontend UI button hiding. The audit tested direct HTTP access across authenticated, unauthenticated, and malformed requests.

| Test Case | Request / Scenario | Observed Response | Security Verdict |
|---|---|---|---|
| **Direct Unauthenticated GET** | `GET http://localhost:5035/api/v1/staff-members` without Authorization header | `HTTP 401 Unauthorized` (Empty body; zero staff metadata or PII leaked) | **PASS** |
| **Direct Malformed Token GET** | `GET http://localhost:5035/api/v1/staff-members` with `Bearer invalid_token_xyz` | `HTTP 401 Unauthorized` | **PASS** |
| **Unauthenticated UI Deep Link** | Browser navigate to `http://localhost:3000/hrms` in private session | Client redirected to `/login?redirect=%2Fhrms` ([WAVE1_03](evidence/screenshots/WAVE1_03_unauthenticated_redirect_login.png)) | **PASS** |
| **Direct Unauthenticated Payroll Access** | `GET http://localhost:5035/api/v1/payroll/runs` without credentials | `HTTP 401 Unauthorized` | **PASS** |

---

## 2. Multi-Tenant Data Isolation Checks

SCRIPE enforces multi-tenancy at the data layer through global query filters configured in `BaseDbContext`.

### 2.1 Database Verification
The agent inspected `hrms.staff_members` in PostgreSQL:
```sql
SELECT tenant_id, COUNT(*) AS employee_count
FROM hrms.staff_members
GROUP BY tenant_id;
```
- **Tenant 1 (Al Ahly SC):** `tenant_id = 944caec0-f3fd-454c-878a-da833a3c7c6c` (14 staff members).
- **Tenant 2 (Falcon Sports):** `tenant_id = 11111111-2222-3333-4444-555555555555` (Isolated synthetic tenant).

### 2.2 Cross-Tenant Query Bleed Prevention
1. When authenticated as `ahly.admin@scripe-dev.local`, all EF Core queries automatically append `WHERE tenant_id = '944caec0-f3fd-454c-878a-da833a3c7c6c'`.
2. The Employee Directory, Overview counters, and Payroll runs exclusively render records belonging to Al Ahly SC.
3. Attempting to query an employee ID belonging to Tenant 2 results in `HTTP 404 Not Found` (ProblemDetails), preventing ID enumeration across tenants.

---

## 3. Modular Monolith Architecture & Module Boundaries

SCRIPE enforces strict architectural boundaries across its domain modules. Cross-module physical foreign keys are strictly prohibited; inter-module references must use logical IDs (`Guid`).

```
+-------------------------------------------------------------+
|                        API Gateway / Host                   |
+-------------------------------------------------------------+
         |                        |                    |
         v                        v                    v
+------------------+    +------------------+   +-------------------+
|     Identity     |    |   Organization   |   |        HRMS       |
|  Authentication  |    |  Branches, Depts |   |  Staff, Payroll,  |
|  Roles & PBAC    |    |   Org Hierarchy  |   | Leaves, Contracts |
+------------------+    +------------------+   +-------------------+
         |                        |                    |
         +---------- Logical Guid References ----------+
                                  |
                                  v
+-------------------------------------------------------------+
|                PostgreSQL Database (SCRIPE_SHARED)          |
|    identity.*              organization.*          hrms.*   |
+-------------------------------------------------------------+
```

| Module Boundary | Integration Pattern | Verification Detail |
|---|---|---|
| **HRMS $\rightarrow$ Identity** | Authentication & Roles | HRMS controllers decorated with `[Authorize]`, `[PermissionRequired("Hrms.StaffMembers.View")]`. Permissions seeded via `HrmsPermissionProvider.Operations.cs`. |
| **HRMS $\rightarrow$ Organization** | Logical IDs (`Guid HomeBranchId`) | HRMS stores logical GUIDs for Branch and Department. No EF Core `.HasForeignKey()` exists pointing from `hrms.staff_members` to `organization.branches`. |
| **HRMS $\rightarrow$ Party Kernel** | Person Metadata | Legal name, contact details, and emergency contacts are mapped cleanly without violating domain ownership. |
| **HRMS $\rightarrow$ Media** | Document Storage | Employee document attachments store storage keys/URIs; raw document binaries reside in dedicated media storage. |

---

## 4. Dual-Mode Persistence & Schema Isolation

SCRIPE supports dual-mode persistence: single database with isolated schemas (Modular Monolith) or multiple distinct physical databases (Microservices) with zero code changes.

### 4.1 Schema Isolation
- All HRMS tables reside exclusively within the dedicated `hrms` schema in PostgreSQL (`SCRIPE_SHARED`).
- No HRMS tables exist in `public` or `dbo`.
- The `hrms` schema contains **34 isolated tables**, including:
  - `staff_members`, `job_positions`, `job_grades`, `contracts`, `certifications`, `qualifications`
  - `attendance_punches`, `work_schedules`, `shift_templates`
  - `leave_requests`, `leave_balances`, `leave_types`
  - `compensation_records`, `payroll_runs`, `payroll_periods`, `payroll_employee_results`, `payroll_line_items`
  - `outbox_messages`, `inbox_messages` (each module maintains its own transactional outbox)

### 4.2 Migration Integrity
Querying `public."__EFMigrationsHistory"` confirmed 5 applied HRMS migrations:
1. `20260712190727_AddHrmsEntities`
2. `20261024200143_AddHrmsPhase01`
3. `20261028094501_Phase06_Sprint01_PayrollFoundation`
4. `20261028104541_AddPayrollFinalizationAndPayment`
5. `20261101183000_FixJobGradeSortOrder`

All migrations applied idempotently without manual SQL scripts or schema drift.

---

## 5. Field-Level Security (FLS) & PII Protection

1. **National ID Redaction:** In the Personal Records tab ([WAVE4_05](evidence/screenshots/WAVE4_05_profile_personal_tab.png)), Egyptian National ID numbers are masked (`2951015******`), preventing shoulder surfing and casual viewer disclosure.
2. **IBAN & Banking Redaction:** Banking details and account numbers are masked in API DTOs for non-payroll administrator roles.
3. **Optimistic Concurrency Guards:** All auditable entities inherit from `AuditableEntity`, including a `RowVersion` (byte array) concurrency token. Updating an employee whose record was modified concurrently returns `HTTP 409 Conflict`, completely preventing silent data overwrites.

