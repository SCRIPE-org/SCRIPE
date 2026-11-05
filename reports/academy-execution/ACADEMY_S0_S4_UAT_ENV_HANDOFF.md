# SCRIPE Academy — S0–S4 UAT Environment Handoff

**Date**: 2026-11-05  
**Handoff Target**: Product Owner User Acceptance Testing  
**Status**: READY FOR OWNER EXECUTION  

---

## 1. Verified Repository State & Integration SHAs

The execution pack has been fully integrated across isolated Git branches with verified builds and tests:

| Component | Target Branch | Integrated Commit SHA | Build / Test Status |
|---|---|---|---|
| **SCRIPE Root** | `academy-dev-integration-20261104` | `be9f8608e91e1931b951bf9ab072791c10a5d217` | Gitlinks aligned to integrated Backend & Frontend |
| **SCRIPE-Backend** | `academy-dev-integration-20261104` | `3d402dff3fd1afbfe209a6fcce3c379159895836` | `dotnet build` (0 errors), 89/89 Academy tests passed |
| **SCRIPE-Frontend** | `academy-dev-integration-20261104` | `72df62dabee6e1288e0869bdba72ce13c2e78648` | `tsc --noEmit` (0 errors), `pnpm build` (158 routes) |

*Baseline reference branches `Academy` remain frozen and untampered.*

---

## 2. Environment Configuration & Launch Procedures

### Local Endpoints
- **API Base URL**: `https://localhost:5001` (HTTP: `http://localhost:5000`)
- **Frontend URL**: `http://localhost:3000`
- **UAT Tenant Code**: `HILAL` (`Al-Hilal Academy Non-Prod`)
- **Tenant ID**: `11111111-1111-1111-1111-111111111111`

### Fail-Closed Seeding Command
Per Gate 0 security requirements, automatic startup provisioning has been eliminated. To provision or refresh UAT fixtures in non-production:
```powershell
# From SCRIPE-Backend directory:
dotnet run --project src/Host/API/API.csproj --seed-uat-academy
```
*Note: This command runs exclusively in `Development`, `Testing`, or `UAT` environments. Any attempt to execute in production terminates immediately.*

### Starting the Test Environment
1. **Start Backend Host**:
   ```powershell
   cd E:\Scripe_pro\SCRIPE\SCRIPE-Backend
   dotnet run --project src/Host/API/API.csproj
   ```
2. **Start Frontend Web App**:
   ```powershell
   cd E:\Scripe_pro\SCRIPE\SCRIPE-Frontend
   pnpm dev
   ```

---

## 3. Seeded Personas & Access Governance

All 8 PBAC personas are provisioned within tenant `HILAL`. Test passwords are managed securely in local non-prod configuration (`appsettings.Development.json` / environment secrets) and are **never committed to Git**.

| Persona | Username | Primary Assigned Role | Scope / Branch Authority |
|---|---|---|---|
| **Tenant Admin** | `uat.tenantadmin` | `TENANT_SUPER_ADMIN` | Tenant root authority across all branches |
| **Academy Director** | `uat.director` | `ACADEMY_DIRECTOR` | Cross-branch academy curriculum & admissions |
| **Branch Manager** | `uat.branchmgr` | `BRANCH_MANAGER` | Branch Riyadh operational coordinator |
| **Head Coach (Football)**| `uat.headcoach` | `HEAD_COACH` | Football squad management & evaluations |
| **Coach (Swimming)** | `uat.swimcoach` | `COACH` | Swimming squad coach (Jeddah branch) |
| **Expired Coach** | `uat.expiredcoach`| `COACH` | Negative testing: Coach with expired license |
| **Front Desk Staff** | `uat.frontdesk` | `FRONT_DESK` | Athlete intake & basic registration |
| **Parent / Guardian** | `uat.parent` | `GUARDIAN` | Consumer portal & family profile view |

---

## 4. Product Owner Acceptance Handoff

The 30-case manual acceptance test suite is documented in:
[S0_S4_OWNER_UAT_RUNBOOK.md](file:///E:/Scripe_pro/SCRIPE/reports/academy-execution/S0_S4_OWNER_UAT_RUNBOOK.md)

### Strict Stopping Rule:
- All 30 scenarios in `S0_S4_OWNER_UAT_RUNBOOK.md` are currently marked **`NOT RUN`**.
- Automated preflight tests (compilation, unit tests, route generation) have passed.
- **The Product Owner alone must execute and certify each scenario.**
- Development work stops here. **Sprint 5 (Sessions) and Sprint 6 (Attendance) have NOT been started.**
