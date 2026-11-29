# 02 — SCRIPE HRMS Phase 01: Approved Product & Technical Specification

**Phase:** P01 — Employee Core & Workspace / Existing Staff Management Evolution  
**Truth states:** `DECIDED` = product behavior; `REPORTED/UNVERIFIED` = current code claims; `IMPLEMENTED_VERIFIED` only after local tests/runtime.  
**Scope boundary:** ONLY Phase 01. Egypt-first, industry-neutral across industries; no sports-centric concepts.  
**Design intent:** Deliver an operable employee workflow with minimal incremental change to the current SCRIPE HRMS.

## 1. Successful user journey

**HR officer with permitted branch access:**

1. Opens `HR → Employees`, searches by employee number/name, filters by accessible branch/department/status and opens a person.
2. Clicks `Add Employee`; enters name, home branch and date of joining; optionally department, position, direct manager and work contact.
3. Submits once; a persisted HRMS staff record receives a generated, stable employee code, without any forced Identity User account.
4. Opens employee profile; edits primary/additional departments, position/grade/manager as permitted and sees meaningful change history.
5. Switches/refreshes; the data remains correct, and unauthorized tenants/branches cannot read or update it.

The HR officer must **not** need to juggle seven technical CRUD screens to complete this workflow.

## 2. Approved business decisions — P01

| Area | Locked functional rule |
|---|---|
| Product | Horizontal HRMS for diverse Egyptian institutions, not a sports module; reuse existing `Hrms` technical ownership |
| Organization | One home branch for active employees; zero/one primary department; zero/many additional departments in same branch |
| Job | One primary Job Definition per employee (optional at creation); shared across branches, not a job slot per person |
| Grade | Optional company-defined Job Grade; no mandatory grade hierarchy or salary formula |
| Manager | Zero/one direct manager; may be in different branch/department, but same tenant; cannot be self or form a cycle |
| Access | Employee branch/department/manager relationships NEVER grant access; existing Identity scoped grants remain authoritative |
| Identity | Employee may exist with no login account; preserve existing stable staff IDs and optional IdentityUser link |
| Employee number | Server-generated per-tenant sequential human code `EMP-000001` (default); immutable, unique, never reused, not branch-derived |
| Historical codes | Preserve imported/existing company numbers on migration; no automated bulk import UI in P01 |
| Creation | One short form; complete optional fields later in the employee profile |
| History | Important work-profile edits should be auditable; don't add a generic event-sourcing platform |
| Lifecycle | Basic hire/current status only in P01; controlled termination/probation/promotion flows P02 |
| UI | Use current SCRIPE architecture, Nexus tokens, real data, EN/AR & RTL, light/dark, responsive and permission states |

## 3. P01 feature contract

### HR-P01-01 — Scoped Employee Directory

- One employee per row; server-side pagination, stable sort, search by name and **Employee Code**.
- Filters: home branch, primary department, safe current status. Job filter only if cheap after reuse of existing query pattern.
- Columns: employee (name/photo/initials), code, primary job, department, branch, safe status and actions. Work contact only if permitted; avoid personal/sensitive data in lists.
- All list data, lookups and optional counters must respect tenant and **effective authorization scope** in the backend. Do not return all and filter client-side.
- Employee row opens the unified profile; Add/Edit operations only if authorized; real empty/loading/error/feature-disabled/forbidden states.
- Preserve old searchable staff contracts used by other modules; do not replace `IStaffReader` or common lookup provider without compatibility verification.

### HR-P01-02 — Quick Create

**Required:** Full Name (existing name model mapping), Home Branch, Hire Date (active hire).  
**Optional:** Primary Department, Job Definition, Direct Manager, Work Email or Phone.  
**Optional post-create:** Additional Departments and Grade.

Rules:

- Employee code is generated **on the server**; client must not allocate numbers or infer them from branch/department codes.
- Home branch must exist and be allowed for the acting operator. Primary/additional departments must belong to that home branch.
- Manager must exist within tenant, be eligible according to verified existing HRMS semantics, and cannot be employee self or cause cyclic reporting.
- No login account creation, contract, national ID, bank account, medical data, salary or benefits on this form.
- Existing Party link: use a *verified* approved contract only, following reconciliation C1; do not create a second HRMS employee store or a cross-module transaction framework.
- Duplicate submits/retries must not produce two employees from a single committed request. Use current repo idempotency pattern **if it exists**; otherwise ensure a safe, pragmatic transactional/idempotent submission strategy without adding a platform-wide framework.
- Submit feedback identifies safe retry vs. possibly committed failure; do not blindly retry an ambiguous create without a stable request token or lookup.

### HR-P01-03 — Employee Code and Migration

