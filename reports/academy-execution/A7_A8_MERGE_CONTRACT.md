# SCRIPE Academy — A7 & A8 Merge Contract & Integration Blueprint

**Author:** Antigravity Agent #2  
**Target Integration Branch:** Isolated Feature Branch `agent/academy-a7-a8-20261108`  
**Delivered Backend SHA:** `8be56f50df6075953cb54637d5986f3ef2934407`  
**Delivered Frontend SHA:** `c3ad12b61ebec804b4e376f31de5d2de70541c65`  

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

## 2. API Endpoints Contract

### A7 — Finance Integration
- **`GET /api/v1/academy/finance/fees-receivables`**
  - **Permission:** `academy-finance.view`
  - **Query Params:** `branchId` (Guid), `programId` (Guid), `offeringId` (Guid), `billingStatus` (string), `currencyCode` (string), `overdueOnly` (bool), `page` (int), `pageSize` (int).
  - **Response:** `AcademyFeesReceivablesResponse` (Paged items, multi-currency segregated summaries, asOf timestamp, blocked capabilities).
- **`GET /api/v1/academy/finance/fees-receivables/export`**
  - **Permission:** `academy-finance.view`
  - **Query Params:** Same as list query.
  - **Response:** `FileContentResult` (`text/csv` with UTF-8 BOM, sanitized against formula injection).

### A8 — Dashboards & Operational Analytics
- **`GET /api/v1/academy/analytics/operational-metrics`**
  - **Permission:** `academy-overview.view`
  - **Query Params:** `branchId` (Guid), `programId` (Guid), `seasonId` (Guid), `fromUtc` (DateTime), `toUtc` (DateTime).
  - **Response:** `AcademyOperationalMetricsResponse` (total registered, unique with enrollments, total enrollments, active enrollments, unique active athletes deduplicated, multi-sport count, effective-dated group occupancy, trial funnel, receivables snapshot, deferred Codex metrics).
- **`GET /api/v1/academy/analytics/operational-export`**
  - **Permission:** `academy-overview.view`
  - **Query Params:** `dataset` (`athletes` | `enrollments` | `groups` | `trials`), `branchId`, `programId`, `seasonId`.
  - **Response:** `FileContentResult` (`text/csv` with UTF-8 BOM, sanitized formula characters, and child safeguarding masking applied).
- **`GET /api/v1/academy/analytics/deferred-codex-contract`**
  - **Permission:** `academy-overview.view`
  - **Response:** Contract disclosure describing the deferred status and expected metrics for S5/S6.

---

## 3. Frontend Routes & Seams

### Delivered Dedicated Pages
1. **`/academy/fees-receivables`**
   - Path: `src/app/(modules)/(workspace-academy)/academy/fees-receivables/page.tsx`
   - Component: `AcademyFeesReceivablesView` wrapped in `<ModuleErrorBoundary moduleName="academy.fees-receivables">`.
2. **`/academy/reports`**
   - Path: `src/app/(modules)/(workspace-academy)/academy/reports/page.tsx`
   - Component: `AcademyReportsView` wrapped in `<ModuleErrorBoundary moduleName="academy.reports">`.

### Shared Navigation Integration Seam (To be applied at integration merge)
Add the following entries to the Academy side navigation configuration:
```ts
{
  title: "Fees & Receivables",
  titleAr: "الرسوم والمستحقات",
  href: "/academy/fees-receivables",
  icon: "ReceiptIcon",
  permission: "academy-finance.view"
},
{
  title: "Reports & Analytics",
  titleAr: "التقارير والتحليلات",
  href: "/academy/reports",
  icon: "ChartBarIcon",
  permission: "academy-overview.view"
}
```

---

## 4. Codex S5/S6 Adaptation Protocol (Phase 2 Post-Merge)

When Codex completes and merges S5 (`TrainingSession`) and S6 (`SessionAttendance`):
1. In `GetAcademyOperationalMetricsQueryHandler.cs`, replace the null values in `DeferredCodexMetricsDto` by invoking the delivered attendance repository query.
2. In `useAcademyReportsViewModel.ts`, map the populated attendance rate and coach workload metrics into the KPI view.
3. Remove the `DEFERRED_PENDING_CODEX_S5_S6` banner from `DeferredMetricsNotice.tsx`.
