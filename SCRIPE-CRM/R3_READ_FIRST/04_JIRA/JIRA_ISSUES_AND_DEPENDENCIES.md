# Jira Map / Last Verified October 9 (NOT VERIFIED October 26)

**Site:** https://scripe.atlassian.net — **do not** use MMC workspace. 
**Version:** `CRM P0 — Planned (Gated)` (unreleased, no committed release date in last evidence).  
**Last observation:** 25 issues, 7 Epics + 13 Stories + 5 Tasks; all Backlog; 42 unique `Blocks` directed edges, DAG with zero missing targets; links added to Figma for SCRIPE-738, -744, -746.  
**Today:** SCRIPE Jira connector not granted. Query it after reconnection; do not trust this snapshot as live current state.

## Epic ownership
SCRIPE-723 Governance/baseline/contracts (730/731); 724 Party-backed Leads (732/733/734); 725 Accounts/Contacts (735/736); 726 Opportunities/Stages (737/738/746); 727 Activities/Communications (739/740); 728 HQ Fulfillment/Migration (741/742/743); 729 Frontend/Reporting/QA (744/745/747).

## Ticket inventory
| Jira key | Story/Task | Primary owner stream | Stage |
|---|---|---|---|
| 730 | sign six RC2 choices | Founder | G0 |
| 731 | local as-built, source and contract freeze | Codex + Antigravity | C0/C1 |
| 732 | Party P1 atomic create/search/summary evidence | Party owner + Codex | P1 |
| 733 | Lead intake/list/search/idempotency & UI | Codex + Antigravity | Slice 1 |
| 734 | Lead qualification, Party candidate/relation | Codex + Antigravity | Slice 1 |
| 735 | Party-backed Account 360 | Codex + Antigravity | Slice 3 |
| 736 | Contacts directory, relation context | Codex + Antigravity | Slice 3 |
| 737 | Opportunity create/stage/close | Codex + Antigravity | Slice 2 |
| 738 | Kanban drag/drop + keyboard/RTL | Antigravity (server-policy contract Codex) | Slice 2 |
| 739 | Sales activity & WorkManagement follow-up | Codex + Antigravity | Slice 3 |
| 740 | Manual Communication send canonical status | Codex + Antigravity | Slice 3 |
| 741 | read-only Platform Sales inventory | Codex | G0/L0 |
| 742 | safe legacy cutover/backfill | Codex + Antigravity | Slice 4/Gated |
| 743 | HQ Control Plane/Delivery typed handoff | Codex | Slice 4/Gated |
| 744 | frontend shell, Figma MCP, typed API UX and shared UI | Antigravity | Foundation + slices |
| 745 | scoped reporting | Codex + Antigravity | Slice 5 |
| 746 | tenant pipeline/stage administration | Codex + Antigravity | Slice 2 |
| 747 | independent security/E2E/release acceptance | Reviewer + all owners | Final gate |

**Scope clarifications:** 744 is a reusable frontend foundation **not** permission to implement a UI mock without backend; 747 independent final QA; 746 not silently covered by 737. Tenant Platform Sales deletion is not a one-line story.

## Last Verified Dependency Edges
See `JIRA_DEPENDENCIES_2026-10-09.csv` for complete 42 edges. Example: 730→733/737/739/743/746; 731→733/735/737/739/740/744/745/746/742; 732→733/734/735/736; 733→734; 737→738/743/745/746; 741→742; 743→742; all of 730–746 → 747.

## Post-reconnection audit
Search `project = SCRIPE AND labels = crm-p0 ORDER BY key ASC` and inspect work types, statuses, parents, fixVersions, links, history, acceptance, board and sprints. Before creating **any** sprint, enumerate existing boards (id, sprint support, target filter), all future/active/closed sprints, incomplete sprint work, and whether the same sprint name already exists. Never schedule a gated story as underway. Confirm there are no newer tickets/decisions since Oct 9. Restore missing links idempotently only after owner authorization and current-state comparison.
