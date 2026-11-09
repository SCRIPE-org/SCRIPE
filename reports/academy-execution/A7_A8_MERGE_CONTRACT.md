# SCRIPE Academy — A7 & A8 Merge Contract & Integration Blueprint

**Author:** Antigravity Agent #2  
**Target Feature Branch:** `agent/academy-a7-a8-20261108`  
**Delivered Backend Commit:** `9ec5bc9ff8bb6aa16d7def4998cd37072b72b8d5`  
**Delivered Frontend Commit:** `254dc0463291fe33acdc74afadf9881ff1d8c1ed`  

---

## 1. Scope and Boundary Invariants

1. **Zero Database Migrations Required:**
   - Both A7 and A8 read purely from existing, authoritative domain tables (`AcademyEnrollment`, `ProgramOffering`, `AcademyProgram`, `AcademyAthlete`, `TrainingGroup`, `GroupMembership`, `AcademyTrial`, `CustomerInvoice`, `PaymentAllocation`, `RecordedPayment`, `PaymentReceipt`).
   - No schema changes or table creations were performed in Academy or Finance.
2. **Zero Invasions on Parallel Agent Tracks:**
   - **Antigravity Agent #1 (S0–S4 Stabilization):** No existing Academy pages (`athletes`, `enrollments`, `groups`, `locations`, `offerings`, `programs`, `seasons`, `trials`) were modified.
   - **Codex (S5 Sessions & S6 Attendance):** No entities, repositories, or controllers for `TrainingSession` or `SessionAttendance` were modified or preemptively created.
   - **Product Owner (UAT):** HILAL test tenant database was not mutated or re-seeded.

---

## 2. Authoritative PBAC Permission Registry Alignment (Gate 4)

In compliance with the authoritative PBAC catalog in [`AcademyPermissionProvider.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/src/Modules/Academy/Academy.Infrastructure/Providers/AcademyPermissionProvider.cs) and [`permission-constants.ts`](file:///E:/Scripe_pro/SCRIPE-Frontend-academy-a7-a8/src/modules/academy/shared/permission-constants.ts):

| Page / Capability | Route / Endpoint | Authoritative PBAC Permission | Notes |
| :--- | :--- | :---: | :--- |
| **Fees & Receivables** | `/academy/fees-receivables`<br>`GET /api/v1/academy/finance/fees-receivables` | `academy-enrollments.view` | Matches canonical enrollment financial view permission. |
| **Dashboards & Analytics** | `/academy/reports`<br>`GET /api/v1/academy/analytics/operational-metrics` | `academy-overview.view` | Canonical permission in PBAC provider. The informal term `academy-reports.view` is officially retired. |
| **Governed CSV Export** | `GET /api/v1/academy/analytics/operational-export` | `academy-overview.view` | Protected under command center & operational export PBAC. |

### Branch Scoping Invariants
For all A7 and A8 queries and exports:
1. **Explicit Unauthorized Branch:** If the request supplies a `branchId` outside the caller's assigned branches, the API returns `403 Forbidden` (`ErrorType.Forbidden`).
2. **Omitted Branch:** If `branchId` is omitted (`null`), the query evaluator automatically queries and aggregates ONLY the offerings and enrollments within the caller's authorized branch set. Foreign branch records are never aggregated or leaked.

---

## 3. Net-New Files & Modifications

### Backend (`SCRIPE-Backend-academy-a7-a8`)
- **Contracts:**
  - Extended [`IFinanceContract.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/src/Core/Core.Application/Abstractions/IFinanceContract.cs) with indexed query methods: `GetReceivableDetailsByReferenceAsync` and `GetReceivablesBySourceReferencesAsync`.
