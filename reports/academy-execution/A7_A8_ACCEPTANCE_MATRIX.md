# SCRIPE Academy — A7 & A8 Final Acceptance Matrix

**Author:** Antigravity Agent #2  
**Date:** 2026-11-09  
**Delivered Feature Branch:** `agent/academy-a7-a8-20261108`  
**Delivered Backend SHA:** `4a7edda28fc3096140dcd55aeebba0728c6b3f52`  
**Delivered Frontend SHA:** `59157f5e6d5bdd1af0c22990932b5ed6c1208953`  

---

## 1. Scope and DoD Evaluation

| Ref | Acceptance Criterion | Verification Method | Result | Notes |
| :--- | :--- | :--- | :---: | :--- |
| **A7-01** | Finance is sole source of billing truth; Academy never creates shadow tables | Code review & `FinanceContract.cs` | **PASS** | Read-only projection queries canonical `CustomerInvoice` & `PaymentAllocation`. |
| **A7-02** | Replaced fragile 10-item pagination in `GetInvoiceByReferenceAsync` | `CustomerInvoiceRepository.cs` direct query | **PASS** | Direct indexed `GetByInvoiceNumberAsync` query verified. |
| **A7-03** | Canonical balance, partial payment & voided invoice handling | `FinanceContractIntegrityTests` | **PASS** | Voided invoices have 0 balance and never overdue; partial payments calculate exact balance. |
| **A7-04** | Commercial waiver integrity (no fake Finance invoices) | `AcademyFeesReceivablesTests` | **PASS** | Waived enrollments kept distinct; `FinanceInvoiceStatus = null`. Zero Finance records created. |
| **A7-05** | Multi-currency segregation without silent blending | `AcademyFeesReceivablesTests.A7_04` | **PASS** | Summaries grouped strictly by currency (SAR vs. USD). |
| **A7-06** | Installments contract gap explicitly disclosed | `IFinanceInstallmentContract` & API response | **PASS (Honest BLOCKED)** | Marked `InstallmentSchedules: Pending Finance aggregate implementation (ADR-ACAD-A7-01)`. |
| **A7-07** | Server-side PBAC and branch scope fail-closed | `AcademyFeesReceivablesTests.A7_05` & `A7_06` | **PASS** | Direct requests for unauthorized branch return 403 Forbidden. Omitted branch aggregates authorized branch set only. |
| **A7-08** | Pure Nexus UI `/academy/fees-receivables` | `AcademyFeesReceivablesView.tsx` | **PASS** | 100% semantic tokens, EN/AR bilingual, responsive mobile ledger cards at 390px, detail slide-over sheet. |
| **A8-01** | Multi-sport athlete deduplication | `AcademyOperationalMetricsTests.A8_01` & `A8_13` | **PASS** | Deduplicated unique active athletes (20) across active enrollments (22) with multi-sport participants (2). |
| **A8-02** | Effective-dated group occupancy & capacity Min • Max | `AcademyOperationalMetricsTests.A8_02` & `A8_11` | **PASS** | Group table displays `Min {min} • Max {max}`. Capacity-weighted fill rate: (12+10)/(15+10) = 88.0% across unequal capacities. |
| **A8-03** | Trial funnel admission decision conversion rate | `AcademyOperationalMetricsTests.A8_12` | **PASS** | Accepted (2) / (Accepted + Rejected) (3) = 66.7% conversion. In-progress trials awaiting decision excluded from rate denominator. |
| **A8-04** | Codex S5/S6 dependencies honestly blocked | API Response & `DeferredMetricsNotice.tsx` | **PASS (Honest BLOCKED)** | Attendance and Coach Workload return `null` with explicit `DEFERRED_PENDING_CODEX_S5_S6`. |
| **A8-05** | Governed CSV formula injection escaping | `AcademyExportSecurityTests.cs` | **PASS** | Cells prefixed with `=`, `+`, `-`, `@`, `\t`, `\r` are prepended with `'` (single quote). |
| **A8-06** | Child Safeguarding PII redaction | `AcademyExportSecurityTests` | **PASS** | Minor guardian phone, personal email, and medical notes are strictly redacted from exports. |
| **A8-07** | Pure Nexus UI `/academy/reports` | `AcademyReportsView.tsx` | **PASS** | 100% semantic tokens, 100% Arabic and English localization, responsive layouts across 390/768/1440. |
| **A8-08** | Branch-scoped registered athletes & PBAC isolation | `AcademyOperationalMetricsTests.A8_08`, `A8_09`, `A8_10` & `AcademyExportSecurityTests.A8_06` | **PASS** | Direct unauthorized branch returns 403 Forbidden. Omitted branch aggregates only authorized branch athletes/enrollments. Zero foreign branch leakage. |

---

## 2. Automated Test Pass Rates

| Test Assembly / Project | Target Framework | Tests Passed | Tests Failed | Tests Skipped | Execution Time |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`Academy.Application.Tests`** | .NET 10 | **116** | **0** | **0** | 0.38s |
| **`Finance.Application.Tests`** | .NET 10 | **52** | **0** | **25** *(pre-existing fixtures)* | 3.0s |
| **Frontend Academy Vitest** | Node 24 | **7** | **0** | **0** | 4.07s |

---

## 3. Playwright Visual Evidence (10/10 Captured)

Stored in:
- `reports/academy-execution/evidence_screens/` (Root repository)
- `evidence_screens/` (Artifact directory)

1. `01_academy_fees_receivables_desktop_light_en.png` (Light / English LTR / 1440x900)
2. `02_academy_fees_receivables_desktop_dark_en.png` (Dark / English LTR / 1440x900)
3. `03_academy_fees_receivables_desktop_ar.png` (Light / Arabic RTL / 1440x900)
4. `04_academy_fees_receivables_detail_sheet.png` (Dark / English LTR / 1440x900)
5. `05_academy_fees_receivables_mobile.png` (Light / English LTR / 390x844 - Compact Mobile Ledger Cards)
6. `06_academy_reports_desktop_light_en.png` (Light / English LTR / 1440x900 - Reconciled KPIs & Min/Max Groups)
7. `07_academy_reports_desktop_dark_en.png` (Dark / English LTR / 1440x900)
8. `08_academy_reports_desktop_ar.png` (Light / Arabic RTL / 1440x900 - 100% Localized Arabic UI)
9. `09_academy_reports_export_dialog.png` (Dark / English LTR / 1440x900 - Governed CSV Export Modal)
10. `10_academy_reports_mobile.png` (Light / English LTR / 390x844 - Responsive Analytics Dashboard)
