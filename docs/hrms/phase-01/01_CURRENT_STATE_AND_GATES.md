# 01 — Existing Staff Management: Inventory, Reuse and Safety Gates

> **EVIDENCE LEVEL:** This file analyzes the **user-provided Antigravity report**, not live source code. All statements about existing code are `REPORTED — UNVERIFIED` until the implementing agent reads the local repository and executes the relevant checks.

## A. Claimed code inventory: inspect, don't recreate

| Existing area | Reported implementation | Phase 01 action |
|---|---|---|
| `Scripe.Module.Hrms.Domain / Application / Infrastructure` | Modular-monolith Clean Architecture, CQRS, `HrmsDbContext`, `hrms` schema, migrations | **KEEP** framework, DI, module ownership and migration path; extend only as needed |
| `StaffMember` | Aggregate, names/email/job title, `IdentityUserId?`, `IsActive` | **EVOLVE IN PLACE** into useful employee profile; keep stable `Id` and consumers |
| `EmploymentRecord` | EmploymentType, StartDate, EndDate; claimed string staff reference | **REUSE** only correctly modeled employment/hire date; do not disguise it as a full contract system |
| `StaffAssignment` | Unit reference, type, valid-from/valid-to; claimed string references | **RECONCILE** one branch/primary + optional additional dept and history; retain legitimate consumers |
| `StaffAvailability` | Day/time availability for staffing/resources | **KEEP AS IS**; not Shift/Attendance; no unrelated rewrites |
| `StaffCompetency`, `Qualification`, `Certification` | Existing HR-related CRUD | **KEEP** public behavior; no feature expansion in P01 |
| 7 HRMS controllers/APIs | Existing CRUD routes, authorization, permission/rate limits | **EXTEND OR COMPOSE** as needed; avoid duplicate route family or breaking consumers |
| `IStaffReader`, `HrmsStaffLookupProvider`, existence checker | Cross-module lookup contracts | **PRESERVE** signatures/IDs and verify query restrictions |
| 28 permissions, two feature switches and staff quota | `HrmsPermissionProvider`, `HrmsFeatureProvider` | **REUSE**; add only permissions required by new uses; verify frontend/backend parity |
| HRMS menu and 7 frontend CRUD submodules | `/hrms/staff-members`, etc., existing MVVM/repositories/DI/i18n | **REORGANIZE UX** without deleting working routes/APIs or breaking existing customers |
| `employees/`, `jobs/` frontend folders | Reported partial empty scaffolds | **CHECK FIRST**; fill or repurpose if appropriate, don't duplicate |
| `HrmsSoftDeleteCleanupJob` | Report alleges hard/soft delete cleanup after 30 days | **SECURITY/PRESERVATION GATE**; verify real deletion conditions before shipping changes |

## B. Focused local discovery — time-bounded, not a platform-wide audit

Before any schema or code change:

1. Read local engineering governance: `AGENTS.md`, scoped repo docs, current HRMS test instructions, frontend design-system conventions.
2. Record current repo roots/branches, `git status`, submodules/worktrees, preexisting changes. Preserve all unrelated work; don't switch branches silently.
3. Trace `StaffMember` and `EmploymentRecord/StaffAssignment` from DB → handler/controller → frontend service/repository/viewmodel → routes. Check whether existing staff CRUD really works end-to-end.
4. Find **actual consumers** of staff IDs, lookup contracts and deletion events (including plugins, academy, Venue/Scheduling/CustomFields if present). Do not assume every report example is a live consumer.
5. Inspect how Party/Contacts models real people, how Organization models branch/department, and how Identity enforces membership/scoped grants. Identify existing approved contract adapters; **no cross-module DbContext/EF joins**.
6. Inspect current `SecureIdMapper` / `IdEncryptionHelper`: whether string entity references contain plain GUID, encrypted wire ID, or another canonical stable domain key. **Never migrate based on field type alone.**
7. Review `ITenantAwareEntity` handling, nullable TenantId usage, filters, import/seed, permission behavior, staff quota, and whether employee details leak through lookup/directory projection.
8. Review migrations and provider conventions (PostgreSQL, SQL Server, Oracle only to the extent actually configured); establish build/test baseline and a **safe upgrade path** for existing HR data.
9. Inspect `HrmsSoftDeleteCleanupJob` targets, retention schedule and physical-delete behavior. A blanket **30-day legal retention assertion is NOT accepted** for employee records. Apply the smallest protective fix/guard if this job can purge historical employees/contracts prematurely; test it. Do not build a generic retention framework.
10. Inspect existing Nexus tokens, `@core/ui`, `@core/crud`, actual navigation/permissions, i18n/RTL conventions, module endpoint ownership and preferred view patterns.