- Unique **(TenantId, EmployeeCode)** at the DB, plus domain validation. Case/collation-normalize if relevant.
- Unique numbering independent per tenant; assigned code is immutable and not reused for deleted/ended employees.
- Concurrent requests must be safe under supported database isolation. Use a per-tenant counter/sequence allocation **only if required**; keep algorithm small, atomic, transaction-bound with a DB uniqueness guarantee, and use bounded retry on uniqueness conflicts if repo pattern permits.
- For existing records, preserve technical `StaffMember.Id`. If they lack codes, use a **tested deterministic backfill** and persist assigned values. Never backfill from current department or sort randomly. Respect tenant boundaries; handle nullable tenant ID without exposing cross-tenant access.
- Existing organization employee numbers: if verifiably present, preserve as accepted employee code **when compatible and unique**, or keep a separate legacy reference under explicit migration policy. Do not overwrite a valid already-issued code, silently renumber customers, or implement CSV staff import in this phase.
- Provide migration/rollforward and upgrade verification, including existing staff consumers.

### HR-P01-04 — Unified Employee Profile

Core sections only:

| Area | Phase 01 purpose |
|---|---|
| Overview | Name, human code, permitted work contact, branch, job, department, manager, safe status, shortcuts |
| Employment / Organization | Hire date; branch, primary/additional department, job, optional grade, direct manager, basic employment type **only if safely modeled in existing record** |
| History | Audited material updates: when, who, action and fields changed (authorized/appropriately redacted) |

- Use existing `StaffMember` and appropriate existing `EmploymentRecord` / `StaffAssignment` data; avoid new separate copies of the same hire date/assignment.
- Keep update validation and optimistic/concurrency control consistent with the existing module.
- Do not edit `IsActive` as if it is legal termination. `PendingStart`, `Active`, `Ended` are conceptual lifecycle statuses; expose their safe as-built equivalents and document mapping. No uncontrolled termination action in P01.
- Existing qualifications/certifications/competencies/availability data should remain reachable where previously available, but do **not** add their advanced redesign to P01. Avoid dead tabs or links.
- Restrict profile DTOs by audience and scope. Do not include bank, national ID, medical, personal-family, salary or government information in this phase.

### HR-P01-05 — Tenant-wide Job Catalog & Optional Grades

**Job Definition**: unique tenant-level Job Code, Title, optional Description, `Active/Inactive`. Every branch/department can reference same definition; several employees can share it.  
**Job Grade**: unique tenant-level Grade Code, Label, optional Sort Order/Description, `Active/Inactive`; assigned directly to staff/current placement if repo pattern fits.

- Job Code example `JOB-001`; this is NOT a mandate for a generic sequence/numbering engine. Match current identifier conventions.
- Use minimal reference tables in **existing Hrms schema** only if no equivalent is already implemented; don't duplicate Organization positions or another approved job catalog.
- Referenced positions/grades cannot be destructively removed in a way that orphans staff. Inactivate rather than hard delete.
- Do not add salary bands, vacancy slots, headcount budgeting, job families, promotion ladders, job skills scoring, or position-reservation objects.
- Job definitions are not employee-specific; no branch-specific clone of every job.

### HR-P01-06 — Organization Assignments and Reporting Manager

- `HomeBranch` required for active hire; `PrimaryDepartment` optional; additional dept membership list optional, deduplicated, all inside the **same home branch**.
- Employee is counted in their **primary** department, not double-counted across supporting departments.
- Manager may be in a different branch and/or department, **within same tenant**. Verify existence and prevent self/cycle, with a race-safe minimal DB transaction approach if parallel mutations can create cycles.
- Branch transfer must explicitly reconcile incompatible department assignments; reject inconsistent state rather than auto-selecting new departments.
- Preserve meaningful old assignment history using existing dated `StaffAssignment` model where possible. Don't create an unrelated generic Assignment Engine or complex effective-dating feature.
- `OrganizationUnitId` is an external logical reference; verify type/canonical ID scheme first; no cross-module FK, EF navigation, direct DbContext or SQL join.

### HR-P01-07 — Security and reuse

- Backend enforces HRMS enabled/feature gate, permission and scoped grants on **queries, details, mutations, lookup services and new settings**, not only routes/menu visibility.
- Use existing `HrmsPermissionProvider` and `HrmsFeatureProvider`; preserve current entitlements and quota behavior. Add only necessary action-specific permissions consistent with repo conventions.
- Keep `HrmsStaffLookupProvider` / `IStaffReader` safe for consumers; permission denied must fail closed for private fields and branch scopes.
- Reuse existing audit and redaction; never log private identifiers or raw PII payload. Do not expose internal GUIDs if the actual API contract encrypts IDs at the wire boundary.
- Never let HRMS own login credentials, organization hierarchy or CRM contacts. Keep technical/person/staff identities distinct.
- **Data loss guard:** verify staff deletion routes/events and 30-day cleanup job; do not allow automatic hard purge of employment history based on a generic 30-day assumption.

