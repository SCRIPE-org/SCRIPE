# 05 — SCRIPE CRM P0 Contract Release Candidate (`C1-RC2`)

- **Document ID:** `SCRIPE-CRM-C1-RC2-2026-10-28`
- **Contract Version:** `C1-RC2` (remediates the five bounded `2026-10-28` Codex blockers in [`11_CODEX_FINAL_C1_REVIEW_VERDICT.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/11_CODEX_FINAL_C1_REVIEW_VERDICT.md) and [`12_CODEX_CONTRACT_TEST_AND_RISK_MATRIX.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/12_CODEX_CONTRACT_TEST_AND_RISK_MATRIX.md); normative companion wire schema catalog: [`14_C1_WIRE_DTO_CATALOG.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md); supersedes `C1-RC1` and Goal 01 `R2` [`06_CRM_C1_CONTRACT_PROPOSAL_AND_DECISION_LOG.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/06_CRM_C1_CONTRACT_PROPOSAL_AND_DECISION_LOG.md))
- **Contract Status:** **`C1-RC2 — READY FOR CODEX FOCUSED DELTA REVIEW` (`NOT FROZEN`)**
- **Owner Product Decisions (`SCRIPE-730`):** **`APPROVED BY OWNER IN CONVERSATION ON 2026-10-27; CANONICAL DOC/JIRA EVIDENCE SYNCED IN GOAL 03`** — `Record ID: CRM-P0-OWNER-DECISIONS-2026-10-27` (`D1`–`D6` = **`B / B / B / B / B / C`** and `PD-1`–`PD-6`), documented in [`01_FOUNDER_DECISION_RECORD.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/01_FOUNDER_DECISION_RECORD.md), [`RC2_SIX_DECISIONS_SIGNOFF.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/02_PRODUCT/RC2_SIX_DECISIONS_SIGNOFF.md), and live Jira [`SCRIPE-730`](https://scripe.atlassian.net/browse/SCRIPE-730) comment `10548` (`SCRIPE-730` workflow status preserved in `Backlog`; chat confirmation, **not** a cryptographic signature).
- **Checked-Out Source Baseline (`VERIFIED_LOCAL_SOURCE` + `VERIFIED_BY_CODEX`):**
  - Superproject root (`Feature/CRM`): `7e8a078afdf343fc641699aee254c122e0d27d19` (zero drift since Goal 02)
  - `SCRIPE-Backend` gitlink (`heads/Feature/CRM`): `10d4f42cb9d26aec720faf1ec3aa5ba9f43fa2e0`
  - `SCRIPE-Frontend` gitlink (`heads/Feature/CRM`): `b64bb564d4a9cb5b29a57189fd757a99bea259b6`
- **Freeze Gate Rule (`SCRIPE-731`):** Neither Argon nor Codex may self-freeze `C1`. This specification (`05_` + normative companion [`14_C1_WIRE_DTO_CATALOG.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md)) becomes `C1-v1.0 FROZEN` only after Codex focused delta review ([`03_CODEX_FINAL_C1_INDEPENDENT_ACCEPTANCE_PROMPT.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/03_CODEX_FINAL_C1_INDEPENDENT_ACCEPTANCE_PROMPT.md)) returns `C1_APPROVABLE` and the owner issues separate explicit `C1-v1.0 FROZEN` authorization.

---

## 1. Settled Owner Decision Traceability Matrix (`D1`–`D6` & `PD-1`–`PD-6`)

Every settled business policy from [`01_FOUNDER_DECISION_RECORD.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/01_FOUNDER_DECISION_RECORD.md) is bound into `C1-RC2` with zero unapproved constraints added or weakened:

| Decision | Settled Policy (`2026-10-27`) | Normative `C1-RC2` Enforcement |
|---|---|---|
| **`D1 = B`** | B2B-first; support `PartyKernel` `Person` and `Organization` buyers; **no dummy company** for individuals. | §2.2 (`CrmAccountPartyRef.PartyTypeSnapshot`, `CrmContactPartyRef`), §4.1 (`POST /accounts`, `POST /contacts`, `POST /opportunities`), §6 (`ICrmPartyReadService` / `ICrmPartyWriteFacade`). |
| **`D2 = B`** | Authorized sales users (`crm.opportunities.create`) may create Opportunities directly without a Lead; require `DirectCreateSource`, `DirectCreateRationale`, and audit; **no mandatory Party at creation**. | §2.2 (`CrmOpportunity`), §4.2 & [`14_C1_WIRE_DTO_CATALOG.md#L385-L402`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L385-L402), §7.1 (`PD-1` gate). |
| **`D3 = B`** | One tenant-editable default pipeline in P0 with stable `StageKey`s and historical integrity; multiple pipelines deferred beyond P0. | §2.2 (`CrmPipeline`, `CrmPipelineStage`, `CrmOpportunityStageHistory`), §7.3 (`PUT /api/v1/crm/pipelines/default` 5-stage label/order reconfiguration & immutable transition snapshots). |
| **`D4 = B`** | Deny by default outside **Owner**, **assigned Team**, and **explicitly granted Managers**; enforce server-side before reads, counts, search, existence checks, reports, and exports. | §3.3 (`ICrmRecordVisibilityPolicy` — **sole 3 scopes; zero tenant-wide read-all escape**), §3.4 (`CrmEntityExistenceChecker` non-oracle rule), §9 (`GET /reports/pipeline`, `POST /reports/export`). |
| **`D5 = B`** | CRM owns append-only `CrmSalesActivity` timeline; `WorkManagement` owns follow-up tasks; `Communication` owns outbound send/delivery. Zero shadow task engine or SMTP in CRM. | §2.2 (`CrmSalesActivity`), §8.1 (`ICrmFollowUpTaskService`), §8.2 (`ICrmOutboundCommunicationService`). |
| **`D6 = C`** | Typed services/project handoff (`DeliveryEngagement`) to delivery owner; safe audited acceptance (`PendingApproval` / `ManualReview`) until receiver exists. | §2.2 (`CrmFulfillmentRequest`), §8.3 (`IHqFulfillmentHandoffService`). |
| **`PD-1`** | `LeadId?`, `AccountId?`, `PartyId?` optional at create and Discovery/Qualification/Solution Fit; verified canonical `PartyId` mandatory **before `default.proposal`, before `Won` closure, and before customer-bound HQ fulfillment**; `Lost` needs no `PartyId`; override **never** bypasses Party gate. | §2.2, §7.1, §7.2 (`422 CRM_OPPORTUNITY_PARTY_REQUIRED` evaluated before stage/close commit regardless of `crm.opportunities.stage.override`). |
| **`PD-2`** | Five active `StageKey`s in order: `default.discovery` → `default.qualification` → `default.solution_fit` → `default.proposal` → `default.negotiation` (fixed 5-stage active set in P0; zero stage retirement in P0). `default.closed_won` / `default.closed_lost` are terminal outcomes, **never Kanban stages**. Probabilities optional metadata (no invented default `%`). | §7.1, §7.3, §11.2 (Figma `#8:2` 6th column subordinated). |
| **`PD-3`** | Forward adjacency by default; skip/backward requires `crm.opportunities.stage.override` + audited `reason`; close via `POST .../close`; reopen via `POST .../reopen` (`crm.opportunities.reopen` + `reason`) **hard-blocked if any HQ `FulfillmentRequest` is active or succeeded**. | §7.2 (`POST .../stage`, `POST .../close`, `POST .../reopen`), §4.3 (`403` vs `422` vs `409`). |
| **`PD-4`** | `Lost` requires controlled `lossReasonCode` (competitor conditional). `Won` requires `closeNotes`; customer tenants use `DealKind` (`NewBusiness`, `Expansion`, `Renewal`, `Services`); SCRIPE HQ alone sees `NewSaaS`, `ExistingTenantExpansion`, `DeliveryEngagement`, `PartnerEngagement`, `OtherCommercialOutcome` + `approvalEvidenceRef` before fulfillment. | §2.2, §4.2 (`CloseOpportunityRequest`), §7.2, §8.3 (CRM `Won` never provisions tenants, subscriptions, revenue, or payments). |
| **`PD-5`** | Every Opportunity carries ISO 4217 `CurrencyCode` (`Iso4217.IsActive`); reports group/filter by `CurrencyCode` (zero silent cross-currency `SUM`); label amounts **Pipeline Estimates**. | §2.2, §9.1 (`CurrencyPipelineSummaryDto`), §11.2. |
| **`PD-6`** | HQ fulfillment route requires `PlatformOnly` `provider.sales.fulfillment.request` + explicit `HqTenantId` + destination authority (`tenants.create` for `NewSaaS`; Entitlements permission for expansion); bespoke/partner/other use audited `PendingApproval` / `ManualReview`. | §3.2, §8.3 (`POST /api/v1/crm/opportunities/{id}/fulfillment-requests`). |

---

## 2. Bounded Contexts, Solution Layout & Persistence Ownership

### 2.1 Solution Projects & Module Composition (`SCRIPE-748` — `VERIFIED_LOCAL_SOURCE` Conventions)
Matching compiled solution conventions in [`SCRIPE-Backend.slnx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/SCRIPE-Backend.slnx):
- **Module Projects**:
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Domain/CRM.Domain.csproj` (references `Core.Domain` only)
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Application/CRM.Application.csproj` (references `CRM.Domain`, `Core.Application` only — **zero** references to `PartyKernel.*`, `WorkManagement.*`, `Communication.*`, `Entitlements.*`, or `Identity.*`)
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/CRM.Infrastructure.csproj` (references `CRM.Application`, `Core.Infrastructure` only — **zero** cross-module `.Infrastructure` or `DbContext` references)
- **Host Controllers**:
  - `SCRIPE-Backend/src/Host/API/Controllers/CRM/*.cs` (thin AstraFlow `ISender` dispatch + `IIdEncryptionService` boundary + `this.ErrorResult(result.Error)` from [`ErrorResultExtensions.cs:27-31`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Extensions/ErrorResultExtensions.cs#L27-L31))
- **Test Projects**:
  - `SCRIPE-Backend/tests/CRM.Domain.Tests/CRM.Domain.Tests.csproj`
  - `SCRIPE-Backend/tests/CRM.Application.Tests/CRM.Application.Tests.csproj` (includes disposable PostgreSQL relational & HTTP boundary integration tests)
- **DbContext & Multi-Provider Contexts**:
  - `CrmDbContext : BaseDbContext` ([`BaseDbContext.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs)):
    - `protected override string ModuleName => "CRM";`
    - `public override string Schema => base.Schema ?? "crm";`
    - `protected override bool IncludeOutboxInMigrations => true;` (ADR-011 module-owned `crm.outbox_messages` and `crm.inbox_messages`)
    - Calls `ApplyTenantFilters(modelBuilder);` in `OnModelCreating` ([`BaseDbContext.cs:349-378`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L349-L378)).
  - Provider subclasses for `scripe db`: `PostgreSqlCrmDbContext`, `SqlServerCrmDbContext`, `OracleCrmDbContext` (`Migrations/PostgreSql`, `Migrations/SqlServer`, `Migrations/Oracle`).
  - **Host Composition Fail-Fast Guard (`ModuleRegistration.cs`)**: If module `"CRM"` is enabled while `"PartyKernel"` is disabled, host startup throws `InvalidOperationException` rather than starting with broken `ICrmPartyReadService` / `ICrmPartyWriteFacade` bindings.

### 2.2 `crm` Schema Aggregate & Table Ownership
All mutable CRM aggregates inherit [`AuditableEntity<Guid>`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Domain/Primitives/AuditableEntity.cs#L7-L14) (`Id`, `CreatedAt`, `CreatedBy`, `ModifiedAt`, `ModifiedBy`, `IsDeleted`, `DeletedAt`, `DeletedBy`, `IsActive`, `Notes`) and implement [`ITenantAwareEntity`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Domain/Abstractions/ITenantAwareEntity.cs) (**non-null `Guid TenantId`**, configured `IsRequired()`) plus [`IConcurrencyAwareEntity`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Domain/Abstractions/IConcurrencyAwareEntity.cs) (**portable 16-byte GUID `byte[]? RowVersion = Guid.NewGuid().ToByteArray()`**, advanced via `AdvanceRowVersion()` in [`BaseDbContext.cs:686-693`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L686-L693)). Append-only history/receipt tables inherit `Entity<Guid>` + `ITenantAwareEntity`.

| Entity / Aggregate | Table (`crm.*`) | Columns, Indexes & Domain Invariants |
|---|---|---|
| **`CrmLead`** | `crm.leads` | `Id`, `TenantId` (`NOT NULL`), `LifecycleStatus` (`New=0`, `Working=1`, `Qualified=2`, `Converted=3`, `Disqualified=4`), `SubmissionCompanyName` (`max 200`), `SubmissionContactName` (`max 200`), `SubmissionEmail` (`max 254`), `SubmissionPhone` (`max 50`), `SubmissionMessage` (`max 4000`), `InterestSnapshotJson` (`max 4000`), `DiscoverySnapshotJson` (`max 4000`), `SourceCode` (`max 64`), `SourceReference` (`max 256`), `ReceivedAtUtc`, `OrganizationPartyId?` (`Guid?`), `PersonPartyId?` (`Guid?`), `AccountId?` (`Guid?`), `ConvertedOpportunityId?` (`Guid?`), `OwnerUserId` (`Guid`), `OwnerTeamId?` (`Guid?`), `QualificationDecision?` (`Qualified=1`, `Disqualified=2`), `DisqualificationReasonCode?` (`max 64`), `QualificationNotes?` (`max 2000`), `QualifiedAtUtc?`, `QualifiedByUserId?`, `RowVersion` (`byte[16]`). Indexes: `(TenantId, IsDeleted, LifecycleStatus, ReceivedAtUtc DESC)`, `(TenantId, OwnerUserId, IsDeleted)`, `(TenantId, OwnerTeamId, IsDeleted)`. |
| **`CrmAccountPartyRef`** | `crm.account_party_refs` | `Id` (`AccountId`), `TenantId` (`NOT NULL`), `PartyId` (`Guid`, `NOT NULL`), `PartyTypeSnapshot` (`Organization=0`, `Person=1` per `D1/B`), `CommercialTierCode?` (`max 64`), `PreferredCurrencyCode?` (`char(3)`), `OwnerUserId` (`Guid`), `OwnerTeamId?` (`Guid?`), `CommercialNotes?` (`max 2000`), `RowVersion` (`byte[16]`). Filtered/active uniqueness enforced in application + unique index `(TenantId, PartyId)` where active (`IsDeleted == false` / active sentinel token for Oracle compatibility). **Zero** copied legal name, tax ID, address, or email/phone columns. |
| **`CrmContactPartyRef`** | `crm.contact_party_refs` | `Id` (`ContactId`), `TenantId` (`NOT NULL`), `PersonPartyId` (`Guid`, `NOT NULL`, canonical `PartyKernel` `Person`), `PrimaryAccountId?` (`Guid?`, optional same-tenant `CrmAccountPartyRef`), `JobTitleSnapshot?` (`max 120`), `DepartmentName?` (`max 120`), `OwnerUserId` (`Guid`), `OwnerTeamId?` (`Guid?`), `CommercialNotes?` (`max 2000`), `RowVersion` (`byte[16]`). Active uniqueness `(TenantId, PersonPartyId)`. **Zero** copied person name, email, or phone columns. |
| **`CrmOpportunity`** | `crm.opportunities` | `Id`, `TenantId` (`NOT NULL`), `Title` (`max 240`, `NOT NULL`), `LeadId?` (`Guid?`), `AccountId?` (`Guid?`), `PartyId?` (`Guid?` — optional at create per `PD-1`; mandatory non-null verified `PartyId` before `default.proposal`, `Won`, or customer-bound HQ fulfillment), `PipelineId` (`Guid`), `StageId` (`Guid`), `StageKey` (`max 64`, `NOT NULL`), `StageLabelEnSnapshot` (`max 120`), `StageLabelArSnapshot` (`max 120`), `PipelineVersionSnapshot` (`int`), `LastActiveStageKey` (`max 64`, preserved on close for safe `PD-3` reopen), `OwnerUserId` (`Guid`), `OwnerTeamId?` (`Guid?`), `DealKind` (`NewBusiness=0`, `Expansion=1`, `Renewal=2`, `Services=3`), `HqOutcomeKind?` (`NewSaaS=0`, `ExistingTenantExpansion=1`, `DeliveryEngagement=2`, `PartnerEngagement=3`, `OtherCommercialOutcome=4` — populated **only** when `TenantId == HqTenantId`), `TargetExistingTenantId?` (`Guid?`, HQ expansion only), `EstimatedAmount` (`decimal(18,2)`), `CurrencyCode` (`char(3)`, validated via `Iso4217.IsActive`), `TargetCloseDate?` (`DateOnly?` / UTC date), `Status` (`Open=0`, `Won=1`, `Lost=2`), `LossReasonCode?` (`max 64`), `CompetitorName?` (`max 160`), `CloseNotes?` (`max 4000`), `ApprovalEvidenceRef?` (`max 512`), `ClosedAtUtc?`, `ClosedByUserId?`, `DirectCreateSource?` (`max 64`), `DirectCreateRationale?` (`max 1000`), `ExitChecklistJson?` (`max 4000`), `RowVersion` (`byte[16]`). Indexes: `(TenantId, IsDeleted, Status, StageKey)`, `(TenantId, CurrencyCode, Status, IsDeleted)`, `(TenantId, PartyId, IsDeleted)`. |
| **`CrmOpportunityStageHistory`** | `crm.opportunity_stage_history` | Append-only (`C1-B4`): `Id`, `TenantId` (`NOT NULL`), `OpportunityId`, `PipelineId`, `PipelineVersion` (`int`), `FromStageKey?` (`max 64`, `NULL` only on `Created`), `ToStageKey` (`max 64`, `NOT NULL`), `FromStageLabelEnSnapshot?` (`max 120`, `NULL` only on `Created`), `FromStageLabelArSnapshot?` (`max 120`, `NULL` only on `Created`), `ToStageLabelEnSnapshot` (`max 120`, `NOT NULL`), `ToStageLabelArSnapshot` (`max 120`, `NOT NULL`), `FromStatus` (`Open=0`, `Won=1`, `Lost=2`), `ToStatus` (`Open=0`, `Won=1`, `Lost=2`), `TransitionKind` (`Created=0`, `AdjacentForward=1`, `OverrideSkipForward=2`, `OverrideBackward=3`, `ClosedWon=4`, `ClosedLost=5`, `Reopened=6`), `UsedStageOverride` (`bool`), `Reason?` (`max 1000`), `ActorUserId` (`Guid`), `OccurredAtUtc`. Persisted atomically in the same `CrmDbContext` `SaveChangesAsync` as every `Created`, stage move, `ClosedWon`, `ClosedLost`, and `Reopened` mutation; **never** rewritten when pipeline stages are later renamed or reordered. |
| **`CrmPipeline`** & **`CrmPipelineStage`** | `crm.pipelines`, `crm.pipeline_stages` | `CrmPipeline`: `Id`, `TenantId` (`NOT NULL`, unique default pipeline per tenant in P0 per `D3/B`), `Code` (`"default"`), `NameEn`, `NameAr`, `Version` (`int`, starts at `1`), `RowVersion` (`byte[16]`). `CrmPipelineStage` (`C1-B2`): `Id`, `TenantId`, `PipelineId`, `StageKey` (`max 64`, immutable, fixed to the **5 canonical P0 active keys**: `default.discovery`, `default.qualification`, `default.solution_fit`, `default.proposal`, `default.negotiation`, unique per `(TenantId, PipelineId, StageKey)`), `SortOrder` (`int`), `LabelEn` (`max 120`), `LabelAr` (`max 120`), `ProbabilityPercent?` (`decimal(5,2)?`, nullable metadata per `PD-2`), `RequiredExitFieldsJson` (`max 2000`), `RowVersion` (`byte[16]`). Zero stage-retirement columns or P0 retirement mutations exist. |
| **`CrmOpportunityPartyRole`** | `crm.opportunity_party_roles` | `Id`, `TenantId` (`NOT NULL`), `OpportunityId`, `PartyId` (`Guid`), `RoleCode` (`Buyer=0`, `DecisionMaker=1`, `Signatory=2`, `BillingContact=3`, `Champion=4`, `TechnicalEvaluator=5`), `IsPrimary` (`bool`), `ValidFromUtc`, `ValidToUtc?`, `Provenance` (`max 120`), `RowVersion` (`byte[16]`). |
| **`CrmSalesActivity`** | `crm.sales_activities` | Append-only (`D5/B`): `Id`, `TenantId` (`NOT NULL`), `LeadId?`, `AccountId?`, `OpportunityId?`, `PartyId?`, `ActivityKind` (`Note=0`, `CallLog=1`, `MeetingLog=2`, `StageMoved=3`, `OwnerAssigned=4`, `Qualified=5`, `PartyLinked=6`, `ClosedWon=7`, `ClosedLost=8`, `Reopened=9`, `FollowUpLinked=10`, `CommunicationSent=11`, `FulfillmentRequested=12`, `LegacyImported=13`), `Summary` (`max 500`), `BodyText?` (`max 4000`), `MetadataJson?` (`max 4000`), `WorkItemRefId?` (`Guid?`), `CommunicationRefId?` (`Guid?`), `ContainsPii` (`bool`), `ActorUserId` (`Guid?`), `ActorDisplaySnapshot` (`max 200`), `OccurredAtUtc`. |
| **`CrmRecordManagerGrant`** | `crm.record_manager_grants` | Explicit manager visibility grants for `D4/B`: `Id`, `TenantId` (`NOT NULL`), `ManagerUserId` (`Guid`), `ScopeKind` (`Team=0`, `OwnerUser=1`, `Record=2`), `TargetTeamId?` (`Guid?`), `TargetOwnerUserId?` (`Guid?`), `TargetEntityType?` (`max 32`), `TargetEntityId?` (`Guid?`), `GrantedByUserId` (`Guid`), `GrantedAtUtc`, `ExpiresAtUtc?`, `RevokedAtUtc?`, `Reason` (`max 500`), `RowVersion` (`byte[16]`). |
| **`CrmFulfillmentRequest`** | `crm.fulfillment_requests` | HQ-only (`D6/C`, `PD-6`): `Id`, `TenantId` (`NOT NULL`, must equal `HqTenantId`), `OpportunityId` (`Guid`), `PartyId?` (`Guid?` — required non-null for customer-bound `NewSaaS`, `ExistingTenantExpansion`, `DeliveryEngagement`), `RequestKind` (`NewSaaS=0`, `ExistingTenantExpansion=1`, `DeliveryEngagement=2`, `PartnerEngagement=3`, `OtherCommercialOutcome=4`), `OperationKeyHash` (`char(64)`), `ApprovalEvidenceRef` (`max 512`, `NOT NULL`), `PayloadSnapshotJson` (`max 8000`), `PayloadVersion` (`int`), `State` (`Queued=0`, `PendingApproval=1`, `ManualReview=2`, `Succeeded=3`, `Failed=4`, `Cancelled=5`), `RetryCount` (`int`), `TargetTenantId?` (`Guid?`), `ExternalCorrelationRef?` (`max 256`), `LastErrorCode?` (`max 128`), `LastErrorSummary?` (`max 1000`), `RequestedByUserId` (`Guid`), `RequestedAtUtc`, `CompletedAtUtc?`, `RowVersion` (`byte[16]`). |
| **`CrmPartyOperationCorrelation`** | `crm.party_operation_correlations` | Crash-recovery state for two-step `PartyKernel` → `CRM` writes (§6.3): `Id`, `TenantId` (`NOT NULL`), `SourceEntityType` (`"Lead"` / `"Account"` / `"Contact"`), `SourceEntityId` (`Guid`), `IntentKeyHash` (`char(64)`), `StepSequenceJson` (`max 4000`), `OrganizationPartyId?`, `PersonPartyId?`, `PrimaryContactPointId?`, `RelationshipId?`, `Status` (`PendingPartyCommit=0`, `PartyCommittedPendingCrmLink=1`, `Completed=2`, `Failed=3`), `CreatedAtUtc`, `UpdatedAtUtc`. Unique on `(TenantId, SourceEntityType, SourceEntityId, IntentKeyHash)`. |
| **`CrmLegacyOrigin`** | `crm.legacy_origins` | Migration provenance (`SCRIPE-742`): `Id`, `TenantId` (`NOT NULL`, `HqTenantId`), `TargetEntityType` (`max 64`), `TargetEntityId` (`Guid`), `SourceSystem` (`"Entitlements.PlatformLead"`), `SourceEntityName` (`"PlatformLead"` / `"LeadActivity"` / `"LeadCommunicationLog"`), `SourceEntityId` (`Guid`), `LegacyLifecycleStatus` (`max 64`), `WasDeletedByAdmin` (`bool`), `SourceChecksum` (`char(64)`), `RowDisposition` (`Imported=0`, `QuarantinedTenantRef=1`, `QuarantinedDuplicate=2`, `SkippedTestNoise=3`), `ReconciliationNotes?` (`max 1000`), `ImportedAtUtc`. Unique on `(TenantId, SourceSystem, SourceEntityName, SourceEntityId)`. |
| **`CrmIdempotencyReceipt`** | `crm.idempotency_receipts` | Durable mutation receipt (§5.2): `Id`, `TenantId` (`NOT NULL`), `OperationKey` (`max 128`), `IdempotencyKeyHash` (`char(64)` SHA-256 hex), `TargetEntityType` (`max 64`), `TargetEntityId?` (`Guid?`), `RequestPayloadHash` (`char(64)` SHA-256 hex), `PayloadVersion` (`int`), `ResponseStatusCode` (`int`), `ResponseBodyJson` (`max 16000`), `ActorUserId` (`Guid`), `CreatedAtUtc`, `ExpiresAtUtc`. Unique on `(TenantId, OperationKey, IdempotencyKeyHash)`. Index on `(ExpiresAtUtc)` for retention pruning. |

---

## 3. Compiled vs. Proposed Cross-Module Contracts, Normative PBAC & Polymorphic Bridge, Tenancy, `D4/B` ACL & FLS

### 3.1 Strict Separation of Compiled Interfaces vs. Additive Cross-Module Contracts (`C1-B3`)
Zero phantom facades are assumed. Every cross-module contract is classified below with exact source path or approved additive `Core.Application.Abstractions/Crm/` C# signature:

| Interface / Type | Status | Owning Project & Path | Role in CRM |
|---|---|---|---|
| `PermissionRequiredAttribute` | **`COMPILED NOW`** (`VERIFIED_LOCAL_SOURCE`) | [`AuthorizationAttributes.cs:11-27`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/AuthorizationAttributes.cs#L11-L27) | Controller PBAC attribute (`[PermissionRequired("crm.leads.read")]`). *(Note: `[PermissionAuthorize]` does not exist in compiled C# and must not be used.)* |
| `PermissionAuthorizationHandler` & `CurrentUserService` | **`COMPILED NOW`** (`VERIFIED_LOCAL_SOURCE`) | [`PermissionAuthorizationHandler.cs:11-89`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs#L11-L89), [`CurrentUserService.cs:14-120`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Services/CurrentUserService.cs#L14-L120) | Enforces server-cached permissions, `PlatformOnly` JWT `tenantId == null` guard (`:78-85`), and `X-Tenant-Context` `ContextTenantId` scoping (`:87-120`). Kept unchanged (zero Core authorization modifications). |
| `IIdEncryptionService` | **`COMPILED NOW`** (`VERIFIED_LOCAL_SOURCE`) | [`IIdEncryptionService.cs:7-43`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IIdEncryptionService.cs#L7-L43) | Encrypts/decrypts all external route & DTO IDs (`Encrypt(Guid)`, `TryDecrypt(string)`). |
| `IRestrictedFieldsResolver` | **`COMPILED NOW`** (`VERIFIED_LOCAL_SOURCE`) | [`IRestrictedFieldsResolver.cs:14-22`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IRestrictedFieldsResolver.cs#L14-L22) | Resolves caller-restricted fields per resource on both read (`FieldProjectionMiddleware` via `[API.Filters.Resource("...")]`) and write (`FieldRestrictionEnforcementBehavior`). |
| `IPartyReader` | **`COMPILED NOW`** (`VERIFIED_LOCAL_SOURCE`) | [`IPartyReader.cs:10-23`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IPartyReader.cs#L10-L23), [`PartyReader.cs:25-37`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/CrossModule/PartyReader.cs#L25-L37) | Internal same-tenant existence check returning `PartySummary(PartyId, TenantId, DisplayName)` **without** actor/purpose FLS. Used **only** for internal existence/tenant guardrails (`PD-1`); **never** mapped directly to user-facing CRM DTOs. Kept unchanged. |
| `IEntityTypeRegistry`, `IEntityExistenceRegistry`, `IEntityReadAuthorizer` | **`COMPILED NOW`** (`VERIFIED_LOCAL_SOURCE`) | [`IEntityTypeRegistry.cs:51-103`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityTypeRegistry.cs#L51-L103), [`IEntityExistenceRegistry.cs:11-63`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityExistenceRegistry.cs#L11-L63), [`EntityReadAuthorizer.cs:16-105`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Services/EntityReadAuthorizer.cs#L16-L105) | Polymorphic entity registration (`"crm.lead"`, `"crm.account"`, `"crm.contact"`, `"crm.opportunity"`) for `WorkManagement` and `CustomFields`, wired via normative §3.2 (`Option A` `.view`/`.update` bridge permissions) and §3.4 (`CrmEntityExistenceChecker` `D4/B` visibility rule). |
| `Iso4217` | **`COMPILED NOW`** (`VERIFIED_LOCAL_SOURCE`) | [`Iso4217.cs:72-105`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Domain/ReferenceData/Iso4217.cs#L72-L105) | Validates active legal-tender ISO 4217 currency codes (`Iso4217.IsActive(code)` — rejects shape-only fake codes like `"ZZZ"`). |
| `PagedResult<T>` & `ErrorResponse` | **`COMPILED NOW`** (`VERIFIED_LOCAL_SOURCE`) | [`PagedResult.cs:10-56`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Common/PagedResult.cs#L10-L56), [`ErrorResponse.cs:21-59`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Common/ErrorResponse.cs#L21-L59) | Standard pagination envelope (`MaxPageSize = 100`) and error wire format (`ErrorType.Validation -> 422`). |
| `ICrmRecordVisibilityPolicy` | **`NEW PROPOSED`** (`SCRIPE-748`) | `CRM.Application/Authorization/ICrmRecordVisibilityPolicy.cs` | Applies strict 3-scope `D4/B` (`Owner`, `Assigned Team`, or active `CrmRecordManagerGrant`) row predicate to `IQueryable<T>` before every read, count, search, existence check, report, and export. |
| `ICrmPartyReadService` | **`ADDITIVE CORE CONTRACT`** (`SCRIPE-732`, `C1-B3`) | `Core.Application/Abstractions/Crm/ICrmPartyReadService.cs` (impl in `PartyKernel.Application`) | Authenticated `ICurrentUser` actor + explicit `CrmPartyReadPurpose` FLS-masked Party summary, contact points, dated relationships, and bounded candidate search. |
| `ICrmPartyWriteFacade` | **`ADDITIVE CORE CONTRACT`** (`SCRIPE-732`, `C1-B3`) | `Core.Application/Abstractions/Crm/ICrmPartyWriteFacade.cs` (impl in `PartyKernel.Application`) | Authenticated `ICurrentUser` actor + per-step idempotent `EnsureOrganization`, `EnsurePerson`, `EnsureContactPoint`, and `EnsureRelationship` (adding `PartyRelationshipCreateReceipt`) with zero cross-`DbContext` transactions. |
| `ICrmFollowUpTaskService` | **`ADDITIVE CORE CONTRACT`** (`SCRIPE-739`, `C1-B3`) | `Core.Application/Abstractions/Crm/ICrmFollowUpTaskService.cs` (impl in `WorkManagement.Application`) | Creates idempotent `WorkItem` follow-up tasks linked to CRM entities and queries bounded task status summaries. |
| `ICrmOutboundCommunicationService` | **`ADDITIVE CORE CONTRACT`** (`SCRIPE-740`, `C1-B3`) | `Core.Application/Abstractions/Crm/ICrmOutboundCommunicationService.cs` (impl in `Communication.Application`) | Dispatches manual permissioned outbound messages and reads canonical `Communication` delivery status. |
| `IHqFulfillmentHandoffService` | **`ADDITIVE CORE CONTRACT`** (`SCRIPE-743`, `C1-B3`) | `Core.Application/Abstractions/Crm/IHqFulfillmentHandoffService.cs` (impl in Host / Control Plane / `Entitlements` adapter) | Processes durable HQ `CrmFulfillmentRequest` intents across the 5 HQ `OutcomeKind`s with independent destination authorization. |

#### Additive Cross-Module C# Contract Signatures (`Core.Application/Abstractions/Crm/` — `C1-B3`)
> **Core Boundary Clarification (`C1-B3`)**: In accordance with the founder directive, narrowly scoped additive contract interfaces are permitted under `Core.Application/Abstractions/Crm/` strictly for approved cross-module integration (`PartyKernel`, `WorkManagement`, `Communication`, and `ControlPlane`), while existing Core authorization behavior (`PermissionAuthorizationHandler.cs`, `CurrentUserService.cs`) remains 100% untouched. Option A permission compatibility is fully preserved.
>
> **Mandatory Trusted-Actor & Explicit-Purpose Invariant (`C1-B5`)**: `ICrmPartyReadService` and `ICrmPartyWriteFacade` **never** accept a caller-supplied actor identity or tenant ID. Implementations in `PartyKernel.Application` resolve actor authority and effective tenant exclusively from authenticated `ICurrentUser` context plus an explicit `CrmPartyReadPurpose` (`LeadDuplicateCheck`, `AccountDirectoryAndDetail`, `ContactDirectoryAndDetail`, `OpportunityBuyingGroup`), enforcing Party FLS (`IRestrictedFieldsResolver` on `"parties"`, `"party-people"`, `"party-organizations"`, `"party-contacts"`) before returning results. Wire-level encrypted counterparts are defined in [`14_C1_WIRE_DTO_CATALOG.md#L123-L179`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L123-L179).

```csharp
namespace Core.Application.Abstractions.Crm;

public enum CrmPartyReadPurpose
{
    LeadDuplicateCheck = 0,
    AccountDirectoryAndDetail = 1,
    ContactDirectoryAndDetail = 2,
    OpportunityBuyingGroup = 3,
}

public sealed record CrmPartyContactPointDto(
    Guid ContactPointId,
    string ContactType, // "Email" | "Phone"
    string Value,
    string? PhoneRegionIso2,
    bool IsPrimary);

public sealed record CrmPartyDatedRelationshipDto(
    Guid RelationshipId,
    Guid SourcePartyId,
    Guid TargetPartyId,
    string? CounterpartDisplayName,
    string CounterpartPartyType, // "Organization" | "Person"
    string RelationshipKind, // "PrimaryContact" | "Employee" | "ExecutiveSponsor" | "BillingContact" | "DecisionMaker" | "Subsidiary" | "Partner"
    DateTime ValidFromUtc,
    DateTime? ValidToUtc);

public sealed record CrmPartyMaskedSummaryDto(
    Guid PartyId,
    string PartyType, // "Organization" | "Person"
    string? DisplayName,
    string? LegalName,
    string? GivenName,
    string? FamilyName,
    string? TaxId,
    string? PrimaryEmail,
    string? PrimaryPhone,
    IReadOnlyList<CrmPartyContactPointDto> ContactPoints,
    bool HasRestrictedFieldsMask,
    IReadOnlySet<string> MaskedFieldKeys);

public sealed record CrmPartyCandidateMatchDto(
    Guid PartyId,
    string PartyType,
    string? DisplayName,
    string? MatchedEmailPreview,
    string? MatchedPhonePreview,
    string MatchBasis, // "NormalizedName" | "ExactEmail" | "ExactPhone" — candidate omitted if matched ONLY on an FLS-restricted field!
    decimal? ReviewScore); // Review signal ONLY; never auto-merges

public interface ICrmPartyReadService
{
    Task<Result<CrmPartyMaskedSummaryDto>> GetPartySummaryAsync(
        Guid partyId, bool includeContactPoints, CrmPartyReadPurpose purpose, CancellationToken ct = default);

    Task<Result<IReadOnlyDictionary<Guid, CrmPartyMaskedSummaryDto>>> GetPartySummariesBatchAsync(
        IReadOnlyCollection<Guid> partyIds, CrmPartyReadPurpose purpose, CancellationToken ct = default);

    Task<Result<IReadOnlyList<CrmPartyDatedRelationshipDto>>> GetPartyRelationshipsAsync(
        Guid partyId, CrmPartyReadPurpose purpose, CancellationToken ct = default);

    Task<Result<IReadOnlyList<CrmPartyCandidateMatchDto>>> SearchPartyCandidatesAsync(
        string? nameQuery, string? emailQuery, string? phoneQuery, string? partyTypeFilter,
        int maxResults, CrmPartyReadPurpose purpose, CancellationToken ct = default);
}

public sealed record CrmPartyStepIdempotency(string StepOperationKey, string RequestPayloadHash);

public interface ICrmPartyWriteFacade
{
    Task<Result<Guid>> EnsureOrganizationAsync(
        string legalName, string? displayName, string? taxId,
        CrmPartyStepIdempotency idempotency, CancellationToken ct = default);

    Task<Result<Guid>> EnsurePersonAsync(
        string givenName, string? familyName, string? displayName,
        CrmPartyStepIdempotency idempotency, CancellationToken ct = default);

    Task<Result<Guid>> EnsureContactPointAsync(
        Guid partyId, string contactType, string value, string? phoneRegionIso2, bool isPrimary,
        CrmPartyStepIdempotency idempotency, CancellationToken ct = default);

    Task<Result<Guid>> EnsureRelationshipAsync(
        Guid sourcePartyId, Guid targetPartyId, int relationshipTypeCode, DateTime validFromUtc,
        CrmPartyStepIdempotency idempotency, CancellationToken ct = default);
}

public interface ICrmFollowUpTaskService
{
    Task<Result<Guid>> CreateFollowUpWorkItemAsync(
        string crmEntityTypeKey, Guid crmEntityId, string title, string? description,
        Guid assigneeUserId, DateTime? dueAtUtc, string idempotencyKeyHash, string payloadHash,
        CancellationToken ct = default);

    Task<Result<IReadOnlyDictionary<Guid, string>>> GetWorkItemStatusesAsync(
        IReadOnlyCollection<Guid> workItemIds, CancellationToken ct = default);
}

public interface ICrmOutboundCommunicationService
{
    Task<Result<Guid>> SendManualCommunicationAsync(
        string crmEntityTypeKey, Guid crmEntityId, Guid? recipientPartyId,
        string channel, string recipientAddress, string subject, string bodyText, string? templateKey,
        string idempotencyKeyHash, string payloadHash, CancellationToken ct = default);

    Task<Result<IReadOnlyDictionary<Guid, string>>> GetDeliveryStatusesAsync(
        IReadOnlyCollection<Guid> communicationIds, CancellationToken ct = default);
}

public sealed record HqFulfillmentDispatchResult(
    string TerminalOrInterimState, // "PendingApproval" | "ManualReview" | "Succeeded" | "Failed"
    Guid? ProvisionedOrTargetTenantId,
    string? ExternalCorrelationRef,
    string? ErrorCode,
    string? ErrorSummary);

public interface IHqFulfillmentHandoffService
{
    Task<Result<HqFulfillmentDispatchResult>> DispatchAsync(
        Guid fulfillmentRequestId, Guid hqOpportunityId, string hqOutcomeKind,
        Guid? partyId, Guid? targetExistingTenantId, string approvalEvidenceRef,
        string payloadSnapshotJson, string operationKeyHash, CancellationToken ct = default);
}
```

### 3.2 Normative PBAC & Polymorphic Bridge Specification (`ENG-OPEN-01` Resolved via `Option A` — Zero Core Edits, `C1-B3`)
1. **Compiled Source Reality (`VERIFIED_LOCAL_SOURCE`)**:
   - RC2 ([`CRM_P0_DECISION_PACKAGE_RC2.md:119-129`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md#L119-L129)) defines all CRM HTTP read permissions with `.read` (`crm.leads.read`, `crm.accounts.read`, `crm.contacts.read`, `crm.opportunities.read`, `crm.activities.read`, `crm.pipelines.read`, `crm.reports.read`), mapped via [`Permission.cs:73`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Entities/Permission.cs#L73) and [`PermissionAuthorizationHandler.cs:65`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs#L65).
   - Compiled polymorphic Core and CustomFields services inspect `EntityTypeItem.PermissionResource` using `.view` and `.update`:
     - [`EntityReadAuthorizer.cs:82`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Services/EntityReadAuthorizer.cs#L82): `_currentUser.HasPermission($"{entityType.PermissionResource}.view")`
     - [`EntityLookupRegistry.cs:415`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Services/EntityLookupRegistry.cs#L415): `_currentUser.HasPermission($"{entityType.PermissionResource}.view")`
     - [`GetEntityCustomFieldValuesQueryHandler.cs:108`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetEntityCustomFieldValuesQueryHandler.cs#L108): `_currentUser.HasPermission($"{entityType.PermissionResource}.view")`
     - [`SaveEntityCustomFieldValuesCommandHandler.Validator.cs:86`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/SaveEntityCustomFieldValuesCommandHandler.Validator.cs#L86): `_currentUser.HasPermission($"{entityType.PermissionResource}.update")`
2. **Normative Contract Decision (`Option A` — Zero Core Authorization Modifications, `C1-B3`)**:
   - Follow compiled precedent [`PluginsPermissionProvider.cs:47-54`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Plugins/Plugins.Infrastructure/Providers/PluginsPermissionProvider.cs#L47-L54): keep **100% of CRM HTTP controller endpoints** on their exact `.read` and action-specific permission codes in §4.1, and register explicit `.view` and `.update` polymorphic bridge definitions in `CrmPermissionProvider` (`SCRIPE-748`), seeded and role-synced via [`PermissionSeeder.cs:82-160`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Seeding/PermissionSeeder.cs#L82-L160) and [`RoleAndAdminSeeder.cs:481-540`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Seeding/RoleAndAdminSeeder.cs#L481-L540). Zero existing Core authorization files (`PermissionAuthorizationHandler.cs`, `CurrentUserService.cs`) are modified; additive integration contracts are isolated cleanly under `Core.Application/Abstractions/Crm/`.
3. **Complete `CrmPermissionProvider` Inventory (`32` `PermissionDefinition` Entries = `27` HTTP Route/Action + `5` Polymorphic Bridge; Zero `read_all`)**:

| Category | Resource (`PermissionResource`) | Action(s) | Exact Seeded Code(s) | `PlatformOnly` | `DefaultRoles` (`RoleAndAdminSeeder` Auto-Sync) |
|---|---|---|---|---|---|
| **HTTP Route / Action (`27`)** | `crm.leads` | `read`, `create`, `update`, `qualify` | `crm.leads.read`, `crm.leads.create`, `crm.leads.update`, `crm.leads.qualify` | `false` | `CRM_SALES_REP`, `CRM_SALES_MANAGER`, `CRM_SALES_OPS_ADMIN` |
| **HTTP Route / Action** | `crm.accounts` | `read`, `create`, `update` | `crm.accounts.read`, `crm.accounts.create`, `crm.accounts.update` | `false` | `CRM_SALES_REP`, `CRM_SALES_MANAGER`, `CRM_SALES_OPS_ADMIN` |
| **HTTP Route / Action** | `crm.contacts` | `read`, `create` | `crm.contacts.read`, `crm.contacts.create` | `false` | `CRM_SALES_REP`, `CRM_SALES_MANAGER`, `CRM_SALES_OPS_ADMIN` |
| **HTTP Route / Action** | `crm.opportunities` | `read`, `create`, `update`, `stage`, `close` | `crm.opportunities.read`, `crm.opportunities.create`, `crm.opportunities.update`, `crm.opportunities.stage`, `crm.opportunities.close` | `false` | `CRM_SALES_REP`, `CRM_SALES_MANAGER`, `CRM_SALES_OPS_ADMIN` |
| **HTTP Route / Action** | `crm.opportunities` | `stage.override`, `reopen` | `crm.opportunities.stage.override`, `crm.opportunities.reopen` | `false` | `CRM_SALES_MANAGER`, `CRM_SALES_OPS_ADMIN` |
| **HTTP Route / Action** | `crm.records` | `assign` | `crm.records.assign` | `false` | `CRM_SALES_MANAGER`, `CRM_SALES_OPS_ADMIN` |
| **HTTP Route / Action** | `crm.activities` | `read`, `create`, `followup` | `crm.activities.read`, `crm.activities.create`, `crm.activities.followup` | `false` | `CRM_SALES_REP`, `CRM_SALES_MANAGER`, `CRM_SALES_OPS_ADMIN` |
| **HTTP Route / Action** | `crm.communications` | `send` | `crm.communications.send` | `false` | `CRM_SALES_REP`, `CRM_SALES_MANAGER`, `CRM_SALES_OPS_ADMIN` |
| **HTTP Route / Action** | `crm.pipelines` | `read` / `manage` | `crm.pipelines.read` (`REP`, `MANAGER`, `OPS_ADMIN`); `crm.pipelines.manage` (`OPS_ADMIN`) | `false` | See column 4 |
| **HTTP Route / Action** | `crm.settings` | `manage` | `crm.settings.manage` | `false` | `CRM_SALES_OPS_ADMIN` |
| **HTTP Route / Action** | `crm.reports` | `read` / `export` | `crm.reports.read` (`REP`, `MANAGER`, `OPS_ADMIN`); `crm.reports.export` (`MANAGER`, `OPS_ADMIN`) | `false` | See column 4 |
| **HTTP Route / Action** | `provider.sales.fulfillment` | `request` | `provider.sales.fulfillment.request` | **`true`** | `PLATFORM_COMMERCIAL_OPS` |
| **Polymorphic Bridge (`5`)** | `crm.leads` (`"crm.lead"`) | `view` *(write reuses `crm.leads.update`)* | **`crm.leads.view`** | `false` | `CRM_SALES_REP`, `CRM_SALES_MANAGER`, `CRM_SALES_OPS_ADMIN` |
| **Polymorphic Bridge** | `crm.accounts` (`"crm.account"`) | `view` *(write reuses `crm.accounts.update`)* | **`crm.accounts.view`** | `false` | `CRM_SALES_REP`, `CRM_SALES_MANAGER`, `CRM_SALES_OPS_ADMIN` |
| **Polymorphic Bridge** | `crm.contacts` (`"crm.contact"`) | `view`, `update` *(CustomFields write bridge)* | **`crm.contacts.view`**, **`crm.contacts.update`** | `false` | `CRM_SALES_REP`, `CRM_SALES_MANAGER`, `CRM_SALES_OPS_ADMIN` |
| **Polymorphic Bridge** | `crm.opportunities` (`"crm.opportunity"`) | `view` *(write reuses `crm.opportunities.update`)* | **`crm.opportunities.view`** | `false` | `CRM_SALES_REP`, `CRM_SALES_MANAGER`, `CRM_SALES_OPS_ADMIN` |

4. **Strict Non-Conflation & Mandatory Denial Laws**:
   - **Non-Conflation**: `.view` bridge permissions are **never** accepted by any CRM HTTP controller in place of `.read`, and `crm.contacts.update` authorizes **only** `CustomFields` value mutations on `"crm.contact"` (there is no Contact HTTP `PUT` route; canonical Person identity mutations belong exclusively to `PartyKernel`).
   - **Denial Case A — Bridge Permission Present, `D4/B` Object Scope Absent (`404` Non-Oracle)**: When a caller holds `crm.<resource>.view` or `crm.<resource>.update` (including a protected/admin role) but the target CRM entity is in another tenant, has `IsDeleted == true`, or lies outside the caller's 3-scope `D4/B` visibility (`Owner`, `Assigned Team`, or active `CrmRecordManagerGrant`), `CrmEntityExistenceChecker.ExistsAsync` (§3.4) returns `false`. Consequently `IEntityReadAuthorizer`, `WorkManagement` link checks, and `CustomFields` (`GetEntityCustomFieldValuesQueryHandler.cs:125-134`, `SaveEntityCustomFieldValuesCommandHandler.Validator.cs:101-109`) fail closed with indistinguishable `404` and zero existence leakage, while FLS remains active.
   - **Denial Case B — HTTP `.read` Without Polymorphic `.view` Bridge (and Vice Versa)**: A custom role granted `crm.<resource>.read` without `crm.<resource>.view` succeeds on CRM HTTP `GET` routes (within `D4/B` + FLS) and is denied (`403 MissingPermission`) by `IEntityReadAuthorizer` / `EntityLookupRegistry` / `CustomFields` read; conversely, holding `crm.<resource>.view` without `crm.<resource>.read` is denied (`403`) on CRM HTTP `GET` controllers.

### 3.3 Multi-Tenancy, Non-Null `TenantId`, Soft-Delete & Strict 3-Scope `D4/B` Visibility Law (`C1-B1`)
1. **Fail-Closed Ambient Tenant Context**:
   - Every CRM command/query handler begins by validating `_currentUser.TenantId is Guid tenantId && tenantId != Guid.Empty`. If absent (e.g., platform admin without `X-Tenant-Context` header, or unauthenticated request), the handler returns `Error.Forbidden("CRM_TENANT_CONTEXT_REQUIRED", ...)` (`403`) before touching any repository.
2. **Explicit `!IsDeleted` Enforcement ([`BaseDbContext.cs:151-154`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L151-L154))**:
   - Because `BaseDbContext` omits global `IsDeleted` query filters for Oracle EF Core boolean compatibility, **every** CRM repository, specification, report query, export query, and existence checker must explicitly include `.Where(x => x.TenantId == tenantId && !x.IsDeleted)`.
3. **Central `D4/B` Object/Team Record Visibility (`ICrmRecordVisibilityPolicy` — Sole Three Approved Scopes)**:
   - Applied as a SQL-composable `Expression<Func<TEntity, bool>>` directly on `IQueryable<TEntity>` **before** `CountAsync`, `AnyAsync`, `Where` search, `OrderBy`, `Skip`/`Take`, `GroupBy`/`Sum`, candidate lookup, `CrmEntityExistenceChecker`, or JSON/CSV report export:
     - Caller sees row `r` iff `r.TenantId == tenantId && !r.IsDeleted` AND at least one of the **three sole approved `D4/B` scopes** holds:
       1. `r.OwnerUserId == callerUserId` (**Owner**)
       2. `r.OwnerTeamId != null && callerAssignedTeamIds.Contains(r.OwnerTeamId.Value)` (**Assigned Team**)
       3. Active non-expired (`ExpiresAtUtc == null || ExpiresAtUtc > utcNow`), non-revoked (`RevokedAtUtc == null`) `CrmRecordManagerGrant` matching `(tenantId, callerUserId)` for `ScopeKind == Team` (`TargetTeamId == r.OwnerTeamId`), `ScopeKind == OwnerUser` (`TargetOwnerUserId == r.OwnerUserId`), or `ScopeKind == Record` (`TargetEntityType == entityType && TargetEntityId == r.Id`) (**Explicit Manager Grant**)
   - **Zero `read_all` or Admin Escape Path**: `crm.records.read_all` does **not** exist in CRM permissions or predicates, and **never** add a fourth tenant-wide allow path. Protected/admin roles (`IsSystemProtected`, tenant admin, or platform admin operating via `X-Tenant-Context`) remain bound by the exact same 3-scope `ICrmRecordVisibilityPolicy` predicate absent an active `CrmRecordManagerGrant` or a separately approved future owner policy change (while global Core [`PermissionAuthorizationHandler.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs) remains untouched).
   - **Indistinguishable Not-Found**: Any `GET`/`PUT`/`POST` targeting an `id` that is malformed on `TryDecrypt`, belongs to another tenant, is `IsDeleted == true`, or fails `ICrmRecordVisibilityPolicy` returns the **exact same** `Error.NotFound("CRM_RECORD_NOT_FOUND", "Record not found.")` (`404`).

### 3.4 Polymorphic `CrmEntityExistenceChecker` Non-Oracle Rule
- [`EntityReadAuthorizer.cs:99`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Services/EntityReadAuthorizer.cs#L99) invokes `_existence.ExistsAsync(entityTypeKey, entityId, tenantId: null, ct)`.
- `CrmEntityExistenceChecker` (`HandledKeys = ["crm.lead", "crm.account", "crm.contact", "crm.opportunity"]`) **MUST**:
  1. Resolve `effectiveTenantId = tenantId ?? _currentUser.TenantId`; if `null` or `Guid.Empty`, immediately return `false` / empty set.
  2. Enforce `x.TenantId == effectiveTenantId && !x.IsDeleted`.
  3. When `_currentUser.Id` is present (interactive request via `WorkManagement` or `CustomFields`), **also enforce `ICrmRecordVisibilityPolicy`** so a colleague outside `D4/B` cannot probe private CRM deal/lead existence by attaching a `WorkItem` or querying `CustomFields`!

### 3.5 Field-Level Security (FLS) & Search Exclusion
- Every CRM controller action returning DTOs carries `[API.Filters.Resource("crm.<resource>")]` (matching [`PartiesController.cs:119,193`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/PartyKernel/PartiesController.cs#L119)).
- CRM handlers also resolve `await _restrictedFieldsResolver.GetRestrictedFieldsAsync("crm.<resource>", ct)`:
  - Restricted CRM fields (`estimatedAmount`, `closeNotes`, `approvalEvidenceRef`, `submissionEmail`, `submissionPhone`, `submissionMessage`) are nulled/masked in Application before serialization AND rejected on write via `FieldRestrictionEnforcementBehavior`.
  - **Search Non-Inference Invariant**: When `submissionEmail` or `submissionPhone` is restricted for the caller, Lead/Account/Contact `search` predicates **exclude** those columns from SQL `WHERE` clauses; `ICrmPartyReadService.SearchPartyCandidatesAsync` likewise suppresses email/phone candidate matching and `MatchBasis` when Party FLS restricts `email` or `phone`. If all searchable fields are restricted for a caller supplying a non-empty `search` query, the endpoint fails closed returning `PagedResult<T>.Empty(...)` (`0` items).

---

## 4. Complete HTTP API, Permission, Concurrency & Normative Wire DTO Specification (`C1-B5`)

> **Normative Wire Schema Authority (`C1-B5`)**: [`14_C1_WIRE_DTO_CATALOG.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md) (`SCRIPE-CRM-C1-RC2-WIRE-CATALOG-2026-10-28`) is an integral, normative part of `C1-RC2`. Every P0 operation in §4.1 below links 1-to-1 to its complete request/response DTO schema, query parameters, nullability, enum literals, recursive encrypted wire IDs vs. internal `Guid`s, `rowVersion` / `expectedRowVersion` encoding, `Idempotency-Key` (`PayloadVersion = 1`) replay semantics, and API evolution rules in `14_C1_WIRE_DTO_CATALOG.md`.

### 4.1 Canonical Endpoint & Permission Matrix (`/api/v1/crm/...` — `35` Operations Across `9` Route Families)

| Route | Verb | `[PermissionRequired(...)]` | `[Resource(...)]` | Concurrency / Idempotency | Normative Wire Schema (`14_`) | Slice |
|---|---|---|---|---|---|---|
| `/api/v1/crm/leads` | `POST` | `crm.leads.create` | `crm.leads` | `Idempotency-Key` **required** (`422` if missing) | [`EP-LEADS-CREATE`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L186-L202) | `SCRIPE-733` |
| `/api/v1/crm/leads` | `GET` | `crm.leads.read` | `crm.leads` | `D4/B` 3-scope ACL + FLS; `pageSize <= 100` | [`EP-LEADS-LIST`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L204-L225) | `SCRIPE-733` |
| `/api/v1/crm/leads/{id}` | `GET` | `crm.leads.read` | `crm.leads` | Non-enumerating `404`; returns `rowVersion` | [`EP-LEADS-DETAIL`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L227-L245) | `SCRIPE-733` |
| `/api/v1/crm/leads/{id}` | `PUT` | `crm.leads.update` | `crm.leads` | `expectedRowVersion` **required** | [`EP-LEADS-UPDATE`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L247-L250) | `SCRIPE-733` |
| `/api/v1/crm/leads/{id}/qualify` | `POST` | `crm.leads.qualify` | `crm.leads` | `expectedRowVersion` + `Idempotency-Key` **required** | [`EP-LEADS-QUALIFY`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L252-L262) | `SCRIPE-734` |
| `/api/v1/crm/leads/{id}/link-party` | `POST` | `crm.leads.qualify` (+ `ICrmPartyReadService`/`WriteFacade` checks) | `crm.leads` | `expectedRowVersion` + `Idempotency-Key` **required** | [`EP-LEADS-LINK-PARTY`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L264-L279) | `SCRIPE-734` |
| `/api/v1/crm/leads/{id}/convert` | `POST` | `crm.leads.qualify` + `crm.opportunities.create` | `crm.opportunities` | `expectedRowVersion` + `Idempotency-Key` **required** | [`EP-LEADS-CONVERT`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L281-L285) | `SCRIPE-734` |
| `/api/v1/crm/leads/{id}/owner` | `PUT` | `crm.records.assign` | `crm.leads` | `expectedRowVersion` **required** | [`EP-LEADS-OWNER`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L287-L290) | `SCRIPE-733` |
| `/api/v1/crm/accounts` | `GET` | `crm.accounts.read` | `crm.accounts` | `D4/B` 3-scope ACL + `ICrmPartyReadService` FLS | [`EP-ACCOUNTS-LIST`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L298-L302) | `SCRIPE-735` |
| `/api/v1/crm/accounts` | `POST` | `crm.accounts.create` | `crm.accounts` | `Idempotency-Key` **required** | [`EP-ACCOUNTS-CREATE`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L304-L319) | `SCRIPE-735` |
| `/api/v1/crm/accounts/{id}` | `GET` | `crm.accounts.read` | `crm.accounts` | Account 360 + Party relationships + deals | [`EP-ACCOUNTS-DETAIL`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L321-L323) | `SCRIPE-735` |
| `/api/v1/crm/accounts/{id}` | `PUT` | `crm.accounts.update` | `crm.accounts` | `expectedRowVersion` **required** (commercial overlay only) | [`EP-ACCOUNTS-UPDATE`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L325-L328) | `SCRIPE-735` |
| `/api/v1/crm/contacts` | `GET` | `crm.contacts.read` | `crm.contacts` | `D4/B` 3-scope ACL + `ICrmPartyReadService` FLS | [`EP-CONTACTS-LIST`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L336-L340) | `SCRIPE-736` |
| `/api/v1/crm/contacts` | `POST` | `crm.contacts.create` | `crm.contacts` | `Idempotency-Key` **required** | [`EP-CONTACTS-CREATE`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L342-L346) | `SCRIPE-736` |
| `/api/v1/crm/contacts/{id}` | `GET` | `crm.contacts.read` | `crm.contacts` | Contact detail + dated org relationships | [`EP-CONTACTS-DETAIL`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L348-L350) | `SCRIPE-736` |
| `/api/v1/crm/opportunities` | `GET` | `crm.opportunities.read` | `crm.opportunities` | `D4/B` 3-scope ACL + FLS; list & Kanban board query | [`EP-OPPORTUNITIES-LIST`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L358-L383) | `SCRIPE-737` |
| `/api/v1/crm/opportunities` | `POST` | `crm.opportunities.create` | `crm.opportunities` | `Idempotency-Key` **required**; `D2/B` + `PD-1` | [`EP-OPPORTUNITIES-CREATE`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L385-L402) | `SCRIPE-737` |
| `/api/v1/crm/opportunities/{id}` | `GET` | `crm.opportunities.read` | `crm.opportunities` | Deal 360 + transition-snapshot stage history + buying roles | [`EP-OPPORTUNITIES-DETAIL`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L404-L422) | `SCRIPE-737` |
| `/api/v1/crm/opportunities/{id}` | `PUT` | `crm.opportunities.update` | `crm.opportunities` | `expectedRowVersion` **required**; **cannot** mutate `stageKey` or `status` | [`EP-OPPORTUNITIES-UPDATE`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L424-L427) | `SCRIPE-737` |
| `/api/v1/crm/opportunities/{id}/owner` | `PUT` | `crm.records.assign` | `crm.opportunities` | `expectedRowVersion` **required** | [`EP-OPPORTUNITIES-OWNER`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L429-L431) | `SCRIPE-737` |
| `/api/v1/crm/opportunities/{id}/party-roles` | `POST` | `crm.opportunities.update` | `crm.opportunities` | `expectedRowVersion` + `Idempotency-Key` **required** | [`EP-OPPORTUNITIES-PARTY-ROLES`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L433-L438) | `SCRIPE-737` |
| `/api/v1/crm/opportunities/{id}/stage` | `POST` | `crm.opportunities.stage` (+ programmatic check for `crm.opportunities.stage.override` on skip/back) | `crm.opportunities` | `expectedRowVersion` + `Idempotency-Key` **required** | [`EP-OPPORTUNITIES-STAGE`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L440-L473) | `SCRIPE-737`/`738` |
| `/api/v1/crm/opportunities/{id}/close` | `POST` | `crm.opportunities.close` | `crm.opportunities` | `expectedRowVersion` + `Idempotency-Key` **required** | [`EP-OPPORTUNITIES-CLOSE`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L475-L489) | `SCRIPE-737` |
| `/api/v1/crm/opportunities/{id}/reopen` | `POST` | `crm.opportunities.reopen` | `crm.opportunities` | `expectedRowVersion` + `Idempotency-Key` **required** | [`EP-OPPORTUNITIES-REOPEN`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L491-L495) | `SCRIPE-737` |
| `/api/v1/crm/opportunities/{id}/fulfillment-requests` | `POST` | `provider.sales.fulfillment.request` (`PlatformOnly = true`) | `crm.fulfillment` | `expectedRowVersion` + `Idempotency-Key` **required**; `HqTenantId` only | [`EP-FULFILLMENT-CREATE`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L501-L506) | `SCRIPE-743` |
| `/api/v1/crm/activities` | `GET` | `crm.activities.read` | `crm.activities` | Append-only timeline (`D4/B` parent record check) | [`EP-ACTIVITIES-LIST`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L512-L515) | `SCRIPE-739` |
| `/api/v1/crm/activities` | `POST` | `crm.activities.create` | `crm.activities` | `Idempotency-Key` **required** (Note/Call/Meeting) | [`EP-ACTIVITIES-CREATE`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L517-L521) | `SCRIPE-739` |
| `/api/v1/crm/activities/{id}/follow-up` | `POST` | `crm.activities.followup` | `crm.activities` | `Idempotency-Key` **required** (`WorkManagement` link) | [`EP-ACTIVITIES-FOLLOWUP`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L523-L528) | `SCRIPE-739` |
| `/api/v1/crm/communications` | `POST` | `crm.communications.send` | `crm.communications` | `Idempotency-Key` **required** (`Communication` dispatch) | [`EP-COMMUNICATIONS-SEND`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L530-L535) | `SCRIPE-740` |
| `/api/v1/crm/pipelines/default` | `GET` | `crm.pipelines.read` | `crm.pipelines` | Returns **all 5** active stages & pipeline `rowVersion` (`C1-B2`) | [`EP-PIPELINES-GET`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L541-L545) | `SCRIPE-746` |
| `/api/v1/crm/pipelines/default` | `PUT` | `crm.pipelines.manage` | `crm.pipelines` | `expectedRowVersion` **required**; exact 5 canonical keys | [`EP-PIPELINES-PUT`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L547-L555) | `SCRIPE-746` |
| `/api/v1/crm/settings` | `GET` | `crm.pipelines.read` | `crm.settings` | Controlled win/loss/disqualification/source dictionaries + manager grants | [`EP-SETTINGS-GET`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L557-L562) | `SCRIPE-746` |
| `/api/v1/crm/settings` | `PUT` | `crm.settings.manage` | `crm.settings` | `expectedRowVersion` **required** | [`EP-SETTINGS-PUT`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L564-L568) | `SCRIPE-746` |
| `/api/v1/crm/reports/pipeline` | `GET` | `crm.reports.read` | `crm.reports` | Pre-SQL `D4/B` 3-scope ACL + `Iso4217` currency grouping (`PD-5`) | [`EP-REPORTS-PIPELINE`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L574-L585) | `SCRIPE-745` |
| `/api/v1/crm/reports/export` | `POST` | `crm.reports.export` | `crm.reports` | Max `5,000` rows (`422` if over), `D4/B` + FLS JSON payload, `exportPurpose` audit | [`EP-REPORTS-EXPORT`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L587-L594) | `SCRIPE-745` |

### 4.2 Versioned Wire Envelopes, DTO Examples & Serialization Rules
- **Complete Wire Primitives & Evolution Rules**: See [`14_C1_WIRE_DTO_CATALOG.md#L10-L120`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L10-L120) for property-level nullability, `maskedFieldKeys: string[]`, complete enum literals, recursive encrypted wire IDs vs. internal `Guid`s (§1.3), 24-character Base64 16-byte `rowVersion` / `expectedRowVersion` (§1.4), `Idempotency-Key` + `PayloadVersion = 1` replay/collision/expiry (§1.5), and `/api/v1/crm/...` breaking vs. non-breaking evolution policy (§1.6).
- **Serialization (`System.Text.Json`, [`ServiceExtensions.cs:63-78`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Extensions/ServiceExtensions.cs#L63-L78))**: `camelCase` properties, enums as strings, UTC ISO-8601 timestamps (`2026-10-27T21:00:00Z`), encrypted IDs (`string`) everywhere on wire, `rowVersion` as 24-character Base64 of the 16-byte GUID token (e.g., `"3q2+7w8QERITFBUWFxgZGh=="`).
- **List Envelope (`Core.Application.Common.PagedResult<T>`, [`PagedResult.cs:10-56`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Common/PagedResult.cs#L10-L56))**:
  ```json
  {
    "items": [ /* typed item DTOs */ ],
    "totalCount": 42,
    "pageNumber": 1,
    "pageSize": 20,
    "totalPages": 3,
    "hasPreviousPage": false,
    "hasNextPage": true
  }
  ```
- **Opportunity Create Request & Response (`POST /api/v1/crm/opportunities`, `D1/B`, `D2/B`, `PD-1`, `PD-5`)**:
  ```json
  // Request (Header: Idempotency-Key: "8f19c9d2-5a77-4b6b-9f91-0192837465ab")
  {
    "title": "Nile Logistics — Multi-Site Fleet Rollout",
    "leadId": null,
    "accountId": null,
    "partyId": null,
    "dealKind": "NewBusiness",
    "estimatedAmount": 185000.00,
    "currencyCode": "EGP",
    "targetCloseDate": "2026-12-15",
    "ownerTeamId": "enc_team_991a",
    "directCreateSource": "ExecutiveReferral",
    "directCreateRationale": "Referred directly by existing board advisor after onsite workshop."
  }
  ```
  *Validation*: When `leadId == null`, `directCreateSource` and `directCreateRationale` (min 10 chars) are **required** (`D2/B`); `partyId` and `accountId` are **optional** (`PD-1`); initial stage is seeded as the lowest-`SortOrder` active stage (`default.discovery`).
- **Stage Transition Request (`POST /api/v1/crm/opportunities/{id}/stage`, `PD-1`–`PD-3`)**:
  ```json
  {
    "targetStageKey": "default.proposal",
    "expectedRowVersion": "3q2+7w8QERITFBUWFxgZGh==",
    "reason": null
  }
  ```
- **Terminal Close Request (`POST /api/v1/crm/opportunities/{id}/close`, `PD-1`, `PD-4`)**:
  ```json
  {
    "outcome": "Won",
    "dealKind": "NewBusiness",
    "hqOutcomeKind": null,
    "targetExistingTenantId": null,
    "lossReasonCode": null,
    "competitorName": null,
    "closeNotes": "Signed 24-month master subscription agreement #MSA-2026-114.",
    "approvalEvidenceRef": null,
    "expectedRowVersion": "7b9+1x2QERITFBUWFxgZGh=="
  }
  ```

### 4.3 Standard Error Taxonomy (`Core.Application.Common.ErrorResponse` — [`ErrorResponse.cs:21-59`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Common/ErrorResponse.cs#L21-L59))
All domain/application failures return `Result<T>` mapped through `this.ErrorResult(result.Error)` ([`ErrorResultExtensions.cs:27-31`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Extensions/ErrorResultExtensions.cs#L27-L31)):

| HTTP Status | `ErrorType` | Stable `errorCode` Values | Wire Example / Trigger |
|---:|---|---|---|
| `400` | ASP.NET Model Binding | `BAD_REQUEST` | Malformed JSON syntax only. |
| `401` | `Unauthorized` | `UNAUTHORIZED` | Missing/expired JWT. |
| `403` | `Forbidden` | `CRM_FORBIDDEN`, `CRM_TENANT_CONTEXT_REQUIRED`, `CRM_STAGE_OVERRIDE_FORBIDDEN`, `CRM_HQ_CONTEXT_REQUIRED` | Missing PBAC permission, skip/backward stage move without `crm.opportunities.stage.override`, missing tenant context, or non-HQ caller hitting HQ fulfillment. |
| `404` | `NotFound` | `CRM_RECORD_NOT_FOUND` | Indistinguishable response for malformed encrypted ID, foreign tenant row, `IsDeleted == true` row, or out-of-scope `D4/B` row. |
| `409` | `Conflict` | `CRM_CONCURRENCY_CONFLICT`, `CRM_IDEMPOTENCY_PAYLOAD_MISMATCH`, `CRM_IDEMPOTENCY_IN_PROGRESS`, `CRM_REOPEN_BLOCKED_BY_FULFILLMENT`, `CRM_OPPORTUNITY_ALREADY_CLOSED` | Stale `expectedRowVersion`, same `Idempotency-Key` with different payload hash, concurrent in-flight key race, or reopening an Opportunity that has an active/succeeded `CrmFulfillmentRequest`. |
| `422` | `Validation` | `CRM_VALIDATION_FAILED`, `CRM_IDEMPOTENCY_KEY_REQUIRED`, `CRM_DIRECT_OPPORTUNITY_AUDIT_REQUIRED`, `CRM_OPPORTUNITY_PARTY_REQUIRED`, `CRM_STAGE_EXIT_FIELDS_MISSING`, `CRM_STAGE_TERMINAL_USE_CLOSE_ENDPOINT`, `CRM_OVERRIDE_REASON_REQUIRED`, `CRM_INVALID_ISO_CURRENCY`, `CRM_PIPELINE_STAGE_SET_IMMUTABLE`, `CRM_EXPORT_ROW_CAP_EXCEEDED` | Domain/FluentValidation invariant failure. Example `422` body below. |

```json
// 422 Unprocessable Entity — PD-1 non-bypassable Party gate on POST /api/v1/crm/opportunities/{id}/stage
{
  "statusCode": 422,
  "errorCode": "CRM_OPPORTUNITY_PARTY_REQUIRED",
  "message": "A verified canonical Party must be linked before advancing to Proposal, closing Won, or requesting fulfillment.",
  "errors": [
    "partyId: Canonical Party link is required before entering stage 'default.proposal'."
  ]
}
```

---

## 5. Optimistic Concurrency, Durable Idempotency Receipts & Replay Security

### 5.1 Portable CLR Concurrency (`IConcurrencyAwareEntity`)
- Mutable CRM entities use SCRIPE's provider-portable 16-byte GUID `RowVersion` (`Guid.NewGuid().ToByteArray()`) configured as an EF concurrency token (`IsConcurrencyToken()`).
- Handlers verify ` entity.RowVersion.AsSpan().SequenceEqual(decodedExpectedRowVersion)` **before** mutating state and catch `DbUpdateConcurrencyException` on `SaveChangesAsync`, returning `Error.Conflict("CRM_CONCURRENCY_CONFLICT", "The record was modified by another user. Reload and review changes.")` (`409`).

### 5.2 Durable Idempotency Receipts, Retention & Re-Authorized Replay
1. **Atomic Persistence**: `CrmIdempotencyReceipt` is inserted inside the **same `CrmDbContext` transaction** as the aggregate mutation, `CrmSalesActivity` audit row, and ADR-011 Outbox message.
2. **Canonical Fingerprint**: `OperationKey` (e.g., `"crm.opportunities.stage:v1"`) + `SHA256(IdempotencyKey)` + `SHA256(CanonicalJson(RequestDto, PayloadVersion = 1))` scoped by `TenantId`.
3. **Retention & Expiry Semantics**:
   - Default retention: **`30` days** (`ExpiresAtUtc = CreatedAtUtc.AddDays(30)`, configurable via `Crm:IdempotencyRetentionDays`, minimum `7` days). An `IAutoRegisteredJob` prunes rows where `ExpiresAtUtc < DateTime.UtcNow`.
   - If a client replays an `Idempotency-Key` **before** `ExpiresAtUtc`:
     - **Step A — Re-Authenticate & Re-Authorize Under Current Authority (Mandatory Security Rule)**: Before inspecting or returning any cached receipt body, the handler executes full current-caller checks: active authentication, `_currentUser.TenantId == receipt.TenantId`, current PBAC permission (including revoked role cache check), and current `ICrmRecordVisibilityPolicy` (`D4/B`) + FLS on `TargetEntityId`. **If the caller's permission was revoked or the record was transferred to another team/owner so the caller no longer has `D4/B` visibility, replay returns `403 Forbidden` or non-enumerating `404 Not Found`—NEVER the cached `200`/`201` payload!** Also, if FLS restrictions tightened since original execution, the replay re-projects the response through current FLS rather than leaking newly restricted fields from `ResponseBodyJson`.
     - **Step B — Payload Match**: If `receipt.RequestPayloadHash != currentPayloadHash`, return `409 Conflict` (`CRM_IDEMPOTENCY_PAYLOAD_MISMATCH`).
     - **Step C — Deterministic Replay**: Otherwise return the stored status code and FLS-filtered DTO with zero duplicate side effects, zero duplicate outbox events, and zero extra quota consumption.
   - If a key is re-sent **after** `ExpiresAtUtc` (receipt pruned): it is evaluated as a fresh request and safely blocked by domain state/concurrency guards (`expectedRowVersion` mismatch → `409 CRM_CONCURRENCY_CONFLICT`, or already closed → `409 CRM_OPPORTUNITY_ALREADY_CLOSED`).
4. **Concurrent Race Handling**: Unique constraint violation on `(TenantId, OperationKey, IdempotencyKeyHash)` catches concurrent duplicate submissions and returns `409 CRM_IDEMPOTENCY_IN_PROGRESS` (or replays the winner once committed).

---

## 6. `PartyKernel` Multi-Step Integration, Crash Recovery & Orphan Diagnostics (`SCRIPE-732`)

1. **Per-Command `PartyKernel` Atomicity Reality (`VERIFIED_LOCAL_SOURCE`)**:
   - [`CreatePersonCommandHandler.cs:91-130`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePersonCommandHandler.cs#L91-L130) atomically saves `Party` + `PartyPerson` + `PartyPersonCreateReceipt`.
   - [`CreateOrganizationCommandHandler.cs:90-126`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreateOrganizationCommandHandler.cs#L90-L126) atomically saves `Party` + `PartyOrganization` + `PartyOrganizationCreateReceipt`.
   - [`CreateContactPointCommandHandler.cs:40-115`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreateContactPointCommandHandler.cs#L40-L115) is a **separate** `SaveChangesAsync` with `ContactPointCreateReceipt`.
   - [`CreatePartyRelationshipCommandHandler.cs:37-98`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePartyRelationshipCommandHandler.cs#L37-L98) is a **separate** `SaveChangesAsync` with **no** receipt today.
2. **Required `SCRIPE-732` Additions in `PartyKernel`**:
   - Extend [`PartyRelationshipType.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Enums/PartyRelationshipType.cs) preserving `Guardian = 0`, `EmergencyContact = 1` and adding `PrimaryContact = 2`, `Employee = 3`, `ExecutiveSponsor = 4`, `BillingContact = 5`, `DecisionMaker = 6`, `Subsidiary = 7`, `Partner = 8`.
   - Add `PartyRelationshipCreateReceipt` (`(TenantId, KeyHash)` unique index + `RequestHash`) to `PartyKernelDbContext` via `scripe db add-migration AddCrmPartySeamReceipts -m PartyKernel`.
   - Implement `ICrmPartyReadService` and `ICrmPartyWriteFacade` in `PartyKernel.Application`.
3. **Deterministic Multi-Step Orchestration & Crash Recovery (`POST /api/v1/crm/leads/{id}/link-party`)**:
   - **Zero cross-`DbContext` transactions** between `PartyKernelDbContext` and `CrmDbContext`.
   - Step 0 (`CrmDbContext`): Persist/load `CrmPartyOperationCorrelation` (`Status = PendingPartyCommit`) keyed by `(TenantId, "Lead", leadId, SHA256(IdempotencyKey))`.
   - Step 1a (`PartyKernelDbContext`): `EnsureOrganizationAsync` with step key `"crm:lead:{leadId}:{intentHash}:org:v1"`.
   - Step 1b (`PartyKernelDbContext`): `EnsurePersonAsync` with step key `"crm:lead:{leadId}:{intentHash}:person:v1"`.
   - Step 1c (`PartyKernelDbContext`): `EnsureContactPointAsync` (email/phone, explicit `phoneRegionIso2` from request or tenant locale policy—never silent permissive fallback) with step key `"crm:lead:{leadId}:{intentHash}:cp:{idx}:v1"`.
   - Step 1d (`PartyKernelDbContext`): `EnsureRelationshipAsync` with step key `"crm:lead:{leadId}:{intentHash}:rel:v1"`.
   - Step 2 (`CrmDbContext`): Link `lead.OrganizationPartyId` / `lead.PersonPartyId`, create/resolve `CrmAccountPartyRef`, mark `CrmPartyOperationCorrelation.Status = Completed`, append `PartyLinked` `CrmSalesActivity`, and save `CrmIdempotencyReceipt` in one `CrmDbContext` UoW.
   - **Mid-Sequence Crash Replay**: If a crash or timeout occurs after Steps 1a–1c commit, retrying with the same `Idempotency-Key` hits `PartyOrganizationCreateReceipt` / `PartyPersonCreateReceipt` / `ContactPointCreateReceipt` (returning the already-created `PartyId`s with zero duplicates and zero extra quota charges), executes Step 1d (`PartyRelationshipCreateReceipt`) + Step 2, and completes cleanly.
4. **Orphan Diagnostics Without Auto-Delete**:
   - A read-only diagnostic query matches `CrmPartyOperationCorrelation` rows older than `15` minutes in `PendingPartyCommit` / `PartyCommittedPendingCrmLink` (and `PartyKernel` `crm:*` receipts) against unlinked CRM rows so operators can resume or link them via `#17:987`. **CRM never deletes or rolls back canonical `PartyKernel` records.**

---

## 7. Canonical 5-Stage Pipeline, Transition Snapshot Integrity, Non-Bypassable `PD-1` Gate & Close/Reopen Rules

### 7.1 Seeded Fixed 5-Stage Default Pipeline (`D3/B`, `PD-2`, `C1-B2`)
Every tenant receives one lazy-initialized/seeded default pipeline (`Code = "default"`) containing **all 5 canonical active stages** (`ProbabilityPercent = null` by default; no fabricated percentages; **zero stage retirement in P0**):

| `SortOrder` | Immutable `StageKey` | Default `LabelEn` | Default `LabelAr` | Built-In Non-Bypassable Gate |
|---:|---|---|---|---|
| `10` | `default.discovery` | `Discovery` | `الاستكشاف` | `PartyId` optional (`PD-1`). |
| `20` | `default.qualification` | `Qualification` | `التأهيل` | `PartyId` optional (`PD-1`). |
| `30` | `default.solution_fit` | `Solution Fit` | `ملاءمة الحل` | `PartyId` optional (`PD-1`). |
| `40` | `default.proposal` | `Proposal` | `تقديم العرض` | **Mandatory verified same-tenant `PartyId` (`PD-1`)** — checked via `IPartyReader.GetByIdAsync` (`!IsDeleted` & `TenantId` match). |
| `50` | `default.negotiation` | `Negotiation` | `التفاوض` | **Mandatory verified same-tenant `PartyId` (`PD-1`)** because its default order (`50`) is at/after Proposal (`40`); Party requirement is strictly derived from `SortOrder >= proposalStage.SortOrder`. |

- **Terminal Outcomes (NOT Active Kanban Columns)**: `default.closed_won` (`Status = Won`) and `default.closed_lost` (`Status = Lost`). Sending either key to `POST /api/v1/crm/opportunities/{id}/stage` returns `422 CRM_STAGE_TERMINAL_USE_CLOSE_ENDPOINT`.

### 7.2 Stage Transition, Atomic Label History Snapshots (`C1-B4`), Close & Reopen State Machine (`PD-1`, `PD-3`, `PD-4`)
1. **Atomic Transition-Time Label & Version Capture (`C1-B4`)**:
   - Every lifecycle mutation (`POST /opportunities`, `POST .../stage`, `POST .../close`, `POST .../reopen`) appends an immutable `CrmOpportunityStageHistory` row **in the same `CrmDbContext` `SaveChangesAsync` transaction** as the `CrmOpportunity` update, capturing `FromStageKey?`, `ToStageKey`, `FromStageLabelEnSnapshot?`, `FromStageLabelArSnapshot?`, `ToStageLabelEnSnapshot`, `ToStageLabelArSnapshot`, and `PipelineVersion` (exposed in `OpportunityStageHistoryItemDto`, [`14_C1_WIRE_DTO_CATALOG.md#L455-L473`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L455-L473)):
     - **`Created`**: `FromStageKey = null`, `FromStageLabelEnSnapshot = null`, `FromStageLabelArSnapshot = null`; `ToStage*` = initial active stage's current `StageKey`, `LabelEn`, `LabelAr`, and `Pipeline.Version`.
     - **`AdjacentForward` / `OverrideSkipForward` / `OverrideBackward`**: `FromStage*` = opportunity's pre-move `StageKey` + `StageLabelEnSnapshot` + `StageLabelArSnapshot`; `ToStage*` = target active stage's current `StageKey` + `LabelEn` + `LabelAr` at transition instant.
     - **`ClosedWon` / `ClosedLost`**: `FromStage*` = opportunity's pre-close active `StageKey` + `StageLabelEnSnapshot` + `StageLabelArSnapshot`; `ToStageKey = "default.closed_won" | "default.closed_lost"`, `ToStageLabelEnSnapshot = "Closed Won" | "Closed Lost"`, `ToStageLabelArSnapshot = "مغلقة — رابحة" | "مغلقة — خاسرة"`.
     - **`Reopened`**: `FromStage*` = prior terminal outcome key + EN/AR terminal label snapshots; `ToStage*` = restored active stage's current `StageKey` + `LabelEn` + `LabelAr`.
2. **`POST /api/v1/crm/opportunities/{id}/stage` (Guards & Evaluation Order)**:
   - **Evaluation Order**:
     1. **Tenant & Record Scope (`D4/B`)**: Fails closed if foreign tenant, soft-deleted (`IsDeleted == true`), or outside 3-scope `D4/B` visibility (`Owner`, `Assigned Team`, or active `CrmRecordManagerGrant`), returning non-oracle `404 Not Found`.
     2. **State & Concurrency Token**: Requires `Status == Open` (`409 CRM_OPPORTUNITY_ALREADY_CLOSED` otherwise) and matching Base64 `expectedRowVersion` (`409 CRM_CONCURRENCY_CONFLICT`).
     3. **Target Stage Validation**: Rejects terminal keys (`422 CRM_STAGE_TERMINAL_USE_CLOSE_ENDPOINT`) or unknown `targetStageKey` (`422 CRM_VALIDATION_FAILED`).
     4. **Non-Bypassable `PD-1` Party Gate (Server-Authoritative)**: If `targetStage.SortOrder >= proposalStage.SortOrder` (i.e. entering Proposal or any stage currently ordered at or after Proposal) and `opportunity.PartyId == null` (or `IPartyReader` reports missing/deleted Party), **immediately reject with `422 CRM_OPPORTUNITY_PARTY_REQUIRED`**. Manager overrides (`crm.opportunities.stage.override`) CANNOT bypass Party requirement, tenant isolation, record visibility, or concurrency rules!
     5. **Transition Direction & Override Check (`PD-3`)**: Let the active stages be ordered by `SortOrder` (`idxCurrent`, `idxTarget`).
        - If `idxTarget == idxCurrent + 1` (adjacent forward): requires `crm.opportunities.stage` + current stage `RequiredExitFields` satisfied (`422 CRM_STAGE_EXIT_FIELDS_MISSING` with `errors` listing missing fields).
        - If `idxTarget > idxCurrent + 1` (skip forward) or `idxTarget < idxCurrent` (move backward): requires `crm.opportunities.stage` **AND** `_currentUser.HasPermission("crm.opportunities.stage.override")` (`403 CRM_STAGE_OVERRIDE_FORBIDDEN` if missing) **AND** non-empty `reason` (`>= 5` chars, `422 CRM_OVERRIDE_REASON_REQUIRED` if missing). Required exit fields of skipped/current stages are enforced unless satisfied.
3. **`POST /api/v1/crm/opportunities/{id}/close`**:
   - Requires `Status == Open` and matching `expectedRowVersion`.
   - If `outcome == "Won"`:
     - **Non-Bypassable `PD-1` Party Gate**: Requires verified non-null `opportunity.PartyId` (`422 CRM_OPPORTUNITY_PARTY_REQUIRED`).
     - Requires non-empty `closeNotes` (`PD-4`).
     - If `tenantId != HqTenantId` (customer tenant): requires `dealKind` in `{NewBusiness, Expansion, Renewal, Services}` and **rejects** non-null `hqOutcomeKind` (`422 CRM_VALIDATION_FAILED`).
     - If `tenantId == HqTenantId` (SCRIPE HQ): requires `hqOutcomeKind` in `{NewSaaS, ExistingTenantExpansion, DeliveryEngagement, PartnerEngagement, OtherCommercialOutcome}` (`PD-4`). If `hqOutcomeKind == ExistingTenantExpansion`, requires `targetExistingTenantId`.
     - **Zero Side-Effect Invariant**: `Won` saves `Status = Won`, `LastActiveStageKey = StageKey`, `StageKey = "default.closed_won"`, `ClosedAtUtc`, `CrmOpportunityStageHistory` (with transition label snapshots), and `ClosedWon` `CrmSalesActivity` in `CrmDbContext` ONLY—**never** invokes `ITenantProvisioner`, `Entitlements`, or `Finance`.
   - If `outcome == "Lost"`:
     - **`PD-1`**: `PartyId` is **not** required.
     - Requires valid `lossReasonCode` from tenant's controlled dictionary (`PD-4`); if `lossReasonCode == "competitor"`, requires non-empty `competitorName`.
4. **`POST /api/v1/crm/opportunities/{id}/reopen` (`PD-3`, `C1-B2`)**:
   - Requires `crm.opportunities.reopen`, `Status` in `{Won, Lost}`, matching `expectedRowVersion`, and non-empty `reason` (`>= 10` chars).
   - **HQ Fulfillment Hard-Block (`PD-3`)**: Queries `crm.fulfillment_requests` for `OpportunityId == id && !IsDeleted && State IN (Queued, PendingApproval, ManualReview, Succeeded)`. If **any** matching row exists, **rejects with `409 CRM_REOPEN_BLOCKED_BY_FULFILLMENT`**! (Only `Failed` or `Cancelled` fulfillment requests with zero active/succeeded siblings allow reopen.)
   - **Deterministic Active-Stage Restoration (Zero Stage-Retirement Branches)**: Because all 5 canonical `StageKey`s remain permanently active in P0, reopen restores `Status = Open` and `StageKey = opportunity.LastActiveStageKey` **unless** stages were reordered while closed such that `LastActiveStageKey` now has `SortOrder >= proposalStage.SortOrder` while `opportunity.PartyId == null`, in which case `PD-1` restores to the highest-`SortOrder` active stage strictly before `default.proposal` (`SortOrder < proposalStage.SortOrder`). Updates `StageLabelEnSnapshot`, `StageLabelArSnapshot`, and `PipelineVersionSnapshot` from the restored active stage, advances `RowVersion`, and records `Reopened` `CrmOpportunityStageHistory` + `CrmSalesActivity`.

### 7.3 Safe 5-Stage Pipeline Configuration Rules (`PUT /api/v1/crm/pipelines/default` — `D3/B`, `PD-2`, `C1-B2`, `C1-B4`, `SCRIPE-746`)
- Requires `crm.pipelines.manage` and pipeline `expectedRowVersion`.
- **Allowed Edits**: Update `NameEn`, `NameAr`, per-stage `LabelEn`, `LabelAr`, `ProbabilityPercent?` (`0..100` or `null`), `RequiredExitFieldsJson` (allowlisted field keys only: `estimatedAmount`, `targetCloseDate`, `partyId`, `primaryContactRole`, `solutionFitConfirmed`), and bounded `SortOrder` across the 5 active stages.
- **Fixed 5-Stage Set & Non-Bypassable `PD-1` Reorder Guards (`C1-B2`)**:
  - Payload `stages` MUST contain **all 5 and only the 5 canonical active `StageKey`s** (`default.discovery`, `default.qualification`, `default.solution_fit`, `default.proposal`, `default.negotiation`) with `sortOrder` values forming a **contiguous `1..5` permutation (`[1, 2, 3, 4, 5]`)**. Omitting any of the 5 keys, adding custom keys, duplicating a key, submitting non-contiguous or out-of-range sort orders, attempting to retire/deactivate a stage, or submitting terminal keys (`default.closed_won` / `default.closed_lost`) is **rejected with `422 CRM_PIPELINE_STAGE_SET_IMMUTABLE`**.
  - At least one pre-proposal stage (`default.discovery`, `default.qualification`, or `default.solution_fit`) must retain `SortOrder < proposalStage.SortOrder` so `PD-1` early-stage Party optionality remains reachable.
  - **Reorder Party Protection**: If any `Open`, `!IsDeleted` Opportunity in the tenant has `PartyId == null` and currently sits on a stage whose updated `SortOrder` would be `>= proposalStage.SortOrder`, the reorder is **rejected with `422 CRM_OPPORTUNITY_PARTY_REQUIRED_ON_REORDER`** until those deals link a canonical Party or move to an earlier stage.
- **Derived UI Flag**: In the pipeline representation, `requiresVerifiedParty` is derived strictly from `(stage.SortOrder >= proposalStage.SortOrder)`.
- **Immutable Historical Snapshots (`C1-B4`)**:
  - Bumps `CrmPipeline.Version` (`Version + 1`) and advances `RowVersion`.
  - Existing `CrmOpportunityStageHistory` rows are strictly append-only and **never** updated by stage rename or reorder operations, preserving exact transition-time EN/AR labels and `PipelineVersion` across every prior transition.

---

## 8. Cross-Module Intents (`WorkManagement`, `Communication`, `HQ Fulfillment`)

### 8.1 `WorkManagement` Follow-Up Tasks (`D5/B`, `SCRIPE-739`)
- `POST /api/v1/crm/activities/{id}/follow-up` verifies `crm.activities.followup` + `D4/B` visibility on the parent CRM entity, calls `ICrmFollowUpTaskService.CreateFollowUpWorkItemAsync` (passing deterministic `idempotencyKeyHash`), stores `WorkItemRefId` on a new `FollowUpLinked` `CrmSalesActivity`, and saves `CrmIdempotencyReceipt`. `WorkManagement` remains sole owner of task state (`Open`, `InProgress`, `Completed`, `Overdue`).

### 8.2 `Communication` Manual Outbound Sends (`D5/B`, `SCRIPE-740`)
- `POST /api/v1/crm/communications` verifies `crm.communications.send` + `D4/B` visibility + Party FLS access to recipient contact point, calls `ICrmOutboundCommunicationService.SendManualCommunicationAsync`, records `CommunicationSent` `CrmSalesActivity` with `CommunicationRefId`, and reads live canonical status (`Pending`, `Queued`, `Sent`, `Failed`) from `Communication` on timeline queries—never faking `"Sent"` on downstream failure.

### 8.3 HQ Commercial Fulfillment Handoff (`D6/C`, `PD-4`, `PD-6`, `SCRIPE-743`)
- **Three-Layer HQ Security Gate**:
  1. **Controller**: `[PermissionRequired("provider.sales.fulfillment.request")]` (`PlatformOnly = true` in `CrmPermissionProvider` — [`PermissionAuthorizationHandler.cs:78-85`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs#L78-L85) rejects any JWT with non-empty `tenantId` claim).
  2. **Application Handler**: Verifies `_currentUser.ClaimTenantId == null` **AND** `_currentUser.TenantId == configuredHqTenantId` (selected via audited `X-Tenant-Context` per [`CurrentUserService.cs:87-120`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Services/CurrentUserService.cs#L87-L120)), Opportunity `Status == Won`, non-empty `approvalEvidenceRef`, and `PD-1` verified `PartyId` on customer-bound outcomes (`NewSaaS`, `ExistingTenantExpansion`, `DeliveryEngagement`).
  3. **Destination Receiver (`IHqFulfillmentHandoffService`)**:
     - `NewSaaS`: Independently verifies caller holds `tenants.create`; executes deterministic operation-key reconciler (`operationKeyHash`) before `ITenantProvisioner` so retries after partial failure bind to the already-provisioned tenant without duplicate creation or company-name guessing.
     - `ExistingTenantExpansion`: Independently verifies caller holds Entitlements subscription-change authority (`subscriptions.assign` / `entitlements.manage`) and `targetExistingTenantId` exists; **never** creates a tenant.
     - `DeliveryEngagement` (`D6/C`), `PartnerEngagement`, `OtherCommercialOutcome`: Persists `CrmFulfillmentRequest` in `State = PendingApproval` / `ManualReview` with full audit trail and **zero** tenant/subscription side effects until target delivery/partner modules exist.

---

## 9. Per-Currency Reporting & Audited Export (`PD-5`, `SCRIPE-745`)

### 9.1 `GET /api/v1/crm/reports/pipeline`
- Applies `TenantId == tenantId && !IsDeleted` + `ICrmRecordVisibilityPolicy` (`D4/B`) in SQL **before** `GROUP BY`.
- When `estimatedAmount` is restricted for the caller via `IRestrictedFieldsResolver`, monetary sums are omitted (`null`) and `isAmountMasked = true`.
- **Zero Cross-Currency `SUM` (`PD-5`)**: All monetary metrics are grouped by `CurrencyCode` (`IReadOnlyList<CurrencyPipelineSummaryDto>`) and explicitly tagged `metricSemantics = "PipelineEstimate"`:
  ```json
  {
    "metricSemantics": "PipelineEstimate",
    "isAmountMasked": false,
    "openDealCount": 14,
    "qualifiedLeadCount": 9,
    "currencies": [
      {
        "currencyCode": "EGP",
        "openPipelineEstimate": 1420000.00,
        "wonEstimateInPeriod": 350000.00,
        "byStage": [
          { "stageKey": "default.discovery", "dealCount": 5, "stageEstimate": 420000.00 },
          { "stageKey": "default.proposal", "dealCount": 9, "stageEstimate": 1000000.00 }
        ]
      },
      {
        "currencyCode": "USD",
        "openPipelineEstimate": 95000.00,
        "wonEstimateInPeriod": 0.00,
        "byStage": [
          { "stageKey": "default.negotiation", "dealCount": 2, "stageEstimate": 95000.00 }
        ]
      }
    ]
  }
  ```

### 9.2 `POST /api/v1/crm/reports/export`
- Requires `crm.reports.export`, non-empty `exportPurpose` (`10..500` chars), bounded `maxRows` (`1..5000`; refuses with `422 CRM_EXPORT_ROW_CAP_EXCEEDED` rather than silently truncating if matching visible rows exceed `maxRows`), strict 3-scope `D4/B` SQL predicate (`Owner`, `Assigned Team`, or active `CrmRecordManagerGrant`), and full in-handler FLS column stripping across `crm.reports` + target CRM resource + `ICrmPartyReadService`.
- Returns `200 OK` `application/json` `CrmReportExportResponseDto` (`contentType`, `fileName`, `rowCount`, `maskedFieldKeys`, `content`; [`14_C1_WIRE_DTO_CATALOG.md#L587-L594`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L587-L594)) so [`FieldProjectionMiddleware.cs:282-332`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Middleware/FieldProjectionMiddleware.cs#L282-L332) (`GuardUnenforcedFileResponse`) passes cleanly for restricted callers with zero Core/Host middleware changes, and emits an immutable security/business audit event recording actor, tenant, filter criteria, `rowCount`, and `exportPurpose`.

---

## 10. Legacy `PlatformLead` Extraction & Single-Writer Safety (`SCRIPE-741`–`743`)

1. **Gate Separation**: `SCRIPE-741` is an independent HQ cutover gate ([`07_FINAL_ROADMAP_GATE_SPLIT.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/07_FINAL_ROADMAP_GATE_SPLIT.md)) and **never** blocks general tenant CRM foundations (`SCRIPE-732`, `748`, `744`) or tenant Slices 2–6. Read-only `SCRIPE-741` preflight against any live HQ DB requires explicit read-only operator approval (`NOT_VERIFIED` until run).
2. **Semantic Preservation Rules**:
   - `PlatformLead.Status == Converted` (`UpdateLeadStatusCommandHandler.cs:65-78`) is **not** proof of tenant provisioning: backfill verifies `ConvertedToTenantId` decryption (`IIdEncryptionService.TryDecrypt`) + Control Plane tenant existence, quarantining null/undecryptable/missing/multi-lead collisions in `CrmLegacyOrigin.RowDisposition = QuarantinedTenantRef` with **zero** auto-provisioning.
   - `PlatformLead.Status == Closed` distinguishes `DELETE /api/v1/leads/{id}` (`"Deleted by admin."` at `LeadsController.cs:314-325` → `WasDeletedByAdmin = true`) from normal `POST /api/v1/leads/{id}/close`, preserving `LegacyLifecycleStatus = "Closed"` and never fabricating `Opportunity.Status = Lost`.
   - Preserves `LeadActivity` and `LeadCommunicationLog` UTC timestamps, custom-field values attached to legacy lead IDs (`useLeadsViewModel.ts:42-43`), and approved PII/FLS classification with **zero email re-sends**.
3. **Single-Writer Cutover & Rollback (`Crm:HqPlatformSalesCutoverMode`)**:
   - Modes: `LegacyOnly` (default) → `LegacyWriterWithCrmShadow` → `CrmSingleWriter`. Only **one** module owns authoritative writes at any instant; flipping back to `LegacyOnly` + idempotent delta replay provides non-destructive rollback without deleting CRM history or auto-deleting provisioned tenants.

---

## 11. Frontend Sub-Module Architecture, Design System & Figma Mapping (`SCRIPE-744`)

### 11.1 Strict Sub-Module MVVM & Safe Transport Retry
- **Directory Layout (`SCRIPE-Frontend/src/modules/crm/`)**:
  - Root contains **only** `di.ts` (wired via `getModuleApiService("CRM")`) and `index.ts` (zero root `src/` or `locales/`).
  - Sub-modules: `overview`, `leads`, `accounts`, `contacts`, `opportunities`, `activities`, `reports`, `pipeline-settings`, each owning `locales/{sub}.en.ts` + `{sub}.ar.ts` registered in `src/core/locales/module-registry.ts`.
  - Strict flow: `View → ViewModel (hook) → Repository → Mapper → Service → IApiService`. Zero DTO or `IApiService` imports in Views/ViewModels; zero optional-chaining dependency mismatches in hooks (React 19 Compiler safe).
- **Idempotent Client Mutation Retry ([`api.interface.ts:5-17,75-80`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/interfaces/api.interface.ts#L75-L80))**:
  - ViewModel generates one stable UUID `idempotencyKey` per user submit/drag intent and passes `{ idempotencyKey }` through Repository → Service → `api.postWithRetry` (or `api.post` with `Idempotency-Key` header) **only** for the server-idempotent `POST` endpoints in §4.1. Changing form payload fields mints a fresh `idempotencyKey`.

### 11.2 Design System Mandate & Figma (`Rs52a0iYvSDRIXwFFxb8ug`) Subordination
- **Tokens & Primitives (`ui-components.md`)**: Exclusively `@core/ui/*` (`<Card>`, `<Button>`, `<Input>`, `<Select>`, `<Dialog>`, `<Badge>`, `<Tabs>`, `<Table>`) and `--nx-*` semantic tokens (`bg-nx-ground`, `bg-nx-surface`, `bg-nx-raised`, `border-nx-line`, `text-nx-ink`, `text-nx-ink-2`, `text-nx-ink-3`). **Ink-on-Lime Law**: `text-nx-on-fill` (`#0d0d0e`) on `--nx-accent-fill` (`#c6ff00`)—never `text-white`. Zero resting card shadows (`shadow-*` prohibited on resting cards) and zero hardcoded Figma dark hexes (`#090D12`, `#12191E`, `#C4F70F`).
- **Explicit Figma Visual Divergences Subordinated to Approved Decisions**:
  1. **Kanban `#8:2` (6 columns including `Closed Won`) → 5 Active Stages (`PD-2`)**: Render the 5 active stages from `GET /api/v1/crm/pipelines/default` as columns + explicit `Close Won` / `Close Lost` modal (`CloseOpportunityDialog` → `POST .../close`), keyboard `"Move to stage..."` menu on every card, `aria-live="assertive"` announcements, and deterministic snap-back + `#76:1196` warning banner on `403`/`409`/`422`.
  2. **Pipeline Studio `#10:2` (4 pipelines) → Single Default Pipeline (`D3/B`)**: Hide multi-pipeline switcher tabs and automation builders in P0.
  3. **Command Center `#5:2` & Settings `#13:2`**: Group all KPIs by `CurrencyCode` labeled **Pipeline Estimates** (`PD-5`); defer AI forecast rings, runtime custom-field builder, and auto-routing rules beyond P0.
  4. **Account 360 `#6:767` & Deal Cockpit `#9:2` HQ Widgets**: Render HQ outcome kinds and Fulfillment Request panel **only** when authenticated platform session holds `provider.sales.fulfillment.request` inside `HqTenantId` (`PD-4`, `PD-6`).
  5. **States & RTL (`#46:453`–`#46:492`, `#56:471`, `#63:703`, `#65:757`–`#66:877`)**: Every screen implements real Loading, Empty, Network Error, and `403` Permission Denied states plus responsive desktop/tablet/mobile (`390×844`) EN/AR RTL parity.

---

## 12. Mandatory Verification & Acceptance Matrix

| Verification Area | Required Automated / Inspected Proof Before Slice Sign-Off |
|---|---|
| **Multi-Tenant & Context Fail-Closed** | Disposable PostgreSQL tests: Tenant A cannot read/update/qualify/stage-move/close/reopen/export Tenant B rows using Tenant B encrypted IDs (`404`); null `TenantId` (including platform super-admin without `X-Tenant-Context`) fails closed (`403`); `!IsDeleted` enforced on every query and `CrmEntityExistenceChecker`. |
| **`D4/B` Sole 3-Scope Visibility (`C1-B1`)** | Rep A (Team 1) vs Rep B (Team 2) vs Team 1 Colleague vs Granted Manager vs **ungranted tenant/protected admin**: list `totalCount`, search, `GET /{id}`, `CrmEntityExistenceChecker`, `GET /reports/pipeline` `SUM`/`COUNT`, and `POST /reports/export` exclude out-of-scope rows with zero count leakage; zero `crm.records.read_all` permission or fourth allow path exists. |
| **PBAC & Polymorphic Bridge (`C1-B3`)** | `CrmPermissionProvider` tests assert exact `32` permissions (`27` HTTP + `5` bridge: `crm.{leads,accounts,contacts,opportunities}.view` + `crm.contacts.update`), `DefaultRoles` sync, route non-conflation (`.view` rejected on HTTP `.read`; `.read` without `.view` rejected by `EntityReadAuthorizer`/`CustomFields`), and `404` when caller holds `.view`/`.update` without `D4/B` visibility. |
| **FLS & Party Non-Inference** | Restricted `estimatedAmount` / `submissionEmail` / Party `email`+`phone`: stripped on read, blocked on write, excluded from SQL search predicates, and `MatchBasis`/candidate rows suppressed when matched only on restricted fields. |
| **HQ `PlatformOnly` 6-Case Matrix** | HTTP tests across: (1) customer-tenant admin (`403`), (2) customer-tenant admin with stale `PlatformOnly` role grant (`403` via `PermissionAuthorizationHandler.cs:78-85`), (3) protected super-admin without `X-Tenant-Context` (`403`), (4) protected/platform admin with `X-Tenant-Context = CustomerTenantId` (`403` and negative test for protected admin with non-empty JWT `tenantId` claim), (5) authorized platform admin with `X-Tenant-Context = HqTenantId` (`200/201`), (6) permission revocation + cache invalidation (`403`). |
| **`PD-1`–`PD-4`, Fixed 5 Stages (`C1-B2`) & Transition History (`C1-B4`)** | Seed & `GET /pipelines/default` return **all 5** active `StageKey`s; `PUT /pipelines/default` rejects `< 5` / `> 5` stages or retired/terminal keys (`422 CRM_PIPELINE_STAGE_SET_IMMUTABLE`); Opportunity created without `PartyId` (`201`); move to `default.proposal` (or any reordered stage `>= proposal`) or `close Won` without `PartyId` returns `422 CRM_OPPORTUNITY_PARTY_REQUIRED` **even with `crm.opportunities.stage.override`**; create → move → close → reopen → rename/reorder stages leaves `OpportunityStageHistoryItemDto` transition `fromStageLabel*`/`toStageLabel*` and `pipelineVersion` unchanged (`C1-B4`); `reopen` blocked (`409`) when `CrmFulfillmentRequest` is `Queued`/`PendingApproval`/`ManualReview`/`Succeeded`. |
| **Wire DTOs (`C1-B5`), Concurrency, Replay & Crash Recovery** | Schema contract tests across all 35 operations in [`14_C1_WIRE_DTO_CATALOG.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md) (recursive encrypted wire IDs with zero raw `Guid`s, 24-char Base64 16-byte `rowVersion` → `409`, `Idempotency-Key` `PayloadVersion = 1` replay/mismatch `409`/revoked-authority `403`/`404`, JSON `CrmReportExportResponseDto` passing `FieldProjectionMiddleware` + `422 CRM_EXPORT_ROW_CAP_EXCEEDED`); `PartyKernel` mid-sequence crash recovery with zero duplicate `Party`/`ContactPoint`/`PartyRelationship` rows. |
| **Multi-DB & Honest Provider Reporting** | Migrations generated via `scripe db` for `PostgreSql`, `SqlServer`, and `Oracle`; relational integration suite green on approved disposable **PostgreSQL**; `SqlServer` and `Oracle` SQL/model diffs inspected and reported as **`NOT_VERIFIED`** unless executed against live SQL Server/Oracle engines. |
| **Frontend Real-API, RTL & A11y** | Zero mock services in slice acceptance; pointer + keyboard `"Move to stage..."` Kanban + `aria-live` + rollback on `403`/`409`/`422`; EN/AR `validate-locales` 100%; desktop/tablet/mobile LTR+RTL screenshots compared against Figma MCP nodes. |

---

## 13. Immutable Contract Evolution Log (`R1` → `R2` → `C1-RC1` → `C1-RC2`)

| Revision | Date | Summary of Contract Changes |
|---|---|---|
| **`R1` (`06_` Draft)** | `2026-10-27` | Initial candidate C1 baseline after RC2 `D1`–`D6` errata correction; `D1`–`D6` unsigned; mixed `/move-stage` vs `/stage` references in companion docs. |
| **`R2` (`06_` Reconciled)** | `2026-10-27` | Reconciled all Codex Goal 02 findings (`B1`–`B10`): optional `Opportunity.PartyId?` (`RC2:107`), 5 active `StageKey`s + terminal `Won`/`Lost`, unified `POST .../stage` & `.read` permissions, narrowed per-command `PartyKernel` UoW atomicity + `CreatePartyRelationship` receipt gap, and `BaseDbContext.cs:151-154` `!IsDeleted` rule. |
| **`C1-RC1` (`05_` Release Candidate)** | `2026-10-27` | Integrated settled owner conversation decisions (`CRM-P0-OWNER-DECISIONS-2026-10-27`: `D1`–`D6` = `B/B/B/B/B/C` & `PD-1`–`PD-6`); replaced non-existent `[PermissionAuthorize]` with compiled `[PermissionRequired]` (`AuthorizationAttributes.cs:11`); surfaced bounded `ENG-OPEN-01` (`.read` vs compiled `EntityReadAuthorizer.cs:82` `.view` & `CustomFields` `.update`); added `CrmEntityExistenceChecker` `D4/B` non-oracle rule, `CrmRecordManagerGrant`, `CrmPartyOperationCorrelation`, 30-day idempotency retention + revoked-authority replay denial, `Iso4217.IsActive` validation, and `SCRIPE-748` backend foundation alignment. |
| **`C1-RC2` (`05_` + `14_` Remediated Candidate)** | `2026-10-28` | Remediated all five `2026-10-28` Codex blockers ([`11_CODEX_FINAL_C1_REVIEW_VERDICT.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/11_CODEX_FINAL_C1_REVIEW_VERDICT.md), [`12_CODEX_CONTRACT_TEST_AND_RISK_MATRIX.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/12_CODEX_CONTRACT_TEST_AND_RISK_MATRIX.md)): **(1) `C1-B1`** removed `crm.records.read_all` everywhere and locked `ICrmRecordVisibilityPolicy` (§3.3) to the sole 3 approved `D4/B` scopes (`Owner`, `Assigned Team`, active `CrmRecordManagerGrant`), including for protected/admin roles absent a separate approved policy change; **(2) `C1-B2`** fixed the P0 pipeline at all 5 canonical active `StageKey`s (§2.2, §4.1, §7.1–§7.3), removing `IsRetired`/`RetiredAtUtc`, stage retirement, `"5+"`, `>= 2` floor, and `CRM_STAGE_HAS_OPEN_OPPORTUNITIES`; **(3) `C1-B3`** resolved `ENG-OPEN-01` normatively via `Option A` (§3.2, zero Core edits), enumerating all `32` `CrmPermissionProvider` entries (`27` HTTP + `5` `.view`/`.update` polymorphic bridges), role mappings, non-conflation, and dual denial rules; **(4) `C1-B4`** added atomic `FromStageLabelEnSnapshot?`, `FromStageLabelArSnapshot?`, `ToStageLabelEnSnapshot`, and `ToStageLabelArSnapshot` to `CrmOpportunityStageHistory` (§2.2, §7.2) and `OpportunityStageHistoryItemDto`; **(5) `C1-B5`** added normative [`14_C1_WIRE_DTO_CATALOG.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md) covering all 35 P0 operations, recursive encrypted wire IDs vs. internal `Guid`s, `PayloadVersion = 1` replay/expiry, `FieldProjectionMiddleware`-safe JSON export, and `PROPOSED` `ICrmPartyReadService`/`ICrmPartyWriteFacade` contact/relationship shapes with authenticated `ICurrentUser` actor + explicit `CrmPartyReadPurpose`. Status: **`C1-RC2 — READY FOR CODEX FOCUSED DELTA REVIEW` (`NOT FROZEN`)**. |
