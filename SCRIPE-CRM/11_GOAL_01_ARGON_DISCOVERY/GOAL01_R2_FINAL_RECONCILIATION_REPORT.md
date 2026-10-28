# GOAL 01 — R2 Final Reconciliation Report (`Post-Codex Goal 02 Gate`)

> **Report ID**: `GOAL01-R2-FINAL-RECONCILIATION-REPORT`  
> **Date**: `2026-10-27`  
> **Role**: Argon — Lead Solution Architect, Product Design Reviewer & Execution Planning Coordinator  
> **Scope**: Bounded R2 Final Reconciliation Pass across [`SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/00_GOAL_STATUS_AND_EXECUTIVE_DECISIONS.md) and [`implementation_plan.md`](file:///C:/Users/seifmoustafa/.gemini/antigravity/brain/212c07e4-99f2-4bf6-b695-0289fae2a79f/implementation_plan.md) incorporating Codex Goal 02 Independent Review ([`SCRIPE-CRM/12_GOAL_02_CODEX_INDEPENDENT_REVIEW/00`–`07`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/12_GOAL_02_CODEX_INDEPENDENT_REVIEW/00_CODEX_GOAL02_EXECUTIVE_VERDICT.md)).  
> **Execution Discipline**: **Read-Only / Documentation-Only** — Zero application code changes, zero database migrations, zero Jira mutations, zero Figma edits, and zero Git commits/branch switches.  
> **Final Package Status**: **`R2 RECONCILED + GOAL 03 OWNER DECISIONS SYNCED (2026-10-27); C1-RC1 READY FOR TARGETED CODEX TECHNICAL REVIEW` — `C1 NOT FROZEN / NOT IMPLEMENTATION-READY`**
> *(Goal 03 Update `2026-10-27`: `D1`–`D6` = `B/B/B/B/B/C` and `PD-1`–`PD-6` were approved by the owner in conversation per [`01_FOUNDER_DECISION_RECORD.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/01_FOUNDER_DECISION_RECORD.md) and synced to [`RC2_SIX_DECISIONS_SIGNOFF.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/02_PRODUCT/RC2_SIX_DECISIONS_SIGNOFF.md) and `SCRIPE-730` comment `10548`; Backend Foundation task allocated as **`SCRIPE-748`**; C1 Release Candidate published at [`05_CRM_C1_RELEASE_CANDIDATE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md). Sections below preserve the R2 reconciliation record alongside Goal 03 status updates.)*

---

## Five-Tier Evidence Provenance Standard

| Label | Definition |
|---|---|
| **`VERIFIED_BY_ARGON_MCP`** | Verified live by Argon via connected MCP on `2026-10-27` (Atlassian Jira `https://scripe.atlassian.net`, `cloudId: 74a16902-07a7-43df-89a6-23a9ecf27432`; Figma `Rs52a0iYvSDRIXwFFxb8ug`). |
| **`VERIFIED_BY_CODEX`** | Verified independently by Codex during Goal 02 on `2026-10-27` (checked-out repositories, Git HEADs/gitlinks, RC2 source pack, and Figma MCP metadata). |
| **`VERIFIED_LOCAL_SOURCE`** | Verified directly against checked-out files in `SCRIPE-Backend`, `SCRIPE-Frontend`, `.agents/rules/`, `AGENTS.md`, and `SCRIPE-CRM/R3_READ_FIRST/`. |
| **`PROPOSED`** | Candidate C1 specification, recommended product defaults (`D1`–`D6`, `PD-1`–`PD-6`), roadmap sequencing, and Jira ownership recommendations awaiting owner approval. |
| **`NOT_VERIFIED`** | Not executed or not independently re-queried in that session/environment (Codex live check of `scripe.atlassian.net` when `mmc-dev-team.atlassian.net` was attached; live SQL Server/Oracle engines; live production `PlatformLead` data profile; CRM runtime builds/tests prior to implementation). |

---

## Deliverable 1 — Corrections Applied & Exact Source Evidence