## 4. Backend conventions — MUST follow real code

Reported conventions (verify, don't impose new variants):

```text
Scripe.Module.Hrms.Domain
Scripe.Module.Hrms.Application
Scripe.Module.Hrms.Infrastructure
HrmsDbContext; hrms schema; module-owned migrations
Result<T> / Result (errors not exceptions for normal flow)
CQRS + AstraFlow mediator
FluentValidation
API Controllers / module registry / permission providers / feature provider
```

- Reuse current project/module organization, DI, existing data-access abstractions, event patterns and migration assemblies.
- Preserve public route contracts or provide a verified compatibility adapter; don't create two independent sets of employee create/update semantics.
- A composed `CreateEmployee` command may coordinate existing HRMS records within the HRMS module, **but must not bypass** repository ownership or launch a new generic workflow engine.
- Server input must validate tenant, branch/department/manager/job/grade existence and actor scope. DB constraints for uniqueness and safe transactions; avoid client-only integrity.
- Any migration supports existing data, indices and permission seeds; review null/defaults and rolled-back deploy behavior. Test on available configured providers; mark unavailable provider as unverified.
- Follow actual `SecureIdMapper`/`IdEncryptionHelper` behavior on API boundaries; no naive persistence of encrypted transport keys.

## 5. Frontend conventions — MUST follow real code

Reported flow (verify actual conventions):

```text
Page (thin connector)
  -> View
  -> ViewModel (hook)
  -> Repository
  -> Service
  -> IApiService -> HTTP
```

- Reuse `src/modules/hrms/hrms` and the seven submodules, their `di.ts` registration, current endpoint registry, TanStack Query/cache, and `@core/ui`, `@core/crud` where fit.
- Use the existing module/submodule-owned typed endpoints. **No HTTP calls directly from view components**, no service-oriented duplication inside React pages, no all-HR endpoints placed in a global core registry.
- If existing `GenericCrudView` is sufficient for Job Catalog management, reuse it. Employee Directory/Profile should be purpose-built only to the extent a multi-record staff workflow needs a clearer UI.
- No new UI library, generic form engine or global Next.js shell rewrite.

## 6. Minimal delivery slices (checkpoints inside one Phase)

| Checkpoint | Deliverable | Gate |
|---|---|---|
| **P1.0 Reconcile** | Verify report claims + branches/architecture, exact reuse map and baseline; protect retention/data | No duplicate source of truth or unreviewed destructive change |
| **P1.1 Employee Backend** | Code/quick create/search/detail/update scoped, migrations, targeted tests | Persisted new employee + correct unique code + permission/tenant checks |
| **P1.2 Jobs & Org** | Job Definition + optional Grades + home/primary/additional departments + manager | Cross-branch dept invalid and manager cycles/foreign tenant rejected |
| **P1.3 Product UX** | Directory, Quick Create, Profile, Jobs/Grades settings with real API and existing theme/i18n | End-to-end UI flow; no mock rows or dead routes |
| **P1.4 Prove** | Tests, upgrade path, compatibility checks, EN/AR light/dark narrow viewport evidence | AC matrix satisfied or blockers documented honestly |

Checkpoints do **not** require separate repos/branches/services or long audit handoffs. Resume through to implementation after a short bounded baseline pass.

## 7. Explicitly NOT in Phase 01

- New HRMS service/module alongside the existing one; full re-platform or front-end rewrite.
- Full employment lifecycle: probation, promotions as governed actions, resignation/termination, rehire.
- Employment contracts, renewals, e-signature, official employment documents and HR document library.
- Working schedules, shift allocation, biometric, check-in/out, attendance import, leave, balance calculations, holidays.
- Payroll, salary structures, compensations, bank data, income tax/social insurance/benefit engines, statutory calculations.
- Family/dependents, government/national IDs, medical/fitness files and other sensitive extended personal records.
- Recruitment, performance, employee self-service, new analytics command center, Org Chart editor, advanced resource/work management.
- Generic policy engines, advanced entitlement package redesign, broad Party refactor, generalized record merge/import/export engine.

## 8. Phase 02 readiness — **only record, do not implement**

Maintain stable Staff IDs, clean org/job references, sensible staff code and sound permissions for future contract/leave/attendance modules. List any known migrations or sensitive-data requirements for subsequent phases as concise backlog notes, **not code changes**.
