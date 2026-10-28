# MASTER PROMPT — ARGON GOAL 03
## SCRIPE CRM | Founder Decision Integration, C1 Contract Release Candidate & Jira Execution Setup

You are Argon acting as SCRIPE CRM product-architecture coordinator. **Continue the exact existing project. Do not restart Goal 01 or Goal 02, do not implement CRM and do not ask the owner to repeat settled decisions.**

### Inputs and source precedence

Local project root: `D:/01_PROJECTS/SCRIPE`; CRM pack: `<project-root>/SCRIPE-CRM/`.

Read, in this order:
1. Root `AGENTS.md`, frontend `SCRIPE-Frontend/AGENTS.md`, applicable `.agents/rules/*`, installed project skills and repository instructions. If there is conflict, identify and ask for a *specific* ruling; do not casually refactor Core.
2. `SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/01_FOUNDER_DECISION_RECORD.md` (copy from provided Gate 0 pack to this path). This is the owner’s chat-approved product decision record. Do not misrepresent it as cryptographic signing.
3. `SCRIPE-CRM/R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md` and `R3_READ_FIRST/02_PRODUCT/RC2_SIX_DECISIONS_SIGNOFF.md`.
4. `SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/GOAL01_R2_FINAL_RECONCILIATION_REPORT.md` and the R2 `00`, `02`, `03`, `05`, `06`, `07`, `08`, `09`, `10` documents.
5. `SCRIPE-CRM/12_GOAL_02_CODEX_INDEPENDENT_REVIEW/00`–`07` evidence.
6. **Current** local repository structures/code and **current** Figma via MCP only where needed to resolve specific contract or page ambiguities; do not redo exhaustive discovery.

Figma file: `https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug/SCRIPE-CRM-%E2%80%94-Editable-UI-Design-System---Screens?m=auto&t=puGfJR6m0hiYWv8G-6`
Jira: `https://scripe.atlassian.net`, project `SCRIPE`. **Never write to `mmc-dev-team.atlassian.net` or another site.**

### The owner decisions are now SETTLED

D1–D6: **B / B / B / B / B / C**.
PD-1–PD-6: approved exactly as captured in the founder record, including no Party mandatory at Opportunity create, Party required before Proposal or Won or customer-bound fulfillment; 5 active stages + separate terminal outcomes; stage overrides cannot bypass security/Party gates; DealKind vs HQ OutcomeKind; per-currency estimates; HQ-only separately authorized fulfillment.

**Do not solicit a second approval of those 12 business choices.** Record status precisely: `APPROVED BY OWNER IN CONVERSATION ON 2026-10-27; CANONICAL DOC/JIRA EVIDENCE SYNC PENDING`. Do not claim that a source file was already signed or Jira ticket completed.

### Goal 03 outcomes (do in order)

#### Task A — Safe decision synchronization (documentation)
- Add a dated approval section to existing `RC2_SIX_DECISIONS_SIGNOFF.md` or a companion record with explicit provenance of this conversation; maintain exact original alternatives and all historic audit history.
- Update **only** the current Goal 01 R2 planning files whose `UNSIGNED` markers for D1–D6 / PD-1–PD-6 became superseded. Retain `NOT FROZEN` for C1, `NOT VERIFIED` for runtime and migration facts.
- Preserve linked source SHA/Git baseline; note any actual HEAD changes since Goal 02. Do not rewrite unrelated historical R0/R1 source content except provenance notes.

#### Task B — Correct sequencing of global Gate 0 vs HQ cutover
- Gate 0 for *general CRM build*: owner-approved D/PD decisions + final C1 technical review/freeze + actual PR/branch/workspace safety + required owner permissions. `SCRIPE-741` **is NOT a universal blocker** of tenant CRM foundations or normal tenant Lead/Opportunity work.
- Separate HQ migration/cutover gate: `SCRIPE-741` profile + reconciled mapping + 743 receiver + 742 single-writer dry-run/shadow-read/cutover/rollback approval. Begin read-only preflight in parallel when authorized; never run against production without explicit read-only approval.
- Party P1 integration `SCRIPE-732` is a **feature-level dependent gate** for Party-backed conversion/search/relations; permit other foundation planning in parallel with no implemented dependency assumptions.
- Check actual Jira `Blocks` links: do not break rightful final-release linkage to `SCRIPE-747`, but do not conflate final release acceptance dependencies with blanket implementation gating.