| Codex Finding | Confirmed Issue in `R1` | `R2` Correction Applied | Exact Authoritative Source Evidence | Updated Files |
|---|---|---|---|---|
| **`B1` — Opportunity–Party Invariant** | `10_` (`ERR-D2`) and `implementation_plan.md` stated every Opportunity requires `CustomerPartyId`, contradicting `06_` (`optional AccountId/PartyId`). | Removed mandatory-at-creation claim; preserved `LeadId?`, `AccountId?`, `PartyId?` as optional (`Guid?`) in candidate C1 and surfaced **`PD-1` (`UNSIGNED`)** for when Party linkage becomes mandatory. | [`CRM_P0_DECISION_PACKAGE_RC2.md:107`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md#L107) (*"optional LeadId, optional AccountId/PartyId"*). | `00_`, `06_`, `07_`, `08_`, `09_`, `10_`, `GOAL01_R1_CORRECTION_REPORT.md`, `implementation_plan.md` |
| **`B2` — 5 Active Stages vs. Terminal Outcomes** | `10_`, `R1` report, and `implementation_plan.md` cited 6 default stages (`Qualification 20% .. ClosedWon 100%, ClosedLost 0%`) and Figma `#8:2` showed 6 columns. | Standardized all docs on RC2's **5 active `StageKey`s** (`default.discovery`, `default.qualification`, `default.solution_fit`, `default.proposal`, `default.negotiation`), terminal `default.closed_won` / `default.closed_lost` outcomes (never Kanban columns), optional probability metadata (`PD-2`), and `#8:2` subordinated per `#48:431`. | [`CRM_P0_DECISION_PACKAGE_RC2.md:74-78`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md#L74-L78); Figma `#48:431` (`VERIFIED_BY_ARGON_MCP` + `VERIFIED_BY_CODEX`). | `00_`, `02_`, `06_`, `07_`, `08_`, `09_`, `10_`, `GOAL01_R1_CORRECTION_REPORT.md`, `implementation_plan.md` |
| **`B3` — Stage Route & Permission Drift** | `02_` used `/move-stage`, `crm.opportunities.move_stage`, and `.view`; `10_` / `implementation_plan.md` used `crm:pipeline:override`. | Unified every document on `POST /api/v1/crm/opportunities/{id}/stage` (`{ targetStageKey, expectedRowVersion, reason? }`), `crm.opportunities.stage`, `crm.opportunities.stage.override`, `.read` across CRM permissions, and `crm.reports.export`. | [`CRM_P0_DECISION_PACKAGE_RC2.md:52,78,122`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md#L78). | `00_`, `02_`, `06_`, `07_`, `08_`, `09_`, `10_`, `GOAL01_R1_CORRECTION_REPORT.md`, `implementation_plan.md` |
| **`B4` & `B5` — PartyKernel Atomicity & Compiled vs. Proposed Seams** | `03_` / `10_` overstated single-UoW atomicity across contact points and relationships and had stale `Modules/Party/` paths in `10_`. | Narrowed atomicity to per-handler facts (`CreatePerson` and `CreateOrganization` commit Party + subtype + receipt in one `PartyKernelDbContext` UoW; `CreateContactPoint` is a separate save with receipt; `CreatePartyRelationship` is a separate save with **no** receipt today), separated compiled `IPartyReader` from `PROPOSED` `ICrmPartyReadService`/`ICrmPartyWriteFacade`, and added per-step receipts + crash/retry/orphan reconciliation. | [`CreatePersonCommandHandler.cs:91-130`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePerson/CreatePersonCommandHandler.cs#L91-L130), [`CreateOrganizationCommandHandler.cs:90-126`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreateOrganization/CreateOrganizationCommandHandler.cs#L90-L126), [`CreateContactPointCommandHandler.cs:40-115`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreateContactPoint/CreateContactPointCommandHandler.cs#L40-L115), [`CreatePartyRelationshipCommandHandler.cs:37-98`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePartyRelationship/CreatePartyRelationshipCommandHandler.cs#L37-L98), [`IPartyReader.cs:10-23`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IPartyReader.cs#L10-L23). | `00_`, `03_`, `06_`, `07_`, `08_`, `09_`, `10_`, `GOAL01_R1_CORRECTION_REPORT.md`, `implementation_plan.md` |
| **`B6` & `B7` — Jira Provenance, Key Range & Backend Ownership** | `10_` / `implementation_plan.md` mistyped `SCRIPE-728`..`SCRIPE-752` and invented `SCRIPE-733A` / `SCRIPE-748`; Codex could not re-query `scripe.atlassian.net` in Goal 02. | Restored canonical **`SCRIPE-723`–`SCRIPE-747` (25 issues)** everywhere, preserved Argon's `2026-10-27` live MCP evidence (`VERIFIED_BY_ARGON_MCP`) alongside Codex's `NOT_VERIFIED` session note, kept `SCRIPE-744` frontend-only, and removed all invented Jira keys (key allocated by Jira upon owner approval). | [`05_JIRA_LIVE_VS_R3_AND_SPRINT_READINESS.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/05_JIRA_LIVE_VS_R3_AND_SPRINT_READINESS.md), [`HARDENED_TICKETS_SUMMARY.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/04_JIRA/HARDENED_TICKETS_SUMMARY.md), [`06_JIRA_FIGMA_ROADMAP_AND_NEXT_ACTION.md:7-16`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/12_GOAL_02_CODEX_INDEPENDENT_REVIEW/06_JIRA_FIGMA_ROADMAP_AND_NEXT_ACTION.md#L7-L16). | `00_`, `05_`, `07_`, `08_`, `09_`, `10_`, `GOAL01_R1_CORRECTION_REPORT.md`, `implementation_plan.md` |
| **`B8` & `B9` — `BaseDbContext` Oracle Filter & `PlatformLead` Preflight** | Missing explicit citation of Oracle boolean query-filter comment and several legacy conversion/PII edge cases. | Cited `BaseDbContext.cs:151-154` directly and expanded `SCRIPE-741`/`743` preflight + reconciler rules (`Converted` null/undecryptable/missing/shared tenant refs, `DELETE` vs `close`, custom fields, PII/FLS retention, operation-key reconciler). | [`BaseDbContext.cs:151-154`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L151-L154), [`LeadsController.cs:347-357`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Entitlements/LeadsController.cs#L347-L357), [`ConvertLeadToTenantCommandHandler.cs:106-193`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/ConvertLeadToTenant/ConvertLeadToTenantCommandHandler.cs#L106-L193). | `01_`, `04_`, `06_`, `07_`, `08_`, `09_`, `10_` |
| **`B10` — Dates, Paths & Git HEAD Provenance** | `10_`, `R1` report, and `implementation_plan.md` had stale `2026-04-17` date and wrong paths (`02_FIGMA_MCP_COMPLETE_DESIGN_AUDIT.md`, `08_JIRA_EXECUTION_MAP/`). | Standardized date to **`2026-10-27`**, corrected all file/R3 paths, and recorded root `Feature/CRM` HEAD `7e8a078afdf343fc641699aee254c122e0d27d19` + submodule gitlinks. | Local Git & filesystem (`VERIFIED_LOCAL_SOURCE` + `VERIFIED_BY_CODEX`). | `00_`, `01_`, `10_`, `GOAL01_R1_CORRECTION_REPORT.md`, `implementation_plan.md` |

---

## Deliverable 2 — Resolved vs. Unresolved Disagreements

### 2.1 Resolved Technical & Planning Disagreements (Zero Remaining Contradictions Between Argon & Codex)
1. **Opportunity–Party Schema (`RESOLVED`)**: `LeadId?`, `AccountId?`, and `PartyId?` are optional in the candidate C1 schema per `RC2:107`; lifecycle enforcement timing is cleanly delegated to owner decision `PD-1`.
2. **Stage Model & Kanban Governance (`RESOLVED`)**: RC2's 5 active `StageKey`s + 2 terminal outcomes govern; Figma `#8:2` (6 columns) and `#10:2` (4 pipelines) are explicitly subordinated per `#48:431`.
3. **API Routes & Permission Vocabulary (`RESOLVED`)**: `POST /api/v1/crm/opportunities/{id}/stage`, `crm.opportunities.stage`, `crm.opportunities.stage.override`, `crm.reports.export`, and `.read` suffixes are unified across all documents.
4. **PartyKernel Transaction & Recovery Semantics (`RESOLVED`)**: Per-handler atomicity is stated accurately against checked-out C# code; `CreatePartyRelationship` receipt gap and retry/orphan reconciliation are explicitly scoped into `SCRIPE-732`.
5. **Security Call-Site Classifications (`RESOLVED`)**: Argon and Codex agree zero broad Core refactors are needed on `BaseDbContext`, `PartyReader`, or `PermissionAuthorizationHandler`, provided CRM enforces module-level tenant/soft-delete/`D4` ACL filters, `ICrmPartyReadService` FLS, and HTTP authorization regression tests.
6. **Live Jira MCP Provenance (`RESOLVED`)**: Argon's `2026-10-27` `scripe.atlassian.net` results (`SCRIPE-723`–`SCRIPE-747`, `0` sprints on `boardId: 100`) are preserved as `VERIFIED_BY_ARGON_MCP`, while Codex's Goal 02 session limitation (`mmc-dev-team.atlassian.net` attached) is recorded transparently as `NOT_VERIFIED` in Codex's session.

### 2.2 Product & Operational Gate Updates (`Post-Goal 03 Sync — 2026-10-27`)
1. **Six RC2 Product Decisions (`D1`–`D6` — `APPROVED BY OWNER IN CONVERSATION ON 2026-10-27`)**: `B / B / B / B / B / C` (`01_FOUNDER_DECISION_RECORD.md`, `RC2_SIX_DECISIONS_SIGNOFF.md`, `SCRIPE-730` comment `10548`; `SCRIPE-730` remains in `Backlog`).
2. **Six Detailed Product Decisions (`PD-1`–`PD-6` — `APPROVED BY OWNER IN CONVERSATION ON 2026-10-27`)**: Synced into `05_CRM_C1_RELEASE_CANDIDATE.md`.
3. **Backend Foundation Jira Issue Creation (`RESOLVED — SCRIPE-748`)**: Created on `https://scripe.atlassian.net` (`id: 11718`, under `SCRIPE-723`) with 14 `Blocks` edges (`10777`–`10790`).
4. **C1 Technical Contract Freeze (`SCRIPE-731` — `NOT FROZEN`)**: `05_CRM_C1_RELEASE_CANDIDATE.md` is `C1-RC1 — READY FOR TARGETED CODEX TECHNICAL REVIEW` (including bounded item `ENG-OPEN-01`).
5. **Live `PlatformLead` Database Preflight (`SCRIPE-741` — `NOT_VERIFIED`, HQ Cutover Gate Only)**: Blocks `SCRIPE-742` and `SCRIPE-747` independently (`07_FINAL_ROADMAP_GATE_SPLIT.md`), **not** tenant CRM foundations (`SCRIPE-732`, `748`, `744`) or tenant Slices 2–6.

---

## Deliverable 3 — Concise Founder Decision Package (`APPROVED BY OWNER IN CONVERSATION ON 2026-10-27`)

Full tables live in [`00_GOAL_STATUS_AND_EXECUTIVE_DECISIONS.md` §3](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/00_GOAL_STATUS_AND_EXECUTIVE_DECISIONS.md#L51-L78) and [`01_FOUNDER_DECISION_RECORD.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/01_FOUNDER_DECISION_RECORD.md):

### Part A — Six Original RC2 Choices (`CRM_P0_DECISION_PACKAGE_RC2.md:9-25`)
- **`D1` (B2C & individual buyers)**: **`B` — B2B-first, support Person and Organization** — **`APPROVED IN CONVERSATION (2026-10-27)`**
- **`D2` (Direct opportunity creation)**: **`B` — Direct opportunity allowed** — **`APPROVED IN CONVERSATION (2026-10-27)`**
- **`D3` (Pipelines & stages)**: **`B` — One tenant-editable default pipeline** — **`APPROVED IN CONVERSATION (2026-10-27)`**
- **`D4` (Record ownership & visibility)**: **`B` — Owner + assigned team, with explicit manager grants** — **`APPROVED IN CONVERSATION (2026-10-27)`**
- **`D5` (Tasks & communications in P0)**: **`B` — CRM activity timeline + WorkManagement follow-up tasks + Communication send/delivery** — **`APPROVED IN CONVERSATION (2026-10-27)`**
- **`D6` (Bespoke project / services handoff)**: **`C` — Typed handoff to delivery owner** — **`APPROVED IN CONVERSATION (2026-10-27)`**

### Part B — Six Detailed Product Decisions (`PD-1`–`PD-6`)
- **`PD-1` (When Opportunity requires a Party)**: Optional at create/discovery (`RC2:107`), required before `default.proposal`, `Won`, or customer-bound fulfillment (never bypassable by stage override; never required on `Lost`). — **`APPROVED IN CONVERSATION (2026-10-27)`**
- **`PD-2` (Default stage keys, order & probabilities)**: `default.discovery` → `default.qualification` → `default.solution_fit` → `default.proposal` → `default.negotiation`, terminal `default.closed_won` / `default.closed_lost`, probabilities optional metadata. — **`APPROVED IN CONVERSATION (2026-10-27)`**
- **`PD-3` (Allowed transitions, override & reopen)**: Adjacent forward moves by default; skip/backward requires `crm.opportunities.stage.override` + `reason`; terminal reopen requires `crm.opportunities.reopen` + `reason` (blocked once HQ fulfillment is active/succeeded). — **`APPROVED IN CONVERSATION (2026-10-27)`**
- **`PD-4` (`Won`/`Lost` required facts & tenant vs HQ outcomes)**: `Lost` requires controlled `lossReasonCode`; `Won` requires `closeNotes` + standard `DealKind` in customer tenants, whereas SCRIPE HQ requires one of the 5 HQ `OutcomeKind`s + `approvalEvidenceRef`. — **`APPROVED IN CONVERSATION (2026-10-27)`**
- **`PD-5` (Currency behavior & aggregation)**: Explicit ISO 4217 `CurrencyCode` per Opportunity; group all P0 totals by `CurrencyCode` with zero silent cross-currency `SUM`; label all figures *Pipeline Estimates*. — **`APPROVED IN CONVERSATION (2026-10-27)`**
- **`PD-6` (HQ fulfillment permissions & handoff ownership)**: `PlatformOnly` `provider.sales.fulfillment.request` + active `HqTenantId` + independent target checks (`tenants.create`); queue `DeliveryEngagement` (`D6/C`), `PartnerEngagement`, and `OtherCommercialOutcome` for audited manual operator acceptance until target modules exist. — **`APPROVED IN CONVERSATION (2026-10-27)`**

---

## Deliverable 4 — Proposed C1 Contract Baseline Summary (`PROPOSED — NOT FROZEN`)

Canonical specification: **[`06_CRM_C1_CONTRACT_PROPOSAL_AND_DECISION_LOG.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/06_CRM_C1_CONTRACT_PROPOSAL_AND_DECISION_LOG.md)**:
1. **Domain & Schema**: `CRM.{Domain,Application,Infrastructure}`, schema `"crm"`, ADR-011 `IncludeOutboxInMigrations => true`, aggregates `CrmLead`, `CrmAccountPartyRef`, `CrmOpportunity` (optional `LeadId?`, `AccountId?`, `PartyId?`), `CrmPipeline`/`CrmPipelineStage`, `CrmOpportunityPartyRole`, append-only `CrmSalesActivity`, `CrmFulfillmentRequest`, `CrmLegacyOrigin`, and `CrmIdempotencyReceipt`.
2. **Tenancy, PBAC, ACL & FLS**: `ApplyTenantFilters(modelBuilder)` + non-null `TenantId` + explicit `.Where(x => x.TenantId == tenantId && !x.IsDeleted)` (`BaseDbContext.cs:151-154`) + pre-count/pre-aggregation `ICrmRecordVisibilityPolicy` (`D4`) + `IRestrictedFieldsResolver` FLS masking + non-enumerating `404`.
3. **API Routes, Permissions & DTOs**: Unified `/api/v1/crm/*` routes, `.read` permission convention, `POST /api/v1/crm/opportunities/{id}/stage` (`crm.opportunities.stage` + `crm.opportunities.stage.override`), `POST .../close` (`crm.opportunities.close`), `POST .../reopen` (`crm.opportunities.reopen`), and `POST /api/v1/crm/reports/export` (`crm.reports.export`).
4. **Encrypted IDs & Concurrency**: `IIdEncryptionService` on every route/DTO ID; Base64 `expectedRowVersion` returning `409 Conflict` (`crm.concurrency_conflict`).
5. **Durable Idempotency**: `(TenantId, OperationKey, IdempotencyKeyHash)` receipt in `CrmDbContext` UoW; replay reauthorization under current authority; `409` on payload mismatch.
6. **PartyKernel Integration**: Compiled `IPartyReader` kept untouched for internal tenant/existence check; `PROPOSED` `ICrmPartyReadService` + `ICrmPartyWriteFacade` (`SCRIPE-732`) with relationship idempotency receipt, deterministic per-step keys, zero cross-`DbContext` transactions, and retry/orphan reconciliation.
7. **Pipeline Stages & Terminal Outcomes**: 5 active `StageKey`s + terminal `Won`/`Lost` (`PD-2`–`PD-4`).
8. **HQ Fulfillment**: `PlatformOnly` `provider.sales.fulfillment.request` + `HqTenantId` + target module checks (`PD-6`); customer tenants never see HQ outcomes.
9. **Entitlements Migration**: 6-stage single-writer strangler plan (`04_ENTITLEMENTS_PLATFORM_SALES_SAFE_MIGRATION_INVENTORY.md`).
10. **Frontend & Figma Mapping**: `SCRIPE-Frontend/src/modules/crm/*` 8 sub-modules, strict MVVM, `@core/ui/*`, `--nx-*` tokens (`text-nx-on-fill` on Signal Lime), EN/AR RTL parity, `#8:2`/`#10:2` subordinated to RC2.

---

## Deliverable 5 — Final Jira Ownership & Dependency Recommendations

Detailed in **[`05_JIRA_LIVE_VS_R3_AND_SPRINT_READINESS.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/05_JIRA_LIVE_VS_R3_AND_SPRINT_READINESS.md)**:
- **Existing Catalog (`VERIFIED_BY_ARGON_MCP`)**: `SCRIPE-723`–`SCRIPE-747` (25 issues, all `Backlog`, `0` sprints on `boardId: 100` `SCRIPE Dev`, release `CRM P0 — Planned (Gated)` `10080`).
- **Frontend Foundation**: Keep **`SCRIPE-744`** strictly frontend-only (`antigravity-frontend`), and add outward `Blocks` links (or DoR gate) to UI tracks of `SCRIPE-733`, `735`, `737`, `739`, `745`, `746`.
- **Backend Foundation (No Invented Key)**: Create **one dedicated Backend CRM Foundation Jira Task** on `scripe.atlassian.net` after Gate 0 (**key allocated by Jira at creation time**; labels `codex-backend, crm-p0, backend-foundation`; blocked by `SCRIPE-730`, `731`; blocks `SCRIPE-733`, `735`, `737`, `739`, `743`, `745`, `746`, `747`), or execute as **Prerequisite Part A of `SCRIPE-733`**.

---

## Deliverable 6 — Updated Execution Roadmap

Detailed in **[`07_STEP_BY_STEP_DELIVERY_ROADMAP_WITH_ACCEPTANCE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/07_STEP_BY_STEP_DELIVERY_ROADMAP_WITH_ACCEPTANCE.md)**:
- **`Gate 0`**: Founder sign-off (`D1`–`D6` + `PD-1`–`PD-6`, `SCRIPE-730`) + Final C1 Freeze (`SCRIPE-731`) + Legacy Read-Only Inventory (`SCRIPE-741`).
- **`Slice 0` (`SCRIPE-732`, `codex-backend`)**: PartyKernel P1 B2B relationship enum + `ICrmPartyReadService` + per-step idempotent `ICrmPartyWriteFacade`.
- **`Slice 1A` (`codex-backend`) & `Slice 1B` (`SCRIPE-744`, `antigravity-frontend`)**: Parallel Backend CRM Foundation (`CrmDbContext`, ADR-011 Outbox/Inbox, migrations) and Frontend CRM UI Shell Foundation (`src/modules/crm`, Nexus/RTL/locales).
- **`Slices 2–7` (`SCRIPE-733`–`746`)**: Separated Backend (`codex-backend`) and Frontend (`antigravity-frontend`) implementation tracks converging at mandatory **Vertical-Slice Real-API Integration Gates** on disposable **PostgreSQL** (`SqlServer`/`Oracle` artifacts reviewed and labeled `NOT_VERIFIED` unless executed).
- **`Slice 8` (`SCRIPE-747`)**: Full 2-tenant security/ACL/FLS matrix, Playwright E2E, WCAG keyboard/RTL audit, multi-DB verification, and release sign-off.

---

## Deliverable 7 — Updated Implementation Handoff Template

Detailed in **[`08_FLASH_IMPLEMENTATION_HANDOFF_TEMPLATE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/08_FLASH_IMPLEMENTATION_HANDOFF_TEMPLATE.md)** — enforces Gate 0 hard-stop checks, separated Backend/Frontend file boundaries, Vertical-Slice Real-API Integration Gates, `BaseDbContext.cs:151-154` `!x.IsDeleted` rules, `POST /api/v1/crm/opportunities/{id}/stage`, 5 active stages + terminal outcomes, per-step PartyKernel recovery, and verification commands.

---

## Deliverable 8 — Remaining Implementation Blockers & `R2` File Checksums

### 8.1 Remaining Blockers (`Post-Goal 03 Sync — C1 STILL NOT FROZEN`)
1. **`BLK-01` (`SCRIPE-730`)**: **RESOLVED IN CONVERSATION (`2026-10-27`)** — `D1`–`D6` = `B/B/B/B/B/C` synced in `01_FOUNDER_DECISION_RECORD.md`, `RC2_SIX_DECISIONS_SIGNOFF.md`, and `SCRIPE-730` comment `10548` (`SCRIPE-730` remains in `Backlog`).
2. **`BLK-02` (`SCRIPE-730`/`731`)**: **RESOLVED IN CONVERSATION (`2026-10-27`)** — `PD-1`–`PD-6` synced into `05_CRM_C1_RELEASE_CANDIDATE.md`.
3. **`BLK-03` (`SCRIPE-731`)**: **ACTIVE P0 BLOCKER** — `05_CRM_C1_RELEASE_CANDIDATE.md` is `C1-RC1 — READY FOR TARGETED CODEX TECHNICAL REVIEW` (`NOT FROZEN`), including bounded item `ENG-OPEN-01`.
4. **`BLK-04` (Jira Ownership)**: **RESOLVED (`SCRIPE-748`)** — Created `SCRIPE-748` (`id: 11718`) on `https://scripe.atlassian.net` with 14 `Blocks` links (`10777`–`10790`).
5. **`BLK-05` (`SCRIPE-741`, HQ Cutover Only)**: **ACTIVE P1 BLOCKER (HQ Cutover Only)** — Read-only legacy `PlatformLead` database preflight (`NOT_VERIFIED`). Does not block tenant CRM Slices 0–6 (`07_FINAL_ROADMAP_GATE_SPLIT.md`).

### 8.2 Reconciled `R2` (`+ Goal 03 Sync`) File Inventory & SHA-256 Checksums

| # | File | Bytes | SHA-256 |
|---|---|---:|---|
| `00` | [00_GOAL_STATUS_AND_EXECUTIVE_DECISIONS.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/00_GOAL_STATUS_AND_EXECUTIVE_DECISIONS.md) | `20,904` | `BE0968BBF8F74CBCA3CB308E2F03F7BA1498F0AA7E780B612108733F0DCE2D03` |
| `01` | [01_CURRENT_REPO_AND_RULES_AS_BUILT.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/01_CURRENT_REPO_AND_RULES_AS_BUILT.md) | `11,821` | `1D67AC603D5089337CE0AD1244CFD15BD6BA1121196BDD6C7775DFE7F827731D` |
| `02` | [02_FIGMA_MCP_SCREEN_COMPONENT_INTERACTION_AUDIT.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/02_FIGMA_MCP_SCREEN_COMPONENT_INTERACTION_AUDIT.md) | `17,641` | `4D76AFC113FE0F02AA760BCFB7B53D9E8F60716DDC2B82AE74FA52E16D014DE2` |
| `03` | [03_CURRENT_PARTY_AND_CROSS_MODULE_DEPENDENCIES.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/03_CURRENT_PARTY_AND_CROSS_MODULE_DEPENDENCIES.md) | `14,282` | `51B51E0821B47BB9D41A5F84ED7A6B952D937B10D4332A2B9071EBE151CF24A7` |
| `04` | [04_ENTITLEMENTS_PLATFORM_SALES_SAFE_MIGRATION_INVENTORY.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/04_ENTITLEMENTS_PLATFORM_SALES_SAFE_MIGRATION_INVENTORY.md) | `17,719` | `748DFE2EC9968A4A0F67FC5A395AA8BB086C2A90D6F085534A423578A4FDD4EA` |
| `05` | [05_JIRA_LIVE_VS_R3_AND_SPRINT_READINESS.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/05_JIRA_LIVE_VS_R3_AND_SPRINT_READINESS.md) | `17,323` | `B165F2594E4C16DAA67461CE773DA98503260599F0CC771047FE835258C0736A` |
| `06` | [06_CRM_C1_CONTRACT_PROPOSAL_AND_DECISION_LOG.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/06_CRM_C1_CONTRACT_PROPOSAL_AND_DECISION_LOG.md) | `23,975` | `971CA2599F992FAF2938F51CFA9E952B693974A51A59A6F9A946FC9FFCAFDD51` |
| `07` | [07_STEP_BY_STEP_DELIVERY_ROADMAP_WITH_ACCEPTANCE.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/07_STEP_BY_STEP_DELIVERY_ROADMAP_WITH_ACCEPTANCE.md) | `16,299` | `3B8597745C386AE7C151989CA3BA0DCA2954FEB5A677584ACB718111CB3E87DB` |
| `08` | [08_FLASH_IMPLEMENTATION_HANDOFF_TEMPLATE.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/08_FLASH_IMPLEMENTATION_HANDOFF_TEMPLATE.md) | `8,577` | `903B60E4C75B8E30E1BE82BEAC3CF619A89454C37FA79837DF070842749131CD` |
| `09` | [09_CODEX_INDEPENDENT_REVIEW_BRIEF.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/09_CODEX_INDEPENDENT_REVIEW_BRIEF.md) | `8,795` | `CE9370E2F40D6F79944CA272D689B0D67DD38FE60DD0F038149C556AFF0C35FD` |
| `10` | [10_SOURCE_RECONCILIATION_ERRATA_AND_BLOCKERS.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/10_SOURCE_RECONCILIATION_ERRATA_AND_BLOCKERS.md) | `16,764` | `C7A24589EA09B7B197D064346447814FFF2C031759215F6FBAF0B8FE9D3D04A9` |
| `10b` | [SOURCE_RECONCILIATION_ERRATA.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/SOURCE_RECONCILIATION_ERRATA.md) | `16,764` | `C7A24589EA09B7B197D064346447814FFF2C031759215F6FBAF0B8FE9D3D04A9` |
| `R1` | [GOAL01_R1_CORRECTION_REPORT.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/GOAL01_R1_CORRECTION_REPORT.md) *(Superseded Archive)* | `6,578` | `794187374C9BC5EF285AF527D6D6764447DB17759A904CFDB82A5826C0939663` |
| `Plan` | [implementation_plan.md](file:///C:/Users/seifmoustafa/.gemini/antigravity/brain/212c07e4-99f2-4bf6-b695-0289fae2a79f/implementation_plan.md) | `8,214` | `43295D17416D087505D0055EC36C05F8B2609000616816D54EBA11ABF495B357` |