- **Finance Module:**
  - Extended [`ICustomerInvoiceRepository.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/src/Modules/Finance/Finance.Domain/Interfaces/ICustomerInvoiceRepository.cs) and implemented in [`CustomerInvoiceRepository.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/src/Modules/Finance/Finance.Infrastructure/Persistence/Repositories/CustomerInvoiceRepository.cs) with indexed `GetByInvoiceNumberAsync` and `GetBySourceReferencesAsync`.
  - Implemented cross-module query in [`FinanceContract.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/src/Modules/Finance/Finance.Infrastructure/CrossModule/FinanceContract.cs).
- **Academy Module:**
  - Handlers: [`GetAcademyFeesReceivablesQueryHandler.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/src/Modules/Academy/Academy.Application/Queries/GetAcademyFeesReceivablesQueryHandler.cs), [`GetAcademyOperationalMetricsQueryHandler.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/src/Modules/Academy/Academy.Application/Queries/GetAcademyOperationalMetricsQueryHandler.cs), [`ExportAcademyOperationalDataQueryHandler.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/src/Modules/Academy/Academy.Application/Queries/ExportAcademyOperationalDataQueryHandler.cs).
  - Controllers: [`AcademyFinanceController.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/src/Host/API/Controllers/Academy/AcademyFinanceController.cs), [`AcademyAnalyticsController.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/src/Host/API/Controllers/Academy/AcademyAnalyticsController.cs).
- **Automated Tests:**
  - [`AcademyFeesReceivablesTests.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/tests/Academy.Application.Tests/Finance/AcademyFeesReceivablesTests.cs) (covers unauthorized branch denial and omitted branch aggregation).
  - [`AcademyOperationalMetricsTests.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/tests/Academy.Application.Tests/Analytics/AcademyOperationalMetricsTests.cs) (covers deduplication, effective capacity, omitted branch aggregation).
  - [`AcademyExportSecurityTests.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/tests/Academy.Application.Tests/Analytics/AcademyExportSecurityTests.cs) (covers formula injection, minor safeguarding redaction, omitted branch export filtering).
  - [`FinanceContractIntegrityTests.cs`](file:///E:/Scripe_pro/SCRIPE-Backend-academy-a7-a8/tests/Finance.Application.Tests/CrossModule/FinanceContractIntegrityTests.cs).

### Frontend (`SCRIPE-Frontend-academy-a7-a8`)
- **Pages:**
  - [`/academy/fees-receivables/page.tsx`](file:///E:/Scripe_pro/SCRIPE-Frontend-academy-a7-a8/src/app/(modules)/(workspace-academy)/academy/fees-receivables/page.tsx)
  - [`/academy/reports/page.tsx`](file:///E:/Scripe_pro/SCRIPE-Frontend-academy-a7-a8/src/app/(modules)/(workspace-academy)/academy/reports/page.tsx)
- **Submodules:**
  - `src/modules/academy/fees-receivables`: domain, data, presentation (table, mobile cards, detail sheet, filter bar, summary cards), locales (EN/AR).
  - `src/modules/academy/analytics-reports`: domain, data, presentation (KPI cards, group capacity table with Min/Max, trial funnel, receivables snapshot, deferred notice, export modal), locales (EN/AR).
- **Navigation (Optional Integration Point):**
  - Navigation entries documented for Agent #1:
    - Fees & Receivables: `/academy/fees-receivables` (`academy-enrollments.view`)
    - Reports & Analytics: `/academy/reports` (`academy-overview.view`)

---

## 4. Integration Verification Gate Sequence

1. **Gate 1: Branch Head & Submodule Verification**
   - Confirm remote commits on `origin/agent/academy-a7-a8-20261108` match Root gitlinks.
2. **Gate 2: Backend Automated Tests**
   - `dotnet test tests/Academy.Application.Tests/Academy.Application.Tests.csproj` (110 passed, 0 failed).
   - `dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj` (52 passed, 0 failed, 25 skipped).
3. **Gate 3: Frontend Unit Tests & Linting**
   - Vitest unit tests in `src/modules/academy/` pass cleanly.
4. **Gate 4: Visual & Responsive Acceptance**
   - Verify 10 evidence screenshots in `reports/academy-execution/evidence_screens/`.
