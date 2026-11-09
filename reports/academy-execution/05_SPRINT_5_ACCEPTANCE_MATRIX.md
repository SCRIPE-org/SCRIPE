# Sprint 5 — Training Sessions Acceptance Matrix

| Area | Result | Evidence |
|---|---|---|
| Create and database persistence | PASS | Isolated PostgreSQL/API proof; rows, versions, locations, cancellation, and outbox audit records verified. |
| List, detail, and update | PASS | Assigned coach list/detail 200; unassigned filtered/404; reschedule 200; stale concurrent reschedule 409. |
| Scheduled -> InProgress -> Completed | PASS | Real authenticated start and complete API flow; browser partner flow captured. |
| Cancel/reschedule rules | PASS | Real authenticated cancel/reschedule; illegal/completed transition rejected 422. |
| Draft, Ready, Locked | BLOCKED | Not implemented by the current S5 contract; no test evidence. |
| Unauthorized and illegal transitions | PASS | 401 anonymous, 403 read/write denials, 404 scoped hiding, 409 conflicts, and 422 domain rejections verified. |
| Tenant and branch isolation | PASS | Foreign tenant/group/location/substitute denied; branch-scoped security exercised. |
| Assigned-coach PBAC | PASS | Assigned coach can read; unassigned coach is filtered/404; auditor read-only; front desk denied. |
| Venue-disabled external/manual partner | PASS | External and partner creation succeed; unavailable internal Venue fails closed 422. |
| EN/AR, RTL/LTR, Light/Dark, responsive | PASS | Real screenshots at 390/768/1440; EN Light and AR Dark RTL. |
| Keyboard-only and full persona browser matrix | BLOCKED | Prepared harness exists, but bounded recovery ended before execution. |
| Backend regression | PASS | 109 passed; 2 scratch-PostgreSQL concurrency tests skipped in final run. Earlier isolated run passed 104/104. |
| Frontend regression | PASS | TypeScript PASS; 11/11 focused Vitest; scoped oxlint clean. |
| Architecture delta | PASS | S5 `ICommand<T>` / `IQuery<T>` and service-length findings removed. Remaining 24 critical findings are pre-existing Academy baseline findings. |
| Product Owner UAT | BLOCKED | Not run and not claimed. |

Overall: **BLOCKED for full acceptance**, because Draft/Ready/Locked and the remaining browser persona/keyboard gates were not executed.
