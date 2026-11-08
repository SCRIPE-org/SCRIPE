# SCRIPE Academy — A7/A8 Parallel Contract Checkpoint

**Agent:** Antigravity Agent #2 (Execution Lead for A7 & A8)  
**Date:** 2026-11-08T14:01:00Z  
**Branch:** `agent/academy-a7-a8-20261108` across Root, Backend, and Frontend  

---

## 1. Integration Baseline Verification

The starting point has been inspected against live git pointers and verified to match the preflight integration baseline:

| Repository | Verified Head SHA | Local Worktree Path | Branch Name | Status |
|---|---|---|---|---|
| **SCRIPE (Root)** | `4016ac674b87d5e2b07f2af1765b49dc2397ee7c` | `E:\Scripe_pro\SCRIPE-Root-academy-a7-a8` | `agent/academy-a7-a8-20261108` | Isolated, Clean |
| **SCRIPE-Backend** | `18b8278db928ab14e994eaa24a5bfbeddf691b37` | `E:\Scripe_pro\SCRIPE-Backend-academy-a7-a8` | `agent/academy-a7-a8-20261108` | Isolated, Clean |
| **SCRIPE-Frontend** | `902578761ae0bf2294da760a175924bd04e8fceb` | `E:\Scripe_pro\SCRIPE-Frontend-academy-a7-a8` | `agent/academy-a7-a8-20261108` | Isolated, Clean |

### Isolation Confirmation
- **Antigravity #1 Worktrees:** Preserved intact (`E:\Scripe_pro\SCRIPE`, `E:\Scripe_pro\SCRIPE-Root-academy-integration`, etc.). Zero writes or resets.
- **Codex S5/S6 Worktrees:** Preserved intact (`C:\Users\DELL\.codex\worktrees\academy-s5s6-*`). Zero writes or resets.
- **Product Owner UAT Data:** Preserved intact. No mutation of Hilal tenant or active UAT records.
- **Shared Branches:** `Academy`, `development`, `main`, and `academy-dev-integration-20261104` are read-only baselines.

---

## 2. Capability Inventory & Gap Disposition

### 2.1 A7 — Pricing & Finance Integration
- **Existing Assets:**
  - `CatalogPricing`: Price books, price definitions, immutable quote snapshot generator (`ValidateOrResolveQuoteAsync`).
  - `Finance`: Customer invoice aggregate (`CustomerInvoice`), payment recording (`RecordedPayment`), allocation (`PaymentAllocation`), receipt (`PaymentReceipt`).
  - `IFinanceContract`: Currently provides `CreateEnrollmentInvoiceAsync` and `GetInvoiceByReferenceAsync` (basic summary without settlement fields).
  - `AcademyEnrollment`: Stores `CatalogPriceId`, `PriceAmount`, `PriceCurrency`, `BillingStatus`, `FinanceInvoiceReference`.
- **Identified Gaps & Disposition:**
  1. **Detailed Receivable Projection Gap:** `IFinanceContract` lacked settlement fields (`PaidAmount`, `OutstandingAmount`, `DueAtUtc`, `IsOverdue`, `DaysOverdue`, payment allocations).  
     *Disposition:* Implement a thin, read-only adapter method in `IFinanceContract` and `FinanceContract` reading canonical `CustomerInvoice` and `PaymentAllocation` facts without modifying Finance accounting rules or creating duplicate tables.
  2. **Academy Fees & Receivables Query:** No query or endpoint in Academy to view financial state across programs/offerings/branches.  
     *Disposition:* Add `GetAcademyFeesReceivablesQuery` in `Academy.Application` and `AcademyFinanceController` in Host API.
  3. **Installment Obligations:** Finance module currently has no installment schedule entity.  
     *Disposition:* Record honest `BLOCKED` contract gap for installments with proposed `IFinanceInstallmentContract` interface specification. Do not fabricate installment schedules.
  4. **Frontend Submodule:** Academy lacks a Fees & Receivables UI.  
     *Disposition:* Build `src/modules/academy/fees-receivables` using Nexus Design System (`--nx-*`), MVVM pattern, full bilingual (EN/AR) support, and CSV export.

