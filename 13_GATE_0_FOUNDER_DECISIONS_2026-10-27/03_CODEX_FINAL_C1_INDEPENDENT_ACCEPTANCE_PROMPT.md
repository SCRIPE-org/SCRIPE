# MASTER PROMPT — CODEX FINAL C1 CONTRACT GATE
## SCRIPE CRM | Independent, Targeted Release Candidate Review (after Argon Goal 03)

Act as SCRIPE Senior Backend Architect + Security Reviewer. **This is NOT another broad discovery cycle and NOT an implementation request.** Argon has completed R2 reconciliation, and the founder confirmed D1–D6 `B/B/B/B/B/C` and PD-1–PD-6 as documented in `SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/01_FOUNDER_DECISION_RECORD.md`.

### Required material
- Root `AGENTS.md`, `.agents/rules/*`, local Backend and Frontend architecture guidance.
- Founder Decision Record and `05_CRM_C1_RELEASE_CANDIDATE.md` from Argon Goal 03.
- Existing Argon R2 contract and dependencies under `11_GOAL_01_ARGON_DISCOVERY/`.
- Codex Goal 02 independent evidence and blockers under `12_GOAL_02_CODEX_INDEPENDENT_REVIEW/`.
- Argon Goal 03 Jira evidence, corrected Gate 0/HQ cutover split, backend foundation issue and final mapping.
- Re-check only actual source paths that materially support or contradict the proposed C1; use current HEAD/worktree facts, not historical assumptions.

### Audit scope
1. **Decision fidelity:** every D/PD signed owner choice appears in C1 without added/unapproved constraints (Party optional at create, mandatory before Proposal/Won/customer-bound handoff; 5 active stages, Won/Lost terminal; outcome kinds HQ-only).
2. **Contracts:** endpoint/permission/DTO/error/naming/ID encryption/versioning/idempotency are internally singular, compilable with SCRIPE conventions, and sufficient for independent frontend execution.
3. **Boundary safety:** CRM cannot directly mutate Party/WorkManagement/Communication/Entitlements/ControlPlane; actor+purpose FLS for Party; separate Party contact and relationship commits safely retryable; no shared DbContext transactions; no phantom existing facades.
4. **Tenancy/security:** fail closed when tenant context absent; `TenantId` non-null; soft-delete explicit on direct queries; object/team ACL before count/aggregation/export; platform-only HQ routes checked at controller+application+receiver; admin/cache cases.
5. **Lifecycle invariants:** skip/backward override never bypasses mandatory Party or ACL; stage edit/retirement preserves history; close/reopen idempotency and active/succeeded HQ fulfillment restrictions; no auto provisioning on Won.
6. **Persistence/provider:** validate adopted `BaseDbContext`, Outbox/Inbox ADR, per-provider EF migration plan, approved disposable PostgreSQL DB test plan; report SQLServer/Oracle engine runs honestly.
7. **Legacy:** read-only inventory path, Converted != guaranteed provisioned, Closed != Lost, custom fields / activities / communications / PII retention; one writer at a time and reversible feature flag / proper durable receiver.
8. **Frontend/visual:** paths and layers preserve module MVVM + shared tokens/components; Figma nodes are visual not policy; real API/RTL/accessibility/drag recovery acceptance mapped.
9. **Execution readiness:** no Jira fake key, actual backend foundation owner, correct Gate 0 vs HQ cutover split, safety of any planned Sprints on shared board.

### Outputs and verdict
Create documentation only within `SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/`:
- `11_CODEX_FINAL_C1_REVIEW_VERDICT.md`
- `12_CODEX_CONTRACT_TEST_AND_RISK_MATRIX.md`

Return one verdict among `C1_APPROVABLE` or `C1_BLOCKED` (with a *smallest possible* specific patch list). Discriminate blocker / non-blocker / future scope. **Do not rewrite Argon's full planning universe; do not self-approve or freeze on behalf of the founder.** A sign-off request can follow after actual acceptance evidence.

### Safety
No application code, Jira/Figma writes, DB operations, migrations, Git resets/worktree changes/commits, or implementation. Stop with report. Do not ask for signatures on D/PD already confirmed in the founder record; raise only concrete uncovered decisions if technically unavoidable.