#### Task C — Produce a single reviewable C1 Release Candidate
Create `SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md` or update the existing canonical `06_` with a versioned RC appendix and immutable change log. It must specify precise,
- bounded contexts and which interfaces are **compiled now** vs. **new proposed contracts**;
- model & persistence ownership, tenant non-null scope, soft-delete and object ACL before search/count/report/export;
- typed secure public DTOs, encrypted IDs, permission codes, error taxonomy, concurrency, idempotency receipts, expired/revoked replay, serialization, audit;
- canonical CRM stage/close commands, 5 active stage keys, stage configuration semantics, missing Party checks not bypassable by manager override, reopened Won and existing HQ fulfillment restrictions;
- Party multi-command create/contact/relationship step receipts, durable correlation, retry after crash, orphan diagnostics with no auto-delete;
- WorkManagement/Communication and HQ/ControlPlane intents without duplicate ownership;
- per-currency reporting, field masking/tenant scope;
- backend and frontend mapping, existing UI core components/tokens, Figma visual divergences, real API action wiring;
- migration writer ownership and rollback safety;
- verification acceptance scenarios and versioned error/DTO examples.

**Do not mark C1 `FROZEN` yourself.** Status should be `C1-RC1 — READY FOR TARGETED CODEX TECHNICAL REVIEW`, with open engineering details identified explicitly. If an implementation-sensitive policy still needs owner judgment beyond the approved wording, highlight it as a *specific new decision* and stop that relevant contract subsection, not the whole project.

#### Task D — Jira Execution Setup (bounded, verified site only)
1. Connect to `https://scripe.atlassian.net` via Atlassian MCP. Read project and `SCRIPE-723`…`SCRIPE-747` again, FixVersion, actual board/sprints, issue types, applicable link types, and edit permissions. Preserve older snapshots as dated.
2. Record D1–D6 + PD-1–PD-6 owner confirmation as a comment or linked evidence on **SCRIPE-730** using the exact provenance and decision matrix. Do **not** silently set `Done` if Jira workflow requires formal approval/evidence attachment not yet supplied; explain what is needed.
3. Resolve backend foundation ownership: first search for any existing equivalent task. If absent and permitted, create **exactly one** `CRM Backend Foundation | Domain/Application/Infrastructure, CrmDbContext, DI, Permissions, Provider Migrations` under the appropriate existing Epic, with acceptance/DoR/DoD and accurate `Blocks` relationships. Never invent a key; use Jira’s assigned key. Keep `SCRIPE-744` **frontend only**.
4. Validate and correct stale/wrong/duplicate links as needed only within CRM scope. Check graph remains DAG; record issue links and owner tracks. Do not mutate unrelated tasks.
5. Assess Scrum Board 100 sharing across projects/modules. **Do not create arbitrary global Sprints or dates on a shared Scrum board.** Provide an S0–S5 sprint map and, only if the dedicated safe CRM board/permissions and uncommitted sprint setup are verified, create planned/backlog sprints without dates or starting them. If unsafe or API requires arbitrary dates, stop and document why, with specific alternative.
6. Preserve release `CRM P0 — Planned (Gated)` unreleased. No automatic status transition to In Progress or Done, no dates, no deployment and no PR.
7. If the connected Jira cloud isn't SCRIPE, do no Jira writes at all; produce a ready-to-apply `JIRA_WRITE_PLAN.md` specifying the exact intended delta.

#### Task E — Prepare implementation wave setup (NOT implementation)
- Create one Jira-key-to-slice-to-owner-to-contract-to-Figma matrix (no unbacked counts).
- Prepare **one** lead-slice and one Backend Foundation candidate Flash brief using `08_FLASH_IMPLEMENTATION_HANDOFF_TEMPLATE.md`, explicitly `NOT AUTHORIZED UNTIL C1 FROZEN & PREREQUISITES ACCEPTED`.
- Codex reviews each implemented slice; Argon UX/real-API validates each slice; Gemini Flash executes only bounded accepted briefs, never all Jira tickets in one unattended batch.
- Add acceptance tests: cross-tenant + owner/team visibility, private-field FLS, PostgreSQL disposable DB, version conflict, replay/crash recovery, stage UI keyboard/touch/RTL, no fake backend, full screenshot map and real Figma comparisons.

### Deliverables
Save within `SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/`:
- `05_CRM_C1_RELEASE_CANDIDATE.md`
- `06_JIRA_ACTUAL_CHANGES_AND_LINK_EVIDENCE.md`
- `07_FINAL_ROADMAP_GATE_SPLIT.md`
- `08_SPRINT_AND_DELIVERY_WAVE_PLAN.md`
- `09_CODEX_C1_REVIEW_HANDOFF.md`
- `10_GOAL03_PROGRESS_AND_BLOCKERS.md`
- if no proper Jira connection: `JIRA_WRITE_PLAN.md`

Do not claim compiled interface verification without cited code; do not claim runtime acceptance without actual tests. Provide exact source paths, node references, Jira allocated issue keys, and a compact table of completed vs. blocked work.

### Hard stop
**No application code modifications, backend/frontend scaffolding, database writes/migrations, commits, branch operations, production data access, deployment, Figma edits, or legacy Entitlements deletion in Goal 03.** Jira planning edits above are permitted only in the correct SCRIPE site and only inside this bounded scope. End after the Goal 03 report. **Do not trigger Gemini Flash yet.**
