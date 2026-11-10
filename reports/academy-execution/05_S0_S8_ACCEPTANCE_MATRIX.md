# SCRIPE Academy S0–S8 Acceptance Matrix

**Date:** 2026-11-10  
**Track:** S0–S8 Dedicated Integration (`academy-s0-s8-integration-20261109`)  
**Scope:** S0–S4 Baseline + Codex S5/S6 + Antigravity A7/A8 Merged Platform

---

## 1. Traceability & Acceptance Summary

| ID | Capability / Scope | Area | Status | Evidence / Verification Method | Notes / Context |
|---|---|---|---|---|---|
| **AC-01** | Multi-Branch Worktree Isolation | Infrastructure | **PASS** | Dedicated isolated worktrees `SCRIPE-Root-academy-s0-s8`, `SCRIPE-Backend-academy-s0-s8`, `SCRIPE-Frontend-academy-s0-s8` | Zero contamination of active HILAL UAT or parallel agent worktrees |
| **AC-02** | 3-Way Git Merge (Backend) | Backend Integration | **PASS** | Merged Codex S5/S6 (`a831c62a5`) & Antigravity A7/A8 (`4a7edda28`) into S0–S4 baseline (`18b8278db`). Built with 0 errors. | Verified commit `7f6b2bed9e1a12493f58554cae067b5a36aabd86` on branch `academy-s0-s8-integration-20261109` |
| **AC-03** | 3-Way Git Merge (Frontend) | Frontend Integration | **PASS** | Merged Codex S5/S6 (`30178bd89`) & Antigravity A7/A8 (`59157f5e6`). Resolved DI conflict in `di.ts`. TypeScript check: 0 errors. Production Turbopack build: 162/162 static pages. | Verified commit `7fa93e18e1b965443be9b21bf786a26574152b38` on branch `academy-s0-s8-integration-20261109` |
| **AC-04** | A8 Metrics Adapter to Codex S5/S6 | Backend / Contracts | **PASS** | Implemented `AcademyCodexSessionAdapter` and `AcademyCodexAttendanceAdapter`, registered in DI, connected to `GetAcademyOperationalMetricsQueryHandler`. | Returned status `INTEGRATED` with live attendance & workload computations |
| **AC-05** | PostgreSQL Migrations Application | Database Persistence | **PASS** | Applied to isolated PostgreSQL 18.6 instance (Host: 127.0.0.1, Port: 55437, DB: `scripe_academy_acceptance_s0_s8`, Data dir: `E:/Scripe_pro/.codex-academy-qa/pgdata-acceptance`). Verified via `verify_db.mjs`. | Tables `TrainingSessions`, `TrainingSessionCoaches`, `TrainingSessionSchedulingFences`, `SessionAttendance`, `AttendanceBulkReceipts`, `AttendanceCorrections` |
| **AC-06** | Unique Constraints & Idempotency Schema | Database Persistence | **PASS** | Verified EF Core configurations & DB indexes: `IX_SessionAttendance_tenant_id_session_id_athlete_id` (unique) & `IX_AttendanceBulkReceipts_tenant_id_session_id_actor_id_idempotency_key` (unique) | Enforces duplicate protection and idempotent replay in physical schema definitions |
| **AC-07** | Attendance PBAC & Tenant Denials | Security & PBAC | **PASS** | `AttendanceAccessTests.cs` (7 passed) + live API acceptance (`s6_s8_full_acceptance.mjs`): unassigned coach (404) & foreign tenant (404). | Coach scope, foreign tenant rejection, branch boundary enforcement verified against live API & DB |
| **AC-08** | Attendance Statuses & Immutable Audit | Domain & Business Logic | **PASS** | `AttendanceModelTests.cs` (6 statuses validated) + live API manager correction (Present -> Late) and immutable history query verified. | Append-only receipts and corrections implement `ITenantAwareEntity` directly to preserve immutability |
| **AC-09** | Financial Receivables Integration | Finance / A7 | **PASS** | `AcademyFeesReceivablesTests.cs` (9 passed), `Finance.Application.Tests` (52 passed) + live API reconciliation (`/api/v1/academy/finance/fees-receivables`) for INV-QA-001 & INV-QA-002. | Branch-scoped query, payer reconciliation, currency breakdown, decoupled permissions, CSV export verified |
| **AC-10** | Governed Operational CSV Export | Security / Safeguarding | **PASS** | `AcademyExportSecurityTests.cs` (5 passed) + live API `/api/v1/academy/analytics/operational-export?dataset=athletes`. Guardian info masked, minor safeguarding enforced, formula injection sanitized. | Safeguarding masking on minors, formula injection sanitization, tenant isolation |
| **AC-11** | Operational KPIs & Deduplication | Analytics / A8 | **PASS** | `AcademyOperationalMetricsTests.cs` (9 passed) + live API query returning 2 registered athletes, 13.3% capacity fill, and status `INTEGRATED`. | Multi-sport athlete deduplication, effective-dated group fill rate |
| **AC-12** | S5 390px Mobile Responsive Defect | Frontend UI / Responsive | **PASS** | Live Playwright browser runtime verified at 390px, 768px, and 1440px. Bounding box verification: Main content occupies 390px (350px inner card), aside is hidden (`visible=false`), no squishing. 15 real application screenshots captured across Light/Dark and EN/AR. | No synthetic HTML. Content occupies 100% available viewport on 390px |
| **AC-13** | S5 Lifecycle Scope Reconciliation | Domain Governance | **PASS (Boundary Resolved)** | Reconciled active operational statuses: `Scheduled`, `InProgress`, `Completed`, `Cancelled` implemented 100% across Backend & Frontend. Smallest safe scope decision: Explicitly defer `Draft`, `Ready`, `Locked` pending PO workflow requirements. | Prevents synthetic or fabricated transition state machines |
| **AC-14** | Architecture Review & Invariants | Architecture Governance | **PASS** | `scripe arch-check` scored 100/100 (0 critical, 0 warning, 0 info). S6 entity inheritance investigated: direct `ITenantAwareEntity` prevents mutable audit pollution. | Clean architecture across Domain, Application, and Infrastructure layers |
| **AC-15** | Frontend Unit / Component Tests | Frontend Quality | **PASS** | Vitest: 18 test files passed, 58 tests passed, 0 failed | Covers all 4 integrated modules: sessions, attendance, fees-receivables, analytics-reports |
| **AC-16** | Backend Application Test Suite | Backend Quality | **PASS** | `dotnet test tests/Academy.Application.Tests`: 136 passed, 0 failed, 2 skipped (require dedicated 55436 port) | 136 passing tests covering all Academy domains, CQRS handlers, and security policies |
| **AC-17** | Playwright Attendance Live E2E Acceptance | Runtime Acceptance | **PASS** | 3 tests in `e2e/academy-attendance.spec.ts` passed (100% pass, 0 skipped, 0 failed in 23.9s) against live Next.js (port 3000), live API (port 5136), and isolated PostgreSQL (port 55437). | Real browser session attendance, conflict retry, manager correction, audit history, and Arabic/dark mode |

