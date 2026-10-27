# SCRIPE Academy — Checkpoint #0: Targeted Security Closure Report

**Date:** 2026-10-27  
**Execution Phase:** Continuous Full-Stack Master Execution Directive — Checkpoint #0  
**Target Branches:** `Academy` across `SCRIPE`, `SCRIPE-Backend`, `SCRIPE-Frontend`  
**Status:** **PASS** — Mandatory Security Closure Complete  
**Next Step:** Proceed to Sprint 1 (Academy Setup & Multi-Sport Program Delivery)

---

## 1. Executive Summary & Baseline

All work was executed in place on the canonical `Academy` branches originating from `development`. The targeted security closure resolves four critical security, authorization, and truthfulness risks identified in Sprint 0 source code before adding persistent youth records or write surfaces.

| Repository | Branch | Pre-Closure Baseline HEAD | Post-Closure Local HEAD | Remote Status |
|---|---|---|---|---|
| `SCRIPE` (Superproject) | `Academy` | `e2a62879027b3e0db337faf3c8a04d84b366c7d2` | Published / Tracking | Clean |
| `SCRIPE-Backend` | `Academy` | `22fd96eeb471f1c4ade5638fffb1b0dd4188adf1` | `6b80c60c3b018598a69e710bfe3135c13fec1f8e` | Clean (Pushed) |
| `SCRIPE-Frontend` | `Academy` | `dc15d052ea81fa5bd6ed3a6f628d12e3aab2adbb` | `992d240a3fa0b5ca3c93e4d877c8e5473f309a65` | Clean (Pushed) |

---

## 2. Issues Remediated (B1 – B4)

### B1. Field-Level Youth Safeguarding & PII Overbroad Disclosure
- **Root Risk:** `YouthSafeguardingPolicy.cs` allowed `IsSystemProtectedAdmin` to view unredacted data without an audited platform contract; granted unredacted National ID, medical notes, and private phone to any user with `academy-enrollments.create`/`update` or `academy-overview.view` + `user.IsAdmin`.
- **Remediation:**
  - Defined distinct, purpose-specific, field-level disclosure policies:
    - **Government National ID (`NationalId`):** Strictly restricted. Requires explicit compliance PII grant (`compliance.dsr.view` or `party.people.manage-pii`). Withheld from Academy Director, Academy Admin, Coaches, and Tenant Admin by default.
    - **Medical Notes / Safety Alerts (`MedicalNotes`):** Exposed to safeguarding officers AND to assigned delivery coaches during active sessions (`IsAssignedCoachForSession == true`) with session execution permissions (`academy-attendance.record` / `academy-sessions.view`), ensuring physical child safety during training. Withheld from Finance and unassigned staff.
    - **Guardian Private Phone (`GuardianPhone`):** Exposed to safeguarding officers, intake managers (`academy-enrollments.create`/`update`), and assigned coaches during an active emergency medical incident (`HasEmergencyCarePurpose == true`).
    - **Authorized Pickup Name (`GuardianName`):** Visible for operational pickup to users with roster/attendance view permissions.
  - Eliminated blanket `IsSystemProtectedAdmin` bypass: platform administrators require an audited platform override contract (`HasAuditedPlatformOverride == true`) and cannot cross tenant boundaries.
  - Cross-tenant callers receive fail-closed redacted records (`[REDACTED OUT OF SCOPE]`, `DateOnly.MinValue`, null sensitive fields).

### B2. Scope Evaluation: Caller-Controlled Escalation Removed
- **Root Risk:** `MultiBranchScopeEvaluator.CanCoachAccessGroup` and `CanCoachAccessAthlete` accepted caller-supplied `bool isSupervisorOrDirector = false` which allowed callers to bypass roster assignment checks; `CanAccessBranch` granted full branch operational authority based on raw HRMS home branch without operational permissions.
- **Remediation:**
  - Removed `isSupervisorOrDirector` parameter completely. Supervisory authority is now strictly derived server-side via Identity PBAC grants (`academy-groups.manage`, `academy-programs.manage`, `academy-trials.review`, `academy-enrollments.manage`, `academy-safeguarding.view`).
  - Hardened `CanAccessBranch`: canonical HRMS employment home branch grants delivery access ONLY when the user also possesses operational branch delivery permissions (`academy-sessions.view`, `academy-groups.view`, `academy-attendance.view`, etc.).
  - Enforced strict tenant isolation: cross-tenant access is rejected fail-closed, preventing horizontal IDOR.

