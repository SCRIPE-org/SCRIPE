# Sprint 6 — Session Attendance Acceptance Matrix

| Area | Result | Evidence |
|---|---|---|
| Session-derived roster | PASS | Store derives rows from effective membership/current enrollment; source compiles and model tests pass. |
| Approved attendance statuses | PASS | Present, Late, AbsentExcused, AbsentUnexcused, Medical, Remote implemented; focused draft tests pass. |
| Individual and bulk capture | PASS | Operational frontend draft/mark-all plus atomic backend bulk endpoint; focused unit tests and compile pass. |
| Idempotency and duplicate prevention | PASS | Durable unique tenant/session/actor/key receipt, fingerprint replay, and unique tenant/session/athlete index verified in EF model tests and all three migrations. |
| Corrections and audit history | PASS | Versioned correction requires reason; actor/time and before/after JSON persisted by implementation. |
| Tenant/branch/coach PBAC | PASS | Focused scope tests 4/4 and controller permission gates pass compilation. |
| Session status/eligibility rules | PASS | Cancelled is read-only; Scheduled/InProgress/Completed writable; roster eligibility checked before atomic commit. |
| Database migration generation | PASS | SCRIPE CLI generated SQL Server, Oracle, and PostgreSQL migrations successfully. |
| Live migration application | BLOCKED | Prior isolated PostgreSQL scratch cluster was no longer present; shared/UAT databases were intentionally untouched. |
| Read-after-write persistence/reload | BLOCKED | Prepared S6 API QA harness was not executed without the isolated database/API runtime. |
| Backend regression | PASS | 7/7 focused attendance tests; full Academy 109 passed, 2 scratch-PostgreSQL tests skipped. |
| Frontend type/lint/unit | PASS | TypeScript PASS; scoped oxlint PASS; 11/11 focused S5/S6 Vitest PASS. |
| Browser E2E and screenshots | BLOCKED | Playwright spec authored but not executed; no S6 screenshot is claimed. |
| Accessibility/browser persona matrix | BLOCKED | Harness authored; runtime execution not completed. |
| Architecture delta | BLOCKED | No new critical violations; two new warning-level entity-inheritance findings require disposition. Baseline remains 24 critical/8 warning findings. |
| Product Owner UAT | BLOCKED | Not run and not claimed. |

Overall: **BLOCKED for full acceptance**, with implementation and automated source/model gates complete but live database/API/browser evidence outstanding.