---

## 2. Test Execution Counts

- **Total Backend Tests Run:** 138 (136 Passed, 0 Failed, 2 Skipped - test port restriction)
- **Total Frontend Vitest Tests Run:** 58 (58 Passed, 0 Failed)
- **Playwright Attendance E2E Tests:** 3 (3 Passed, 0 Failed, 0 Skipped in 23.9s)
- **Live Integrated API Acceptance Suite (`s6_s8_full_acceptance.mjs`):** 11 suites passed (100% pass)
- **Real Application Acceptance Screenshots Captured:** 15 (0 synthetic HTML, captured against running Next.js instance via Chrome)
- **Architecture Validation Score:** 100/100 (0 Critical, 0 Warnings, 0 Info)
- **TypeScript Typecheck:** 0 Errors (`tsc --noEmit`)
- **Compilation:** 0 Errors across Backend (`API.csproj`) and Frontend (`next build`)

---

## 3. Real Application Screenshot Inventory

All screenshots captured against the live Next.js application running on port 3000 via Playwright Chromium (Google Chrome channel) and stored in `reports/academy-execution/screenshots/`:

1. `06_s5_session_detail_390px_mobile_light_en.png` — S5 Session Detail on 390px mobile viewport, light mode, English LTR.
2. `07_s5_session_detail_390px_mobile_light_ar.png` — S5 Session Detail on 390px mobile viewport, light mode, Arabic RTL (`dir="rtl"`).
3. `08_s5_session_detail_390px_mobile_dark_en.png` — S5 Session Detail on 390px mobile viewport, dark mode (`.dark`), English.
4. `09_s5_session_detail_768px_tablet_en.png` — S5 Session Detail on 768px tablet viewport, showing primary rail and responsive card grid.
5. `10_s5_session_detail_1440px_desktop_en.png` — S5 Session Detail on 1440px desktop viewport, dual-rail layout, 2-column card layout.
6. `11_s5_sessions_list_390px_mobile_en.png` — S5 Sessions List on 390px mobile viewport with responsive filter drawer and session cards.
7. `12_s6_attendance_register_390px_mobile_en.png` — S6 Attendance Register on 390px mobile viewport with athlete cards and status chips.
8. `13_s6_attendance_register_1440px_desktop_en.png` — S6 Attendance Register on 1440px desktop viewport, full roster and bulk action bar.
9. `14_s6_attendance_register_1440px_desktop_ar.png` — S6 Attendance Register on 1440px desktop viewport in Arabic RTL (`dir="rtl"`).
10. `15_a7_fees_receivables_390px_mobile_en.png` — A7 Fees & Receivables on 390px mobile viewport, showing summary KPI cards and mobile ledger cards.
11. `16_a7_fees_receivables_1440px_desktop_en.png` — A7 Fees & Receivables on 1440px desktop viewport, showing full reconciliation data table.
12. `17_a7_fees_receivables_1440px_desktop_ar.png` — A7 Fees & Receivables on 1440px desktop viewport in Arabic RTL.
13. `18_a8_analytics_reports_390px_mobile_en.png` — A8 Operational Analytics on 390px mobile viewport with deduplicated KPIs and capacity fill rate.
14. `19_a8_analytics_reports_1440px_desktop_en.png` — A8 Operational Analytics on 1440px desktop viewport, integrated S5/S6 metrics and group capacity table.
15. `20_a8_analytics_reports_1440px_desktop_ar.png` — A8 Operational Analytics on 1440px desktop viewport in Arabic RTL.