### 2.2 A8 — Operational Dashboards, Analytics & Exports
- **Existing Assets:**
  - Core domain models: `AcademyAthlete`, `AcademyProgram`, `ProgramOffering`, `TrainingGroup`, `GroupMembership`, `AcademyTrial`, `AcademyEnrollment`.
  - Generic Analytics module: `AnalyticsDailyMetric`, `AnalyticsEvent`.
- **Identified Gaps & Disposition:**
  1. **Source-Backed Operational Metrics Query:** Academy needs aggregated analytics across unique athletes, enrollments by status/sport/program, group capacity & fill rates, trial funnel, and financial totals.  
     *Disposition:* Implement `GetAcademyOperationalMetricsQuery` in `Academy.Application` and `AcademyAnalyticsController` in Host API with precise grain, formulas, and freshness metadata.
  2. **Multi-Sport Athlete Deduplication:** Athlete participation spans multiple sports; unique athletes count != sum of enrollments.  
     *Disposition:* Deduplicate unique athlete count across enrollments using distinct `AthleteId`.
  3. **Group Fill Formula:** Numerator: active group memberships (`Status == Active`); Denominator: group max capacity (`MaxCapacity`). Handle zero capacity safely (0% fill).
  4. **Codex S5/S6 Dependency Rule (Attendance & Coach Sessions):** Attendance rates and coach session workloads depend on unfinished Codex S5 (`TrainingSession`) and S6 (`SessionAttendance`).  
     *Disposition:* Mark S5/S6 dependent metrics as `DEFERRED` / `BLOCKED`. Document exact adapter contract (`IAcademySessionAttendanceAnalyticsContract`). Refuse to fabricate attendance numbers.
  5. **Governed Operational Export:**  
     *Disposition:* Add streaming CSV export endpoint with server-side PBAC, branch isolation, PII masking for minors, and CSV formula injection sanitization (`=`, `+`, `-`, `@`, `\t`, `\r` escaping).
  6. **Frontend Reporting UI:**  
     *Disposition:* Build `src/modules/academy/analytics-reports` with responsive KPI cards, group capacity table, enrollment status breakdown, trial funnel, and deferred metrics notice.

---

## 3. Proposed Net-New & Modified Files

### Backend (`E:\Scripe_pro\SCRIPE-Backend-academy-a7-a8`)
- **Core Abstractions:**
  - `src/Core/Core.Application/Abstractions/IFinanceContract.cs` (add receivable details DTOs & query signatures)
- **Finance Module (Read-only Adapter):**
  - `src/Modules/Finance/Finance.Infrastructure/CrossModule/FinanceContract.cs` (implement receivable projection from `CustomerInvoice`)
- **Academy Module (A7 Fees & Receivables):**
  - `src/Modules/Academy/Academy.Application/DTOs/AcademyFeesReceivablesDtos.cs`
  - `src/Modules/Academy/Academy.Application/Queries/GetAcademyFeesReceivablesQuery.cs`
  - `src/Modules/Academy/Academy.Application/Queries/GetAcademyFeesReceivablesQueryHandler.cs`
  - `src/Host/API/Controllers/Academy/AcademyFinanceController.cs`
- **Academy Module (A8 Dashboards & Exports):**
  - `src/Modules/Academy/Academy.Application/DTOs/AcademyAnalyticsDtos.cs`
  - `src/Modules/Academy/Academy.Application/Queries/GetAcademyOperationalMetricsQuery.cs`
  - `src/Modules/Academy/Academy.Application/Queries/GetAcademyOperationalMetricsQueryHandler.cs`
  - `src/Modules/Academy/Academy.Application/Queries/ExportAcademyOperationalDataQuery.cs`
  - `src/Modules/Academy/Academy.Application/Queries/ExportAcademyOperationalDataQueryHandler.cs`
  - `src/Modules/Academy/Academy.Application/Contracts/IAcademyCodexIntegrationContracts.cs` (Codex S5/S6 contract definitions)
  - `src/Host/API/Controllers/Academy/AcademyAnalyticsController.cs`
