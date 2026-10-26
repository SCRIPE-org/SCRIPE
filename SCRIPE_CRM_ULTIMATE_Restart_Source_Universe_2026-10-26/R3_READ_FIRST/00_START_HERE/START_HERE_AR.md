# SCRIPE CRM — Restart & Execution Master Pack R3

**Date:** 2026-10-26 (Africa/Cairo)  
**Purpose:** Reboot from original context AND the Oct-9 Jira hardening plan without pretending to know current code / Jira / Party release state.  
**Release:** `CRM P0 — Planned (Gated)` — never equate a planning version with a deployable build.

## اهم معلومة قبل اي كود
الـPack ده **مرجع بدء وتنفيذ مش شهادة Production Readiness**. أهم حاجة تحافظ على قرارات SCRIPE المعتمدة، وتقفل الـGates: Founder six P0 choices, actual local repository inspection, Party P1 runtime acceptance, shared API C1 contract freeze, safe Platform Sales migration preflight.

## Reconnection limitation — FACT
On 2026-10-26 the Atlassian connector lists only `https://mmc-dev-team.atlassian.net`, **not** SCRIPE Jira. A direct read of `SCRIPE-747` from `https://scripe.atlassian.net` was denied: cloud ID not explicitly granted. No current Jira/sprint/scope/status claim can be confirmed. **Never create SCRIPE work items in MMC workspace.** Reconnect/grant SCRIPE Atlassian and audit board/sprints/version/issues before applying planned changes.

## Recovered vs reconstructed
- Old chat/design archive **exact original recovered byte-for-byte** as provided: `SCRIPE_CRM_Complete_Chat_Figma_Context_Handoff_2026-10-08 (1).zip` (included in ULTIMATE bundle).
- Another docs reference archive `docs.zip` and root brand/strategy files are included as **historical references** in ULTIMATE.
- The previously claimed `SCRIPE_CRM_Execution_Source_Pack_R2_2026-10-09.zip` is **not available in this runtime**. This R3 package **reconstructs the known planning content**, it is not a byte-identical recovered R2.
- Jira snapshot comes from verified Oct-9 actions in this conversation: 25 issues SCRIPE-723…747 (7 epics, 13 stories, 5 tasks), 42 `Blocks` relationships, no cycles, version planned gated, all Backlog. It is **NOT verified current**.
- Current Figma must be inspected via MCP; its node IDs and prototype outcomes are *historical chat evidence*, not current code/product approval.

## Read order and who reads it
1. `00_START_HERE/STATUS_AND_DECISION_GATES.md` + `01_GOVERNANCE/SOURCE_PRECEDENCE.md`.
2. `02_PRODUCT/PRODUCT_SCOPE_P0_AND_FUTURE.md` + `02_PRODUCT/RC2_SIX_DECISIONS_SIGNOFF.md`.
3. `03_ARCHITECTURE/BOUNDARIES_AND_NONNEGOTIABLES.md` and `03_ARCHITECTURE/CONTRACT_FREEZE_TEMPLATE.md`.
4. `04_JIRA/JIRA_ISSUES_AND_DEPENDENCIES.md` + `04_JIRA/SPRINT_PLAN_PROPOSED.md`.
5. `05_DESIGN/FIGMA_TO_IMPLEMENTATION.md`.
6. `06_DELIVERY/SLICE_PLAYBOOK.md` + `06_DELIVERY/ACCEPTANCE_TEST_MATRIX.md`.
7. `07_AGENTS/PROMPT_CODEX_GATE0.md`, `07_AGENTS/PROMPT_ANTIGRAVITY_GATE0.md` (run in parallel).
8. After evidence and owner approval only: `07_AGENTS/PROMPT_SHARED_CONTRACT_FREEZE.md`, then per-slice implementation prompt (NOT global blind implementation).
9. The original ZIP `LEGACY_ORIGINAL/` in ULTIMATE for verbatim historical records and images.

## The safe answer to “Is it fully ready?”
Planning artifacts: **ready to initiate Gate 0**. Implementing all modules: **NOT YET authorized**, pending decisions, local architecture evidence, Party P1 verification and contract freeze. Starting after Party closes is only safe if Party closure includes the actual CRM integration acceptance matrix, not merely a green CI result or a task status.

## Agent access
Figma: https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug  
Jira (once correctly connected): https://scripe.atlassian.net/browse/SCRIPE-723  
GitHub: https://github.com/SCRIPE-org/SCRIPE-Backend and https://github.com/SCRIPE-org/SCRIPE-Frontend; inspect current *local* state, branch/submodules/AGENTS.md first. Do not assert connector access from a URL.