### B3. Role & Permission Enforcement: Persona Catalog & Rigorous Tests
- **Root Risk:** `AcademyPermissionProvider.cs` mapped all 37 permissions exclusively to `DefaultRoles: new[] { "TENANT_ADMIN" }`; tests merely compared static string arrays without running real persona permission evaluation.
- **Remediation:**
  - Created canonical `AcademyRoleTemplateCatalog.cs` defining the 8 standard business personas and their authoritative PBAC permissions:
    1. `TENANT_OWNER`: Root tenant management, policy overview.
    2. `TENANT_ADMIN`: Tenant management and configuration.
    3. `ACADEMY_DIRECTOR`: Full operational academy leadership (programs, offerings, locations, trials review, enrollments, safeguarding).
    4. `ACADEMY_ADMIN`: Intake administration, enrollments, offerings, programs (denied trial review and program deletion).
    5. `HEAD_COACH`: Technical evaluation, trial review, session scheduling, attendance override, assessments.
    6. `COACH`: Assigned group sessions, attendance recording, skill scoring (denied intake, finance, program creation).
    7. `SPECIALIST_STAFF`: Skill assessments, performance tracking, assigned attendance view (denied intake, program deletion).
    8. `FINANCE_OPERATOR`: Overview, offerings view, enrollments view, billing handoff (denied coaching, sessions, medical data).
  - Updated `AcademyPermissionProvider.cs` to map `DefaultRoles` dynamically from `AcademyRoleTemplateCatalog`.
  - Added permission `academy-safeguarding.view` for dedicated youth safeguarding officers and directors.
  - Synchronized frontend `ACADEMY_PERMISSIONS` in `permission-constants.ts` with `ACADEMY_SAFEGUARDING_VIEW`.
  - Rewrote `AcademySecurityMatrixTests.cs` to construct realistic `ICurrentUser` fixtures for each persona and verify actual positive and negative authorization behavior across all policies.

### B4. Truthful Overview & Setup Metrics
- **Root Risk:** `GetAcademyOverviewQueryHandler.cs` returned static 0 counts and `-1` quotas with `IsEnabled = true`, masquerading as live metrics.
- **Remediation:**
  - Updated `AcademyOverviewResponse` DTO to return nullable quotas (`MaxAthletes: null`, `MaxPrograms: null`, `MaxTrainingGroups: null`), `SetupStatus: "NotConfigured"`, and `IsConfigured: false`.
  - Truthful message emitted: `"Academy capability active. Multi-sport programs and offerings setup required."`
  - Quotas and live operational counts will be connected to real database entities upon Sprint 1 persistence.

---

## 3. Verification & Test Evidence

### Backend
- **Target:** `tests/Academy.Application.Tests/Academy.Application.Tests.csproj`
  - **Result:** **32 Passed, 0 Failed, 0 Skipped** (Duration: 358 ms).
  - 100% pass across `AcademySecurityMatrixTests` (8 personas, FLS policies, scope evaluators, fail-closed boundaries) and `AcademyOverviewTests`.
- **Target:** `tests/API.UnitTests/API.UnitTests.csproj`
  - **Result:** **4 Passed, 0 Failed, 0 Skipped** (AcademyOverviewController rate limiting, permission requirement, 200/401 handling).
- **Target:** `tests/API.IntegrationTests/API.IntegrationTests.csproj`
  - **Result:** **10 Passed, 0 Failed, 0 Skipped** (Module controller filtering confirms Academy independence).

### Frontend
- **Target:** `src/modules/academy`
  - **Result:** **4 Test Files Passed, 12 Tests Passed, 0 Failed** (Duration: 9.78s).
  - Parity test verifies all 38 permission keys match backend catalog.
- **Typecheck:** `pnpm exec tsc --noEmit` -> **Exit Code 0** (Clean, 0 errors).

---

## 4. Security Risk Register (Post-Closure)

| ID | Severity | Description | Status |
|---|---|---|---|
| SEC-001 | P0 | Overbroad minor National ID and Medical Notes disclosure | **CLOSED** (Field-specific purpose FLS enforced) |
| SEC-002 | P0 | Caller-controlled supervisory boolean bypass in scope evaluator | **CLOSED** (Replaced with server-side PBAC evaluation) |
| SEC-003 | P1 | Blanket Tenant Admin role mapping in permission provider | **CLOSED** (8-persona catalog mapped to DefaultRoles) |
| SEC-004 | P1 | Untruthful -1 quotas and fabricated 0 counts in Overview query | **CLOSED** (Nullable setup state and NotConfigured status returned) |

**Open P0 / P1 count:** **0**

---

## 5. Gate Verdict & Progression

**Verdict:** **GO** — Checkpoint #0 Security Closure successfully completed and verified.  
**Authorization to proceed:** Proceed immediately to **Sprint 1: Academy Setup & Multi-Sport Program Delivery (Full Stack)**.
