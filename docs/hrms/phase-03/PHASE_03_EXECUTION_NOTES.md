# SCRIPE HRMS Phase 03 — Execution Notes & Bounded Preflight

**Date:** 2026-10-27  
**Module:** `HRMS` (`SCRIPE-Backend/src/Modules/Hrms`, `SCRIPE-Frontend/src/modules/hrms/hrms`)  
**Baseline:** Phase 01 & Phase 02 Accepted Baselines  

---

## 1. Bounded Preflight Audit & Environment State

### 1.1 Git Status & Baseline Integrity
- **Superproject Branch:** `HRMS` (HEAD: `2d8136d6 Merge branch 'Feature/CRM' of https://github.com/SCRIPE-org/SCRIPE into development`)
- **SCRIPE-Backend Branch:** `HRMS` (HEAD: `10d4f42c fix(persistence): enhance concurrency handling in SavePartyUpdateChangesAsync method`)
  - Uncommitted changes in `SCRIPE-Backend` reflect the accepted Phase 01 and Phase 02 implementations (domain entities, CQRS handlers, migrations, tests).
- **SCRIPE-Frontend Branch:** `HRMS` (HEAD: `b64bb564d test(e2e): remove forged client headers and verify native rate limiter compliance`)
  - Uncommitted changes reflect the accepted Phase 01 and Phase 02 views, components, and endpoints.
- **Rule Adherence:** No commits, pushes, merges, PRs, branch switches, or file deletions will be performed without explicit operator authorization.

### 1.2 Baseline Verification Results
- **Backend Tests:** `dotnet test tests/Hrms.Application.Tests/Hrms.Application.Tests.csproj`  
  Result: **Passed: 295, Failed: 0, Skipped: 4, Total: 299 (Duration: 1 s)**.
- **Frontend Tests:** `pnpm --dir SCRIPE-Frontend test src/modules/hrms --run`  
  Result: **14 passed, 0 failed**.
- **Frontend TypeScript:** `pnpm --dir SCRIPE-Frontend exec tsc --noEmit`  
  Result: **0 errors, 0 warnings**.

---

## 2. StaffAvailability Domain Boundary Confirmation

- Verified `StaffAvailability` in `Scripe.Module.Hrms.Domain.Entities.StaffAvailability`:
  ```csharp
  /// <summary>
  /// Recurring weekly availability window for a staff member, consumed by Scheduling
  /// as an operational availability reference. Tenant-scoped. References StaffMember by ID.
  /// </summary>
  public class StaffAvailability : AuditableEntity<Guid>, ITenantAwareEntity
  ```
- **Confirmation:** `StaffAvailability` strictly serves staff availability for Scheduling/Venue operational booking references (DayOfWeek, StartTime, EndTime, IsAvailable).
- **Invariant:** Phase 03 Working Schedules and Shift Templates are dedicated, tenant-scoped HR domain models (`WorkSchedule`, `WorkScheduleDay`, `ShiftTemplate`) that define contractual and expected payable/working working hours, breaks, and attendance rules. `StaffAvailability` will not be altered or broken.

---

## 3. Carry-Forward Security Gate: Media Download Session

### 3.1 Architecture Review
- **Direct Generic Media Endpoint:** `POST /api/v1/downloads/session` in `DownloadsController.cs`.
- **Authorization Enforcement:**
  1. `CanBypassMediaViewPermission(filePath)`: Only permits bypass without `medias.view` for low-trust asset classes (`api/files/profile-images/`, `api/files/admin-images/`, `api/files/tenant-logos/`). Any confidential HR document path immediately returns HTTP 403 `Forbid()`.
  2. `CanAccessFileQuery(filePath)`: Gated before any filesystem access. It checks the tenant-scoped `MediaFiles` table and verifies that `TenantId == CurrentTenantId`. Furthermore, if an owner entity is specified, it calls `_ownerAuthorizer.CanReadAsync(candidate.OwnerEntityTypeKey, candidate.OwnerEntityId, ct)`. Unmatched or cross-tenant paths return HTTP 404 `NotFound()`.
  3. **HRMS Document Vault Protection:** In `StaffDocumentQueries.cs`, unprivileged callers receive `DocumentMediaId = "[Protected]"` for confidential documents.
  4. **Dedicated HRMS Download Gate:** Downloading an employee document requires `POST /api/v1/staff-documents/{id}/download-session`, which enforces tenant scope and requires `employee-documents.view-confidential` or `personal-records.view-sensitive` for confidential documents.
- **Conclusion:** The media download session path is structurally secured against unauthorized access and information leakage. The carry-forward security gate is **VERIFIED SAFE**.

---

## 4. Sprint Plan & Execution Sequence

- **Sprint 1:** Working Schedules & Shift Templates (Domain, CQRS, Migrations, Nexus UI, Tests).
- **Sprint 2:** Schedule/Shift Assignments & Attendance Recording / CSV Import.
- **Sprint 3:** Attendance Policies, Corrections & Monthly Reports.
