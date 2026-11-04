# GOAL 01 — R1 Correction Report (Historical Pre-Codex Gate — Superseded by R2)

> [!WARNING]
> **SUPERSEDED BY [`GOAL01_R2_FINAL_RECONCILIATION_REPORT.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/GOAL01_R2_FINAL_RECONCILIATION_REPORT.md) (`2026-10-27`).**  
> Following Codex's Goal 02 Independent Review ([`SCRIPE-CRM/12_GOAL_02_CODEX_INDEPENDENT_REVIEW/`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/12_GOAL_02_CODEX_INDEPENDENT_REVIEW/00_CODEX_GOAL02_EXECUTIVE_VERDICT.md)), this historical R1 report was reconciled on `2026-10-27` to eliminate stale header dates, broken module paths, invented Jira placeholder keys, and R1 over-corrections on Opportunity–Party linkage and stage/permission naming. Refer to [`GOAL01_R2_FINAL_RECONCILIATION_REPORT.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/GOAL01_R2_FINAL_RECONCILIATION_REPORT.md) and [`10_SOURCE_RECONCILIATION_ERRATA_AND_BLOCKERS.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/10_SOURCE_RECONCILIATION_ERRATA_AND_BLOCKERS.md) as the authoritative Goal 01 baseline.

> **Report ID**: `GOAL01-R1-CORRECTION-REPORT` (Historical Archive, Reconciled `2026-10-27`)  
> **Role**: Argon — Lead Solution Architect, Product Design Reviewer & Execution Planning Coordinator  
> **Scope**: Bounded R1 Corrective Review Pass across `SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/` and `implementation_plan.md` (Read-Only / Documentation-Only — Zero Code, Schema, Database, Jira, or Git Mutations).  
> **R2 Superseded Verdict**: **`READY FOR FOUNDER DECISIONS AND FINAL C1 REVIEW` — `BLOCKED, NOT IMPLEMENTATION-READY`**

---

## 1. Historical R1 Summary (With R2 Reconciliations Applied)

1. **Authoritative RC2 Founder Options (`D1`–`D6`) Reconciled Verbatim (`UNSIGNED` Preserved)**:
   - Cross-checked [`CRM_P0_DECISION_PACKAGE_RC2.md:9-25`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md#L9-L25) and [`RC2_SIX_DECISIONS_SIGNOFF.md:1-18`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/02_PRODUCT/RC2_SIX_DECISIONS_SIGNOFF.md#L1-L18):
     - **`D1/C`**: **Equal B2B/B2C** *(not separate B2C pipeline)*.
     - **`D2/C`**: **Direct only for managers** *(not freeform opportunity without Party)*. Note (`R2`): Per `RC2:107`, `Opportunity` has optional `LeadId`, optional `AccountId/PartyId`; when `PartyId` becomes required is tracked separately under **`PD-1` (`UNSIGNED`)**.
     - **`D4/A`, `D4/B`, `D4/C`**: **`D4/A` Private to owner**; **`D4/B` Owner + assigned team, with explicit manager grants**; **`D4/C` Tenant-wide by default**.
     - **`D6/A`, `D6/B`, `D6/C`**: **`D6/A` Model projects and delivery inside CRM**; **`D6/B` Create WorkManagement tasks as project**; **`D6/C` Typed handoff to delivery owner** (distinct from RC2 §B's 5 HQ `OutcomeKind`s).
2. **Jira `SCRIPE-744` vs. Backend CRM Foundation Ownership (`SCRIPE-723`–`SCRIPE-747`)**:
   - Verified via Argon live MCP (`2026-10-27`, `https://scripe.atlassian.net`) that all 25 issues (`SCRIPE-723`–`SCRIPE-747`) are in `Backlog` with `0` sprints on `boardId: 100` (`SCRIPE Dev`), and [`SPRINT_PLAN_PROPOSED.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/04_JIRA/SPRINT_PLAN_PROPOSED.md) is planning only.
   - Kept `SCRIPE-744` strictly frontend-only (`antigravity-frontend`) and recommended one dedicated Backend CRM Foundation Jira task (`codex-backend`, **key allocated by Jira upon owner approval—no invented key**).
3. **PartyKernel Per-Command Atomicity & CRM Integration Boundary**:
   - Separated compiled interfaces ([`IPartyReader.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IPartyReader.cs), `IEntityLookupRegistry`, `IEntityTypeRegistry`, `IEntityExistenceRegistry`) from `PROPOSED` C1 contracts (`ICrmPartyReadService`, `ICrmPartyWriteFacade`).
   - Prohibited cross-`DbContext` transactions and direct CRM writes to `party.*` tables; narrowed atomicity in `R2` to [`CreatePersonCommandHandler.cs:91-130`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePerson/CreatePersonCommandHandler.cs#L91-L130) and [`CreateOrganizationCommandHandler.cs:90-126`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreateOrganization/CreateOrganizationCommandHandler.cs#L90-L126) vs. separate `CreateContactPointCommandHandler` and receiptless `CreatePartyRelationshipCommandHandler`.
4. **Call-Site Security Classifications (Zero Broad Core Changes)**:
   - [`BaseDbContext.cs:151-154, 451-483`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L151-L154), [`PartyReader.cs:25-37`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/CrossModule/PartyReader.cs#L25-L37), and [`PermissionAuthorizationHandler.cs:55-85`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs#L55-L85) ([`AdminSecurityService.cs:41`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/AdminSecurityService.cs#L41)) classified with call-site evidence and targeted CRM controls.
5. **Stages, Terminal Outcomes, Permissions & Provider Verification (`R2` Reconciled)**:
   - Aligned on RC2's **5 active `StageKey`s** (`default.discovery`, `default.qualification`, `default.solution_fit`, `default.proposal`, `default.negotiation`) + terminal `default.closed_won` / `default.closed_lost` outcomes (`RC2:74-78`), canonical route `POST /api/v1/crm/opportunities/{id}/stage`, and permissions `crm.opportunities.stage` / `crm.opportunities.stage.override` (`RC2:78,122`), with detailed product rules tracked under `PD-1`–`PD-6` (`UNSIGNED`).
   - Aligned database verification with [`shared-foundations-generation.md:23`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/shared-foundations-generation.md#L23): disposable **PostgreSQL** primary integration gate; `SqlServer` and `Oracle` reviewed separately and marked `NOT_VERIFIED` when not executed.

---

## 2. Authoritative Checksums & Deliverables Pointer

For current (`R2`) file sizes, SHA-256 checksums, resolved vs. unresolved disagreements, the complete Founder Decision Package, and the unified C1 Contract Baseline, see **[`GOAL01_R2_FINAL_RECONCILIATION_REPORT.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/GOAL01_R2_FINAL_RECONCILIATION_REPORT.md)**.