Produce **one concise** `HRMS_PHASE_01_RECONCILIATION_NOTES.md` inside the repository, with:

```text
Item | Report claim | Code evidence (path, symbol) | Keep / Evolve / Preserve / Defer | Risk | Minimal change
```

Also record baseline commands/exits and 1–2 existing working journeys. **Then implement**; do not stop at a planning-only deliverable.

## C. Decisions to resolve from *code*, not conjecture

### C1 — Party vs. legacy `StaffMember` name/email

- **Canonical responsibility:** Party/Contacts owns reusable person identity; HRMS owns staff/employment state; Identity owns optional login.
- **Repository reality (reported):** `StaffMember` already stores first name/last name/email.
- **Migration rule:** do **not** create an `Employee` shadow table nor a second new canonical person database. Inspect current Party links/contract first. If a safe existing Party mapping path exists, reuse it in the employee flow. If it does not, preserve existing staff identity fields **temporarily as legacy storage**; do not block P01 on a wholesale cross-module identity rewrite, and document the remaining duplication risk/bridge for a future controlled migration. Do not invent automatic fuzzy person matching.
- Frontend still offers **one Add Employee form**. No forced separate Contacts screen and no mandatory user account.

### C2 — Employee ID vs. internal staff ID

- `StaffMember.Id` / existing stable staff key remains technical and unchanged.
- Introduce a **human employee code** (`EMP-000001` default) unique per tenant, never based on branch/department and never reused. See detailed spec for sequence/legacy handling.
- Existing HR records without employee codes require a **deterministic, auditable, provider-safe backfill**, preserving stable internal IDs and any already-used external HR numbers. Don't assume empty database.

### C3 — `StaffMemberId: string` in legacy records

- Verify database and serialization semantics. Cross-module physical FK is prohibited, **but internal HRMS references can use the project's own supported internal FK/key pattern** if compatible with existing migrations; don't conflate cross-module vs. intra-module relationships.
- Encrypted API-visible IDs should not be blindly persisted as relational identifiers. If present, plan a proven data conversion and compatibility tests; don't silently reinterpret existing rows.

### C4 — Staff status and employment history

- Legacy `IsActive` is not automatically equivalent to a legally ended employment. Do not map every inactive account to `Ended` without evidence.
- Preserve known status semantics, expose only safe current employee status in P01. The agreed conceptual model (`PendingStart`, `Active`, `Ended`) governs the *future employee lifecycle*, but full state transitions, contract expiry, probation, rehire and termination belong to P02.
- Reuse `EmploymentRecord` appropriately; don't create a parallel employment period store without verified need. Reuse existing audited changes or dated `StaffAssignment` records when they truthfully cover history.

### C5 — Branch and department authority

- Read from Organization via existing contracts; do not create `HrmsBranch` / `HrmsDepartment` or infer branch from job title.
- Organizational assignments are **not access grants**. Manager relationships do **not** automatically convey approval permissions.

### C6 — Existing frontend and backwards compatibility

- Existing seven management routes and APIs are NOT automatically deleted because they look CRUD-heavy. Keep direct links operational for the roles currently allowed to use them; consolidate everyday navigation only after verifying functional parity.
- Reuse `staff-member`, `employment-record`, `staff-assignment` repositories and viewmodels if sound; create focused employee orchestration/viewmodel where needed, not a second CRUD architecture.
- Follow the **current** repository's endpoint registry placement and UI token system, not the report's version-number or folder-path assumptions.

## D. Hard stop vs. safe continuation

**Stop the affected destructive/migration operation and report a blocker** if no credible preservation path exists for current employee/staff IDs, data, dependent consumers or confidential information. Don't reset the database or silently remove old API/routes.

For minor architecture inconsistencies: fix only the minimum required for Phase 01 and document unrelated debt. If some provider/database runtime is unavailable, run every check available, mark the affected gate **UNVERIFIED/BLOCKED** (not passed), and finish the safe implementation/evidence that is possible without inventing results.