- **Unit & Integration Tests:**
  - `tests/Academy.Application.Tests/Finance/AcademyFeesReceivablesTests.cs`
  - `tests/Academy.Application.Tests/Analytics/AcademyOperationalMetricsTests.cs`
  - `tests/Academy.Application.Tests/Analytics/AcademyExportSecurityTests.cs`

### Frontend (`E:\Scripe_pro\SCRIPE-Frontend-academy-a7-a8`)
- **A7 Fees & Receivables Submodule:**
  - `src/modules/academy/fees-receivables/`
    - `index.ts`, `di.ts`
    - `locales/fees-receivables.en.ts`, `locales/fees-receivables.ar.ts`, `locales/index.ts`
    - `domain/entities/AcademyReceivable.ts`, `domain/interfaces/IAcademyFinanceRepository.ts`
    - `data/models/AcademyReceivableModel.ts`, `data/mappers/AcademyReceivableMapper.ts`, `data/services/AcademyFinanceService.ts`, `data/repositories/AcademyFinanceRepository.ts`
    - `presentation/viewmodels/useAcademyFeesReceivablesViewModel.ts`
    - `presentation/components/FeesSummaryCards.tsx`, `presentation/components/FeesFilterBar.tsx`, `presentation/components/FeesReceivablesTable.tsx`, `presentation/components/InvoiceDetailSheet.tsx`
    - `presentation/views/AcademyFeesReceivablesView.tsx`
- **A8 Analytics & Reports Submodule:**
  - `src/modules/academy/analytics-reports/`
    - `index.ts`, `di.ts`
    - `locales/reports.en.ts`, `locales/reports.ar.ts`, `locales/index.ts`
    - `domain/entities/AcademyAnalytics.ts`, `domain/interfaces/IAcademyAnalyticsRepository.ts`
    - `data/models/AcademyAnalyticsModel.ts`, `data/mappers/AcademyAnalyticsMapper.ts`, `data/services/AcademyAnalyticsService.ts`, `data/repositories/AcademyAnalyticsRepository.ts`
    - `presentation/viewmodels/useAcademyReportsViewModel.ts`
    - `presentation/components/AnalyticsKpiCards.tsx`, `presentation/components/EnrollmentBreakdownChart.tsx`, `presentation/components/GroupCapacityTable.tsx`, `presentation/components/TrialFunnelCard.tsx`, `presentation/components/ReceivablesSnapshotCard.tsx`, `presentation/components/ExportDialog.tsx`, `presentation/components/DeferredMetricsNotice.tsx`
    - `presentation/views/AcademyReportsView.tsx`
- **App Routes (Deferred Seam Documentation):**
  - Dedicated pages under `/academy/fees-receivables` and `/academy/reports` for isolated verification without colliding with Agent #1's navigation shell.

---

## 4. Acceptance Criteria & Target Evidence

- **A7-01 to A7-07:**
  - Authoritative Finance invoice mapped to Academy enrollment with tenant & branch filtering.
  - Distinct invoiced, paid, waived, and outstanding states.
  - Payment and receipt allocations reconciled with Finance source; explicit installment contract gap.
  - Overdue aging computed from due dates, as-of UTC timestamp, segmented by currency.
  - Multi-tenant and cross-branch isolation enforced fail-closed.
  - UI supporting Light/Dark, EN/AR RTL/LTR, empty/stale/loading states.
- **A8-01 to A8-08:**
  - Unique athlete deduplication across multi-sport.
  - Group capacity and fill rates matching actual roster membership counts.
  - Program, offering, and season activity metrics.
  - CSV export sanitizing formula injection, masking sensitive minor PII, respecting branch/tenant boundaries.
  - Explicit deferred state for Codex S5/S6 attendance metrics with frozen contract definition.
