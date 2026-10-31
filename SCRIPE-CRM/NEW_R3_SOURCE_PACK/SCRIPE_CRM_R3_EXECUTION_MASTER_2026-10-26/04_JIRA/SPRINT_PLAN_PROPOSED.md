# Sprint / Wave Map (PROPOSED, NOT CREATED IN JIRA)

**No Sprint creation was performed/verified in the current execution.** Jira SCRIPE access is not granted as of Oct-26, and history from Oct-9 verifies only epics/stories/version/dependencies. This plan is a staged delivery queue; actual sprint lengths/capacity and start dates require owner/team agreement, real backlog/worktree discovery and board inspection. No dates estimated and no fabricated velocity.

| Planning slice | Candidate Jira issues | Entry gate | Output / review |
|---|---|---|---|
| **S0 — Foundation & Freeze** | 730,731,732,741 (read-only) | correct Jira+repos access; decision review can parallel audit | signed six options; code/Party/migration evidence; C1 frozen, exception list |
| **S1 — Sales Intake & Lead** | 733,734, 744 (only reusable UI base) | S0 contracts/Party evidence | functional Lead flow with Party review, API tests, RTL, browser E2E |
| **S2 — Deals & Configurable Pipeline** | 737,738,746 | signed pipeline/ACL/direct deal choices; C1 opportunity contracts | stage moves real backend with 409/403/422 and keyboard/mobile |
| **S3 — Accounts & Execution** | 735,736,739,740 | Party read contract, WorkManagement+Communication adapters | Account 360, Contacts, task/message refs and failures |
| **S4 — HQ & Migration Safety** | 743,742 after 741 | approved cutover + Control Plane/delivery contracts | typed handoff, reconciliation, rollback/replay; **separate go-live approval** |
| **S5 — Reports & Cross-Cutting QA** | 745, 744 polish, 747 | all user journeys and dependencies resolved | permission-filtered metrics, security/E2E cross-provider, release decision |

**Why not blanket assign:** blocker links must not be mistaken for scheduling proof. 744 spans shared UI foundation and per-slice frontend, track via subtask/linked evidence not a monolithic “frontend done” claim. 747 may start QA planning early but cannot close until every acceptance passes. 741 preflight can run read-only in S0; 742 actual cutover must not automatically run just because S4 begins.

### Jira Sprint creation playbook — only after reconnect
1. Confirm `https://scripe.atlassian.net` current accessible cloudId and write permission (not MMC). Identify correct SCRIPE Scrum board vs Kanban board; if Kanban-only, do **not** manufacture sprints, use release/waves instead.
2. Enumerate sprints and existing sprint field for 25+ CRM tickets, avoid duplicate names, and check updated scope/statuses.
3. Propose names like `CRM P0 • S0 Architecture & Contracts` to owner and verify capacity/WIP and critical path; create **one active/planned sprint at a time**, no due dates invented.
4. Assign only DoR-passed work items. Keep G0-blocked implementation stories Backlog if team hasn't accepted gate.
5. Sprint closure requires real tests/evidence + Jira acceptance; rollover incomplete tickets with blockers. Sprint completion != release or deploy authorization.
