# SCRIPE CRM — Architecture, Security, UX and Release Gates

## Current gate state (2026-10-27)

| Gate | Current evidence | Status | Authorizing output |
| --- | --- | --- | --- |
| Product D1–D6 / PD-1–PD-6 | User accepted the complete recommended package in conversation on 2026-10-27; local/Jira sync not yet performed | **OWNER CONFIRMED IN CHAT; RECORDING PENDING** | `01_FOUNDER_DECISION_RECORD.md` + canonical decision record + Jira evidence |
| Proposed C1 | Argon Goal 01 R2 corrected, Codex Goal 02 baseline reviewed, not code-contract accepted | **NOT FROZEN** | Goal 03 C1-RC1 + targeted Codex review + explicit version freeze |
| Jira readiness | Argon read 25 issues and no sprints on 2026-10-27; backend foundation issue missing | **PARTIALLY PLANNED** | Verified site live check, one backend foundation issue, ownership/links, safe sprint setup |
| Party P1 CRM seam | Interfaces/failure conditions proposed, data-backed tests not done | **NOT ACCEPTED** | Disposable DB tests, FLS and per-step replay evidence |
| CRM implementation | No CRM module in Argon/Codex checked-out source | **NOT STARTED** | Per-slice implementation after gates |
| HQ cutover | No live legacy preflight; conversion non-atomic | **BLOCKED INDEPENDENTLY** | SCRIPE-741 verified preflight, mapping, approved operator cutover/rollback |
| Release | Gated | **NOT RELEASABLE** | SCRIPE-747 tests, owner acceptance, rollout/rollback plan |

## Release non-negotiables

**Bounded context truth:** Party identity & contacts canonical in PartyKernel; CRM commercial intent and history; WorkManagement tasks; Communication message state; Entitlements subscription; TenantLifecycle/Control Plane provisioning; Finance revenue. Cross-module orchestration uses contracts/events/idempotency rather than DB foreign keys/transactions.

**Security:** independent tenant tests, Party field masking/ACL search, identity non-enumeration, record team scope, permissioned exports, race and replay tests, protected role/tenant context scenarios; no permission or manager override of privacy/Party evidence gates.

**Persistence correctness:** CLR RowVersion on mutable aggregates, tenant+soft delete filters, provider-portable migration artifacts, PostgreSQL runtime acceptance on an approved disposable DB, SQL Server/Oracle not falsely claimed live-tested.

**Visual fidelity and behavior:** current Figma MCP nodes and `@core/ui/*` Nexus tokens, no raw visual mock as actual feature; original 6-column Kanban adapted to approved 5-active stages and Won/Lost close dialog; complete desktop/tablet/mobile EN/AR RTL, pointer+keyboard, empty/loading/error/denied, accessible focus/messages, optimistic rollback 403/409/422.

**Safe migration:** before any cutover, read-only legacy data profile, preserving source IDs/statuses/timestamps/note/communication history and PII policy, row disposition+checksum, no re-sends, one writer at a time, idempotent intake/provisioning correlation, shadow reads, rehearsed rollback, separately authorized operator activation. HQ preflight should not stop general CRM foundational work.

**Strict acceptance:** one small slice to Codex code review + Argon UI review + actual HTTP E2E + tests with evidence; failure keeps Jira issue open. No completed ticket without inspected proof. UI can't directly call APIs from Views; use module MVVM and shared typed service contracts.

**Branch safety:** never reset/prune worktrees, merge branches, push, open PRs or change the superproject gitlinks without explicit authorization; log starting and ending SHA, dirty files and submodule status. Particularly safeguard any parallel Party/Shared Foundations work.

## What the approval does NOT authorize

Not an unrestricted command to implement all existing tickets, create/merge PRs, run production DB operations, launch customer-facing features, make unscheduled Jira changes, or publish the release. It authorizes the documented P0 policy baseline and the preparation/review work needed to turn it into executable, tested slice briefs.
