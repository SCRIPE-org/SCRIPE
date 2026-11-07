# Academy S5/S6 Codex contract checkpoint

Date: 2026-11-07 (Africa/Cairo). This is an execution checkpoint, not an acceptance claim.

## Pinned source and isolation

The published `origin/academy-dev-integration-20261104` heads were verified with `git ls-remote` before worktree creation. The pack's older reference hashes had advanced; no moving head was merged. The isolated Codex worktrees and starting commits are:

| Repository | Codex-only worktree | Pinned starting SHA |
| --- | --- | --- |
| Root | `C:/Users/DELL/.codex/worktrees/academy-s5s6-root/SCRIPE` | `7ab7909518e529579c8fb48e8f3c031093266689` |
| Backend | `C:/Users/DELL/.codex/worktrees/academy-s5s6-backend/SCRIPE-Backend` | `57d498f7d4a713484629e5b4ee94f3c074973dd5` |
| Frontend | `C:/Users/DELL/.codex/worktrees/academy-s5s6-frontend/SCRIPE-Frontend` | `b597562f30e24c5cdf147d57d304d1af302c066e` |

Each uses branch `codex/academy-s5-s6-20261106`. Antigravity's active S0–S4 worktrees are read-only to this task. Native worktree creation exposed an inherited submodule `core.worktree` setting; the Backend and Frontend linked-worktree-specific config was corrected and clean status verified without changing the active tree.

## Source of authority and skills

Read the five-file execution pack, Root `AGENTS.md`, repository `.agents/rules/*`, and `reports/academy-sprint-0/DOMAIN_OWNERSHIP_AND_ADR.md`. ADR-ACAD-001/002 make Academy Operations the sole owner of `TrainingSession` and `SessionAttendance`; Venue is optional and cross-module references are opaque. The Academy Blueprint was available at `SCRIPE-Vertical/football-academy-os/mvp/SCRIPE_Multi_Sport_Academy_Operations_MVP_Execution_Blueprint.md`; `/mnt/data/...` was unavailable on this Windows host. Reviewed Blueprint 6.4/6.5, A.23.9/A.23.10, WF-007/WF-008. `scripe skill` and `scripe new-cqrs` commands are absent from the installed CLI, so skills are read directly and CQRS follows existing Academy patterns.

Skills read by coordination: `superpowers:using-superpowers`, `superpowers:using-git-worktrees`, `superpowers:dispatching-parallel-agents`, `superpowers:brainstorming`, `superpowers:writing-plans`, `scripe-orchestrator`, `scripe-contracts-integration`, `scripe-database`, `scripe-architecture-review`, `scripe-verification-loop`. Backend, Frontend and independent QA roles are reading their corresponding SCRIPE/backend/frontend/database/security/QA/Playwright/UX skills. The user-supplied frontend `AGENTS.md` additionally requires relevant local Next.js docs before Next code changes.

## Sprint 5 contract

Academy-owned `TrainingSession` references an existing `TrainingGroup`, derived offering/branch, actual Academy coach assignment or explicit substitute, UTC start/end with explicit display time zone, objectives, location mode/reference, lifecycle and audit/concurrency version. Existing `TrainingGroup`, `TrainingGroupCoach`, `ExternalLocation`, PBAC providers and tenant/branch scope are reused. The first implemented lifecycle is `Scheduled -> InProgress -> Completed`, with cancellation from scheduled state and controlled rescheduling; broader Blueprint states require verified policy. No SportsCore session table or Venue FK.

Backend/frontend agreed surface: `/api/v1/academy/sessions` paged list/detail/create and named reschedule/cancel/start/complete actions, with opaque `expectedVersion`; list and detail return named group, offering, coach and location references. The web routes are `/academy/sessions` and `/academy/sessions/[id]` and use the Academy MVVM stack and Nexus design. External Academy location and manually recorded partner reference are in scope. Internal Venue linkage requires an approved same-tenant reservation read contract; if absent it is a specific A5 blocker and must not be represented as live verification.

Permission keys already present in role templates: `academy-sessions.view|create|update|cancel`, `academy-attendance.view|record|override`. Controller PBAC alone is insufficient: every query and command must enforce tenant, effective branch and assigned coach scope; no role-name bypass. A missing HRMS staff-to-IdentityUser mapping was identified and will be exposed through the existing read contract as a minimal shared seam. Shared menu/locale/Hub files owned by Antigravity remain outside normal edits. Required registration or role-source changes will be called out in the merge contract.

## Sprint 6 contract and ordered gates

After Sprint 5 passes its cross-layer critical tests, Academy-owned `SessionAttendance` will use effective-dated `GroupMembership` and enrollment on session date, one current result per tenant/session/athlete via database unique constraint, transactional bulk save with durable idempotency and version checks, and authorized correction with mandatory reason and history. Web routes will be `/academy/attendance` and `/academy/attendance/[sessionId]`, with named roster, mark-all and exception controls, retry/conflict state and historical review. Flutter offline is outside this assignment and its A6 gate stays open.

Sprint 5 gate: build backend/frontend, validate provider migrations and an isolated PostgreSQL create/read/cancel flow, verify permission/tenant/branch/coach denial and concurrency, then authenticated browser list/create/detail/reschedule/cancel in EN/AR, themes and responsive widths. Sprint 6 begins only after critical S5 cross-layer gate passes. Independent QA owns real DB/API/browser/security evidence. Product Owner UAT remains `NOT RUN`.

## Runtime safety

Candidate isolated ports 5136 (API) and 3106 (web) were free at initial check. Baseline `DatabaseSeeder` applies Identity migrations during startup before evaluating `SeedDatabase:Enabled`; therefore only a verified disposable Codex database/tenant may be used for runtime tests. The existing UAT seed command is not an isolation guarantee and will not be run. No administrative password resets or shared database writes are authorized. At this checkpoint a safe local PostgreSQL runtime is still being established, so all database/browser acceptance cases remain `NOT RUN`.
