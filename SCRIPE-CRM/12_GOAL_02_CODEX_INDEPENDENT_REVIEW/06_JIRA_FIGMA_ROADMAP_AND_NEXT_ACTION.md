# Jira, Figma, Roadmap, and Next Action

## Evidence status

| Source | Status | What can be concluded |
|---|---|---|
| Figma file `Rs52a0iYvSDRIXwFFxb8ug` | `MCP_VERIFIED` (read-only metadata) | Metadata lists “01 — CRM • Production Visual Screens,” “03 — CRM • Forms, Dialogs & Critical States,” and related pages. Node `8:2` is explicitly “Opportunities • Six-stage Kanban”; its visible stage frames include Discovery, Qualified, Proposal, Negotiation, Verbal Commit and Closed Won. This is a visual prototype, not approval of API, lifecycle or permissions. |
| Jira `https://scripe.atlassian.net`, SCRIPE-723–747 | `NOT_VERIFIED` in this review | The only connected Atlassian cloud returned `https://mmc-dev-team.atlassian.net`. The task expressly prohibits using another site, so no Jira API was called for issues, board 100, sprints, release or FixVersion. |
| Local Jira snapshot | `VERIFIED_SOURCE` as a checked-out file, not live Jira | `R3_READ_FIRST/04_JIRA/JIRA_ISSUE_CATALOG_LAST_VERIFIED.csv` labels issue entries `UNVERIFIED_AS_OF_2026-10-26`; `JIRA_DEPENDENCIES_2026-10-09.csv` marks edges stale. `SPRINT_PLAN_PROPOSED.md:1-3` says its sprint plan is proposed and Jira access/state is not verified. |

## Jira planning corrections

- Treat **SCRIPE-733A as a placeholder proposal only**. If owner approves a new Jira issue, let Jira allocate the real key; no `733A` issue is established by the local docs.
- Local planning says **SCRIPE-744 is frontend-only** and identifies a gap for the CRM backend three-project module/`CrmDbContext`/initial migration. That is a sensible ownership hypothesis but **not MCP-verified here**. Keep the UI work in 744 only if live issue confirms it; assign backend foundation to an approved backend-owned issue or explicit sub-scope of SCRIPE-733.
- Goal 01 references issue ranges inconsistently: some files say 723–747, others report 728–752. Confirm actual scope before using either range.
- Local sprint plan is a sequencing proposal. Its actual zero-sprint claim is not current live evidence for this review. Do not use proposed Sprint 0–5 as commitments.
- FixVersion “CRM P0 — Planned (Gated)” and board 100 status need live verification on the correct Jira cloud. No changes were made.

## Smallest corrected slice order and ownership proposal

This is sequencing guidance, not a ticket edit or authorization:

1. **Owner/product decisions:** sign D1–D6 and the stage/close/Party-lifecycle questions. Keep owner as decision-maker.
2. **Party P1 seam:** PartyKernel owners finalize bounded read/search/FLS and Party write/idempotency behavior with failure tests. Party P1 is a dependency in RC2, not proof that `ICrmParty*` already exists.
3. **Backend CRM foundation:** backend owner delivers the three projects, CRM DbContext/schema, tenant/soft-delete strategy, outbox/inbox according to the accepted ADR, DI/permissions and provider-portable baseline migration. Track in an actually approved Jira issue.
4. **Frontend foundation:** frontend owner delivers CRM submodule shell, repository/service/viewmodel seams, shared `@core/ui/*`, tokens and EN/AR/RTL locales. Keep separate from backend ownership.
5. **First tenant Lead slice:** one bounded vertical flow with source/idempotency, owner/team ACL after D4 signoff, Party references without copied master data, append-only activity and follow-up integration after D5 signoff.
6. **Opportunity lifecycle:** only after C1 and stage/close decisions; server contract and security tests precede Kanban UI. Won must not provision.
7. **Accounts/contacts, tasks/messages, HQ fulfillment and legacy migration:** sequence each behind its owning Party/WorkManagement/Communication/Control Plane contracts and data gates. Keep Platform Sales as sole writer until cutover approval.

DoR should include signed decisions, backend foundation owner, approved contracts, tenant/FLS tests, migration generation/runtime plan, translations and design acceptance. DoD should require API/DTO/version/error/idempotency agreement, negative cross-tenant/FLS tests, accessibility/keyboard/RTL review, provider gate evidence, rollback notes and updated source evidence. Jira statuses and existing owners are not current here.

## Exact next action

Give Argon [07_ARGON_R2_CORRECTION_REQUEST.md](07_ARGON_R2_CORRECTION_REQUEST.md) and request only the bounded reconciliation. Then reconnect/select the SCRIPE Atlassian account and repeat the read-only issue/board/release check; do not query `mmc-dev-team`. Present the corrected package to the founder for decisions. Stop before implementation until the owner choices, Party P1 contract, C1 review and actual Jira ownership are established.
