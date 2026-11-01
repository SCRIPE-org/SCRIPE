# SCRIPE Academy — S0–S4 Owner-Led UAT Handoff Package
**Milestone**: Sprint 4 Completion & Acceptance Handoff  
**Date**: 2026-11-01  
**Target Audience**: Product Owner / Business Acceptance Lead  
**Handoff State**: Implementation Complete, Regression Automated Gates Passed, **Awaiting Owner UAT Sign-Off**  

---

## 1. Handoff Confirmation

Antigravity has completed the full full-stack implementation of **SCRIPE Academy Sprints 0 through 4**:
- **S0**: Targeted Security Closure, Multi-Branch PBAC, Zero-Venue Isolation.
- **S1**: Academy Setup, Seasons, Multi-Sport Programs (Football & Swimming), External Locations, Offerings with Capacity Tokens.
- **S2**: Sovereign Athlete Intake, Canonical PartyKernel Guardians, Sibling Linking, SportsCore Sovereign Profiles, Youth Safeguarding.
- **S3**: Two-Key Trials & Coach Evaluations, Governed Enrollment, Server CatalogPricing Authority, Idempotent Finance Invoicing Handoff.
- **S4**: Training Groups / Operational Squads, Effective-Dated Memberships, Coach Staff & SportsCore Qualification Parity, Governed Group Transfers.

All automated compiler, migration, unit test, and typecheck gates have completed cleanly with **zero errors and zero failing tests**.

In strict adherence to instructions:
> **Automated tests do NOT constitute Product Owner approval.**  
> **Antigravity stops here at Owner UAT Handoff. Sprint 5 has NOT been started.**

---

## 2. Runnable Non-Production Environment Instructions

To run and verify the application locally or in a staging container:

### Step 1: Database Setup
Ensure PostgreSQL, SQL Server, or Oracle is running and configured in `src/Host/API/appsettings.Development.json`.
Apply the migrations:
```powershell
cd E:\Scripe_pro\SCRIPE\SCRIPE-Backend
dotnet ef database update -c PostgreSqlAcademyDbContext -p src/Modules/Academy/Academy.Infrastructure/Academy.Infrastructure.csproj -s src/Host/API/API.csproj
```

### Step 2: Start Backend Host API
```powershell
cd E:\Scripe_pro\SCRIPE\SCRIPE-Backend
dotnet run --project src/Host/API/API.csproj
```
API endpoints will be live at `https://localhost:5001` (Swagger UI at `/swagger`).

### Step 3: Start Frontend Dev Server
```powershell
cd E:\Scripe_pro\SCRIPE\SCRIPE-Frontend
pnpm install
pnpm dev
```
Web application will be live at `http://localhost:3000`.

---

## 3. Personas & Synthetic Test Data Fixture

Use the pre-seeded non-production test tenant:
- **Tenant**: `Al-Hilal Academy Non-Prod` (`TenantId: 11111111-1111-1111-1111-111111111111`)
- **Branches**:
  - `Riyadh Main Campus` (`BranchId: aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa`)
  - `Jeddah Satellite Branch` (`BranchId: bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb`)

### Personas Matrix
| Persona Code | Role Template | Sample Email | Scope / Responsibility |
|---|---|---|---|
| `OWNER` | `TENANT_OWNER` | `owner@alhilal-academy.test` | Full tenant authority across all modules |
| `DIRECTOR` | `ACADEMY_DIRECTOR` | `director@alhilal-academy.test` | Multi-branch Academy leadership |
| `ADMIN_RYD` | `ACADEMY_ADMIN` | `admin.ryd@alhilal-academy.test` | Scoped to Riyadh Main Campus |
| `COACH_FB` | `HEAD_COACH` | `coach.ziyad@alhilal-academy.test` | Football Head Coach (Qualified in SportsCore) |
| `COACH_SW` | `COACH` | `coach.sami@alhilal-academy.test` | Swimming Coach (Jeddah branch) |
| `FIN_OP` | `FINANCE_OPERATOR` | `finance@alhilal-academy.test` | Invoicing & financial clearance |
| `SAFE_OFF` | `SPECIALIST_STAFF` | `safeguarding@alhilal-academy.test` | Child protection & medical alerts |

---

## 4. Key Documents Index

1. **Owner UAT Runbook (30 Scenarios)**:  
   [`reports/academy-execution/S0_S4_OWNER_UAT_RUNBOOK.md`](file:///E:/Scripe_pro/SCRIPE/reports/academy-execution/S0_S4_OWNER_UAT_RUNBOOK.md)
2. **Automated Regression Quality Gate**:  
   [`reports/academy-execution/S0_S4_RUNTIME_REGRESSION_GATE.md`](file:///E:/Scripe_pro/SCRIPE/reports/academy-execution/S0_S4_RUNTIME_REGRESSION_GATE.md)
3. **UAT Defect & Issue Log**:  
   [`reports/academy-execution/S0_S4_UAT_ISSUE_LOG.md`](file:///E:/Scripe_pro/SCRIPE/reports/academy-execution/S0_S4_UAT_ISSUE_LOG.md)
4. **Sprint 4 Acceptance Matrix**:  
   [`reports/academy-execution/04_SPRINT_4_ACCEPTANCE_MATRIX.md`](file:///E:/Scripe_pro/SCRIPE/reports/academy-execution/04_SPRINT_4_ACCEPTANCE_MATRIX.md)
5. **Sprint 4 Technical Report**:  
   [`reports/academy-execution/04_SPRINT_4_REPORT.md`](file:///E:/Scripe_pro/SCRIPE/reports/academy-execution/04_SPRINT_4_REPORT.md)

---

## 5. Next Steps for the Product Owner

1. Review this handoff document and the detailed instructions in `S0_S4_OWNER_UAT_RUNBOOK.md`.
2. Execute the 30 acceptance scenarios using the test fixture accounts.
3. Record any findings in `S0_S4_UAT_ISSUE_LOG.md`.
4. Sign the Product Owner Acceptance Sign-off Matrix in `S0_S4_OWNER_UAT_RUNBOOK.md` when satisfied.
