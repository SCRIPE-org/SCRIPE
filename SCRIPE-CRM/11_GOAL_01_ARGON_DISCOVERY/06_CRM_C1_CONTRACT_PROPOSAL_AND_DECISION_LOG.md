# 06 — Proposed CRM C1 Contract Baseline & Decision Log (`SCRIPE-731` — `R2 + Goal 03 Sync`)

> **Contract Status**: **`PROPOSED — SUPERSEDED BY C1-RC1 RELEASE CANDIDATE (`NOT FROZEN`)`**  
> **Canonical C1 Release Candidate**: **[`SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md)** (`Status: C1-RC1 — READY FOR TARGETED CODEX TECHNICAL REVIEW`, `NOT FROZEN`).  
> **Gate Condition**: On `2026-10-27`, the Founder/Product Owner approved `D1`–`D6` (`B / B / B / B / B / C`) and `PD-1`–`PD-6` in conversation (`CRM-P0-OWNER-DECISIONS-2026-10-27`, synced in [`01_FOUNDER_DECISION_RECORD.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/01_FOUNDER_DECISION_RECORD.md), [`RC2_SIX_DECISIONS_SIGNOFF.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/02_PRODUCT/RC2_SIX_DECISIONS_SIGNOFF.md), and `SCRIPE-730` comment `10548`). **`C1` itself remains `NOT FROZEN`** pending Codex Final C1 Contract Gate review ([`09_CODEX_C1_REVIEW_HANDOFF.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/09_CODEX_C1_REVIEW_HANDOFF.md)) and explicit `SCRIPE-731` version freeze.  
> **Revision**: **`R2 Reconciled + Goal 03 Decision Sync (2026-10-27)`** — Updates superseded `PENDING OWNER SIGNOFF` product-decision markers and controller attribute naming (`[PermissionRequired]` per [`AuthorizationAttributes.cs:11`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/AuthorizationAttributes.cs#L11)); see `05_CRM_C1_RELEASE_CANDIDATE.md` for the full versioned `C1-RC1` specification and immutable `R1 → R2 → C1-RC1` change log.

---

## 1. Domain Ownership & Aggregate Boundaries (`PROPOSED`, Grounded in `RC2:101-113`)

### 1.1 Physical Module & Schema Ownership
- **Backend Projects (`SCRIPE-Backend/src/Modules/CRM/`)**: `CRM.Domain`, `CRM.Application`, `CRM.Infrastructure`, plus thin HTTP controllers under `SCRIPE-Backend/src/Host/API/Controllers/CRM/`.
- **Persistence Boundary**: Dedicated schema `"crm"` in Single-DB mode; independent `Database:Modules:CRM` connection string in Multi-DB mode. `CrmDbContext : BaseDbContext` sets `ModuleName => "CRM"` and `IncludeOutboxInMigrations => true` (ADR-011 `crm.outbox_messages` & `crm.inbox_messages`).
- **Provider Scope ([`shared-foundations-generation.md:23`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/shared-foundations-generation.md#L23))**: Generate migrations via `scripe db` for `PostgreSql`, `SqlServer`, and `Oracle`. Execute live integration acceptance against an approved disposable **PostgreSQL** instance; review `SqlServer` and `Oracle` migration/translation artifacts separately and report runtime status as **`NOT_VERIFIED`** unless executed against those engines.
- **Cross-Module Ownership Boundaries**:
  - `PartyKernel` (`party` schema) owns canonical `Party`, `PartyPerson`, `PartyOrganization`, `ContactPoint`, and `PartyRelationship`. CRM stores opaque `PartyId` (`Guid`) references only—zero copied legal names, tax IDs, addresses, or contact-point masters, and **zero** cross-`DbContext` transactions.
  - `WorkManagement` owns executable follow-up tasks (`WorkItem`); `Communication` owns outbound message dispatch/delivery logs; `Control Plane` / `Entitlements` owns tenant provisioning and subscriptions; `Finance` owns invoices, cash, and recognized revenue.

### 1.2 Candidate C1 Aggregates & Invariants (`crm` Schema)

| Aggregate / Entity | Table (`crm.*`) | Key Fields & Domain Invariants | Owner Gate |
|---|---|---|---|
| **`CrmLead`** | `crm.leads` | `TenantId` (non-null `Guid`), `Id`, `LifecycleStatus` (`New`, `Working`, `Qualified`, `Converted`, `Disqualified`), `SubmissionSnapshot` (`CompanyName`, `ContactName`, `Email`, `Phone`, `Message`), `InterestSnapshot`, `DiscoverySnapshot`, `Source` / `SourceReference`, `ReceivedAtUtc`, optional `OrganizationPartyId?` / `PersonPartyId?` / `AccountId?`, `OwnerUserId`, `OwnerTeamId?`, `QualificationDecision?`, `QualificationReason?`, `QualifiedByUserId?`, `IdempotencySourceKey?`, `RowVersion`. **Invariant**: Represents one commercial inquiry/intent—never a canonical company/person master. | `D1`, `D4` |
| **`CrmAccountPartyRef`** | `crm.account_party_refs` | `TenantId`, `Id` (`AccountId`), `PartyId` (unique active ref per `(TenantId, PartyId)`), `PartyTypeSnapshot` (`Organization` or `Person`), commercial tier/preferences, `OwnerUserId`, `OwnerTeamId?`, `RowVersion`. **Invariant**: Commercial overlay only; canonical attributes are read via `ICrmPartyReadService`. | `D1`, `D4` |
| **`CrmOpportunity`** | `crm.opportunities` | `TenantId`, `Id`, `Title`, **optional `LeadId?`, optional `AccountId?`, optional `PartyId?`** ([`CRM_P0_DECISION_PACKAGE_RC2.md:107`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md#L107)), `PipelineId`, `StageId`, `StageKey`, `StageLabelSnapshot`, `PipelineVersionSnapshot`, `OwnerUserId`, `OwnerTeamId?`, `DealKind` / `OutcomeKind?`, `EstimatedAmount` (`decimal(18,2)`), `CurrencyCode` (`char(3)` ISO 4217), `TargetCloseDate?`, `Status` (`Open`, `Won`, `Lost`), `LossReasonCode?`, `CloseNotes?`, `ApprovalEvidenceRef?`, `ClosedAtUtc?`, `ClosedByUserId?`, `DirectCreateSource?`, `DirectCreateRationale?`, `RowVersion`. **Invariant (`PD-1` approved `2026-10-27`)**: Commercial pipeline estimate only; `PartyId?` is optional at create/discovery and **mandatory before `default.proposal`, `Won` closure, or customer-bound HQ fulfillment** (never bypassable by stage override; `Lost` needs no `PartyId`). | `D1/B`, `D2/B`, `PD-1`, `PD-4`, `PD-5` |
| **`CrmPipeline`** & **`CrmPipelineStage`** | `crm.pipelines`, `crm.pipeline_stages` | `TenantId`, `Id`, `Version`, immutable `StageKey`, `SortOrder`, `LabelEn`, `LabelAr`, `RequiredExitFieldsJson`, `ProbabilityPercent?` (optional metadata per `PD-2`), `IsActive`, `IsRetired`, `RowVersion`. **Invariant**: `StageKey` is never renamed or reused once referenced; retiring preserves historical snapshots. | `D3`, `PD-2`, `PD-3` |
| **`CrmOpportunityPartyRole`** | `crm.opportunity_party_roles` | `TenantId`, `OpportunityId`, `PartyId`, `RoleCode` (`Buyer`, `DecisionMaker`, `Signatory`, `BillingContact`, `Champion`, `TechnicalEvaluator`), `ValidFromUtc`, `ValidToUtc?`, `Provenance`. | `D1` |
| **`CrmSalesActivity`** | `crm.sales_activities` | Append-only (`Entity<Guid>`, `ITenantAwareEntity`): `TenantId`, `LeadId?`, `OpportunityId?`, `AccountId?`, `ActivityKind` (`Note`, `CallLog`, `MeetingLog`, `StageMoved`, `OwnerAssigned`, `ClosedWon`, `ClosedLost`, `Reopened`, `FollowUpLinked`, `CommunicationSent`), `ActorUserId`, `OccurredAtUtc`, `PayloadJson`, `WorkItemRefId?`, `CommunicationRefId?`. | `D5` |
| **`CrmFulfillmentRequest`** | `crm.fulfillment_requests` | `TenantId` (`HqTenantId`), `OpportunityId`, `RequestKind` (`NewSaaS`, `ExistingTenantExpansion`, `DeliveryEngagement`, `PartnerEngagement`, `OtherCommercialOutcome`), `IdempotencyKey`, `ApprovalEvidenceRef`, `PayloadSnapshotJson`, `PayloadVersion`, `State` (`Queued`, `PendingApproval`, `Succeeded`, `Failed`, `ManualReview`), `RetryCount`, `ExternalTargetTenantId?`, `ExternalReference?`, `ErrorClassification?`, `RequestedAtUtc`, `CompletedAtUtc?`, `RowVersion`. | `D6`, `PD-6` |
| **`CrmLegacyOrigin`** | `crm.legacy_origins` | `TenantId`, `TargetEntityType`, `TargetEntityId`, `SourceSystem` (`"Entitlements.PlatformLead"`), `SourceEntityName`, `SourceEntityId` (`Guid`), `SourceVersion`, `ImportedAtUtc`, `SourceChecksum`, `RowDisposition`. Unique on `(TenantId, SourceSystem, SourceEntityName, SourceEntityId)`. | `SCRIPE-741`/`742` |
| **`CrmIdempotencyReceipt`** | `crm.idempotency_receipts` | `TenantId`, `OperationKey`, `IdempotencyKeyHash`, `RequestPayloadHash`, `PayloadVersion`, `ResponseStatusCode`, `ResponseBodyJson`, `CreatedAtUtc`, `ExpiresAtUtc`. Unique on `(TenantId, OperationKey, IdempotencyKeyHash)`. | C1 Core |

---

## 2. Tenant Isolation, PBAC, Object ACL & Field-Level Security (FLS)

1. **Tenant Isolation & Soft-Delete Enforcement (`VERIFIED_LOCAL_SOURCE` — [`BaseDbContext.cs:151-154, 451-483`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L151-L154))**:
   - `CrmDbContext` calls `ApplyTenantFilters(modelBuilder)` and configures non-nullable `TenantId` (`IsRequired()`) on all CRM tables.
   - Because `BaseDbContext.cs:151-154` intentionally omits a global `!IsDeleted` query filter due to Oracle EF boolean filter limitations, **every** CRM query/handler must fail closed if `_currentUser.TenantId == null` (`Guid.Empty` refused) and explicitly apply `.Where(x => x.TenantId == tenantId && !x.IsDeleted)` in SQL.
2. **PBAC & Protected-Admin Boundary (`VERIFIED_LOCAL_SOURCE` — [`PermissionAuthorizationHandler.cs:55-85`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs#L55-L85), [`AdminSecurityService.cs:41`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/AdminSecurityService.cs#L41))**:
   - Standard tenant CRM permissions use `crm.<resource>.<verb>` (`read`, `create`, `update`, `qualify`, `stage`, `stage.override`, `close`, `reopen`, `assign`, `followup`, `send`, `manage`, `export`). Note: **`.read` is canonical across CRM** (never `.view`, except when checking existing `PartyKernel` `parties.view`).
   - HQ fulfillment uses `PlatformOnly` permission `provider.sales.fulfillment.request` and additionally verifies `tenantId == configuredHqTenantId`.
   - Platform super-admins (`TenantId == null`) have no ambient tenant context and fail closed (`403`/`400`) on tenant CRM endpoints unless an explicit audited `X-Tenant-Context` session is active.
3. **Object-Level Record Visibility (`D4/B` — Approved in Conversation `2026-10-27`)**:
   - Central specification `ICrmRecordVisibilityPolicy` applies the owner-approved **`D4/B`** scope (`Owner + assigned team + explicit manager grants`; deny by default outside this scope) directly to `IQueryable<T>` **before** `CountAsync`, sorting, pagination, lookup resolution, `IEntityExistenceChecker`, report `SUM`/`COUNT`, and export.
   - Out-of-scope, soft-deleted, or foreign-tenant record IDs return an indistinguishable **`404 Not Found`**.
4. **Field-Level Security (FLS)**:
   - CRM evaluates `IRestrictedFieldsResolver` for CRM fields (`EstimatedAmount`, `CloseNotes`, `SubmissionSnapshot.Email`, `SubmissionSnapshot.Phone`) and delegates canonical Party field masking (`email`, `phone`, `legal_name`, `display_name`) to `ICrmPartyReadService`. Restricted fields are stripped/masked before DTO serialization and excluded from search/filter predicates so unauthorized callers cannot infer values via search match counts.

---

## 3. Unified API Routes, Permissions & Candidate DTO Contracts (`PROPOSED`)

### 3.1 Canonical Endpoint & Permission Matrix (Aligned with `RC2:52,78,114-130`)

| Endpoint | Method | Permission (`[PermissionRequired]`) | Concurrency / Idempotency | Purpose |
|---|---|---|---|---|
| `/api/v1/crm/leads` | `POST` | `crm.leads.create` | `Idempotency-Key` required | Create tenant-scoped Lead snapshot; never writes `party.*` |
| `/api/v1/crm/leads` | `GET` | `crm.leads.read` | `D4` ACL + FLS; `pageSize <= 100` | Paginated Lead list & bounded safe search |
| `/api/v1/crm/leads/{id}` | `GET` | `crm.leads.read` | Non-enumerating `404` | Lead detail + masked Party candidate hints |
| `/api/v1/crm/leads/{id}/qualify` | `POST` | `crm.leads.qualify` | `expectedRowVersion` + `Idempotency-Key` | Record `Qualified`/`Disqualified` decision + optional conversion to Opportunity |
| `/api/v1/crm/leads/{id}/link-party` | `POST` | `crm.leads.qualify` + `parties.view` | `expectedRowVersion` + `Idempotency-Key` | Link existing `PartyId` or create via `ICrmPartyWriteFacade` (`#17:987`) |
| `/api/v1/crm/accounts` & `/accounts/{id}` | `GET`, `POST` | `crm.accounts.read`, `crm.accounts.create` | `D4` ACL + Party FLS; `POST` `Idempotency-Key` | Party-backed Account directory & Account 360 (`#6:490`, `#6:767`) |
| `/api/v1/crm/contacts` & `/contacts/{id}` | `GET`, `POST` | `crm.contacts.read`, `crm.contacts.create` | `D4` ACL + Party FLS; `POST` `Idempotency-Key` | Party-backed Contacts & relationship roles (`#7:2`) |
| `/api/v1/crm/opportunities` | `GET`, `POST` | `crm.opportunities.read`, `crm.opportunities.create` | `POST` `Idempotency-Key`; gated by `D2` | List or create Opportunity (`LeadId?`, `AccountId?`, `PartyId?` per `PD-1`) |
| `/api/v1/crm/opportunities/{id}` | `GET`, `PUT` | `crm.opportunities.read`, `crm.opportunities.update` | `PUT` requires `expectedRowVersion` | Deal Workspace read & non-stage commercial field update (`#9:2`) |
| `/api/v1/crm/opportunities/{id}/stage` | `POST` | `crm.opportunities.stage` (+ `crm.opportunities.stage.override` for skip/back) | `expectedRowVersion` + `Idempotency-Key` | **Single canonical stage transition endpoint** (`422` missing exit fields, `403` unpermitted override, `409` stale `RowVersion`) |
| `/api/v1/crm/opportunities/{id}/close` | `POST` | `crm.opportunities.close` | `expectedRowVersion` + `Idempotency-Key` | Terminal `Won` / `Lost` transition with close facts (`PD-4`); zero Control Plane side effects |
| `/api/v1/crm/opportunities/{id}/reopen` | `POST` | `crm.opportunities.reopen` | `expectedRowVersion` + `Idempotency-Key` | Manager reopen of terminal deal with mandatory `reason` (`PD-3`) |
| `/api/v1/crm/leads/{id}/owner` & `/opportunities/{id}/owner` | `PUT` | `crm.records.assign` | `expectedRowVersion` | Assign/reassign `ownerUserId` / `ownerTeamId` |
| `/api/v1/crm/activities` | `GET`, `POST` | `crm.activities.read`, `crm.activities.create` | Append-only (`POST` `Idempotency-Key`) | Immutable `SalesActivity` timeline (`#11:2`) |
| `/api/v1/crm/activities/{id}/follow-up` | `POST` | `crm.activities.followup` | `Idempotency-Key` required | Create linked `WorkManagement` `WorkItem` via `ICrmFollowUpTaskService` |
| `/api/v1/crm/communications` | `POST` | `crm.communications.send` | `Idempotency-Key` required | Dispatch manual communication via `ICrmOutboundCommunicationService` |
| `/api/v1/crm/opportunities/{id}/fulfillment-requests` | `POST` | `provider.sales.fulfillment.request` (`PlatformOnly`, HQ only) | `expectedRowVersion` + `Idempotency-Key` | Durable HQ `CrmFulfillmentRequest` (`SCRIPE-743`, `D6`, `PD-6`) |
| `/api/v1/crm/pipelines/default` | `GET`, `PUT` | `crm.pipelines.read`, `crm.pipelines.manage` | `PUT` requires `expectedRowVersion` | Tenant default pipeline & stage configuration (`#10:2`, `#17:723`) |
| `/api/v1/crm/reports/pipeline` | `GET` | `crm.reports.read` | Pre-aggregation `D4` ACL + currency grouping | Scoped overview & pipeline metrics (`#5:2`, `#12:2`) |
| `/api/v1/crm/reports/export` | `POST` | `crm.reports.export` | Bounded row limit + mandatory `exportPurpose` audit | Audited CSV/JSON export of caller-visible report/list rows (`RC2:52`) |

### 3.2 Key Candidate Request / Response DTO Schemas (`System.Text.Json`, camelCase)
```json
// POST /api/v1/crm/opportunities/{id}/stage  (Headers: Idempotency-Key: <uuid>)
{
  "targetStageKey": "default.proposal",
  "expectedRowVersion": "AAAAAAAAB9E=",
  "reason": "Optional on adjacent move; REQUIRED when skipping stages or moving backward with crm.opportunities.stage.override"
}

// POST /api/v1/crm/opportunities/{id}/close  (Headers: Idempotency-Key: <uuid>)
{
  "outcome": "Won",
  "dealKind": "NewBusiness",
  "hqOutcomeKind": null,
  "lossReasonCode": null,
  "competitorName": null,
  "closeNotes": "Signed annual order form.",
  "approvalEvidenceRef": null,
  "expectedRowVersion": "AAAAAAAAB9I="
}
```
- **Error Responses**: Structured ProblemDetails + stable machine `code`:
  - `400` / `422`: `crm.validation_failed` or `crm.stage_transition.missing_required_fields` (`missingFields: string[]`)
  - `403`: `crm.forbidden` (e.g., skip/backward stage move without `crm.opportunities.stage.override`)
  - `404`: Non-enumerating not-found (foreign tenant, soft-deleted, malformed encrypted ID, or out-of-scope `D4` row)
  - `409`: `crm.concurrency_conflict` (stale `expectedRowVersion`) or `crm.idempotency_payload_mismatch`

---

## 4. Encrypted IDs & Optimistic Concurrency

1. **Encrypted Entity IDs (`IIdEncryptionService`)**:
   - Every external route parameter (`{id}`) and DTO reference (`id`, `leadId`, `accountId`, `partyId`, `opportunityId`, `workItemRefId`, `communicationRefId`) is encrypted at the API boundary via `IIdEncryptionService.Encrypt(Guid)` and decrypted via `TryDecrypt`. Decryption failure returns non-enumerating `404 Not Found` (or `400` on malformed body reference) and never exposes raw `Guid` keys.
2. **Optimistic Concurrency (`IConcurrencyAwareEntity`)**:
   - All mutable CRM aggregates expose `rowVersion` as a Base64 string in read DTOs and require `expectedRowVersion` on `PUT`/`POST` state transitions. Concurrent modification returns `409 Conflict` (`crm.concurrency_conflict`), prompting UI state refresh/rollback.

---

## 5. Durable Idempotency & Recoverable Multi-Step Operations

- **Idempotency Receipt Discipline (`shared-foundations-generation.md:19`)**:
  - `POST /leads`, `POST /leads/{id}/qualify`, `POST /leads/{id}/link-party`, `POST /accounts`, `POST /contacts`, `POST /opportunities`, `POST /opportunities/{id}/stage`, `POST /opportunities/{id}/close`, `POST /opportunities/{id}/reopen`, `POST /activities/{id}/follow-up`, `POST /communications`, and `POST /opportunities/{id}/fulfillment-requests` require `Idempotency-Key`.
  - Receipt scope: `(TenantId, OperationKey, SHA256(IdempotencyKey))` with canonical `RequestPayloadHash` and `PayloadVersion = 1` committed inside the same `CrmDbContext` transaction as the business mutation and outbox message.
  - **Replay Rules**: Replays re-verify current caller authentication, tenant context, PBAC, and `D4` visibility before returning the stored response; same key + different payload hash returns `409 Conflict` (`crm.idempotency_payload_mismatch`).

---

## 6. PartyKernel Read/Write Integration & Partial-Failure Recovery

1. **Compiled Today (`VERIFIED_LOCAL_SOURCE`) vs. Proposed (`PROPOSED` in `SCRIPE-732`)**:
   - **Compiled**: `IPartyReader` (`PartyReader.cs:25-37` — internal tenant/existence check only; never used as an unmasked CRM UI DTO), `IEntityLookupRegistry` (`"party.person"`, `"party.organization"`), `IEntityTypeRegistry`, `IEntityExistenceRegistry`.
   - **Proposed (`SCRIPE-732`)**: `ICrmPartyReadService` (enforces `IPermissionChecker`, tenant scope, non-enumerating `NotFound`, and `IRestrictedFieldsResolver` FLS masking for summaries, bounded candidate search, and contact facts) and `ICrmPartyWriteFacade`.
2. **Narrowed Transaction & Recovery Contract (`VERIFIED_LOCAL_SOURCE` + `VERIFIED_BY_CODEX`)**:
   - In checked-out code, `CreatePersonCommandHandler.cs:91-130` (`Party` + `PartyPerson` + receipt) and `CreateOrganizationCommandHandler.cs:90-126` (`Party` + `PartyOrganization` + receipt) are each single-UoW saves, whereas `CreateContactPointCommandHandler.cs:40-115` is a **separate** save and `CreatePartyRelationshipCommandHandler.cs:37-98` is a **separate** save with **no** idempotency receipt today.
   - `SCRIPE-732` must add durable `(TenantId, KeyHash)` idempotency to `CreatePartyRelationshipCommandHandler` (or an explicit composite `PartyKernelDbContext` command) and execute deterministic step keys (`"{intentKey}:org"`, `"{intentKey}:person"`, `"{intentKey}:contact:{n}"`, `"{intentKey}:rel"`, then CRM link in `CrmDbContext`).
   - If CRM crashes after PartyKernel commits, client retry with the same `Idempotency-Key` replays completed PartyKernel receipts without duplicating Parties and finishes the `CrmDbContext` link; an unretried partial execution surfaces as an unlinked Party in `ICrmPartyReadService` candidate search and bounded reconciliation diagnostics without ever auto-deleting canonical `PartyKernel` rows.

---

## 7. Pipeline Stages & Terminal Outcomes (`RC2:74-78`, `PD-2`–`PD-4` — Approved in Conversation `2026-10-27`)

1. **Five Active Stages in Default Pipeline (`RC2:76`, `PD-2`)**:
   - `1. default.discovery` → `2. default.qualification` → `3. default.solution_fit` → `4. default.proposal` → `5. default.negotiation`.
   - Per approved `PD-2`, stage probability percentages are optional tenant metadata (no invented default `%` weights; unweighted monetary totals primary).
2. **Terminal Outcomes (`RC2:76-78`, `PD-3`, `PD-4`)**:
   - `default.closed_won` (`Status = Won`) and `default.closed_lost` (`Status = Lost`) are **terminal outcomes**, never active draggable Kanban columns and never moved via `POST .../stage` (must use `POST .../close`).
   - Skipping active stages or moving backward via `POST .../stage` requires `crm.opportunities.stage.override` + non-empty `reason` (`PD-3`) and **never** bypasses `PD-1` mandatory `PartyId` before `default.proposal` / `Won` / customer-bound fulfillment. Reopening `Won`/`Lost` uses `POST .../reopen` with `crm.opportunities.reopen` + `reason` (`PD-3`, blocked if any HQ `FulfillmentRequest` is active or succeeded).

---

## 8. HQ Fulfillment Boundaries (`RC2:56-65`, `D6/C`, `PD-6` — Approved in Conversation `2026-10-27`)

- Customer tenants **never** see HQ `OutcomeKind` options or `/fulfillment-requests` (`provider.sales.fulfillment.request` is `PlatformOnly` and restricted to `HqTenantId`).
- Closing an HQ Opportunity `Won` never calls `ITenantProvisioner` or creates subscriptions automatically; an authorized HQ operator submits `POST /api/v1/crm/opportunities/{id}/fulfillment-requests` with `approvalEvidenceRef`, dispatching `IHqFulfillmentHandoffService` across the 5 HQ `OutcomeKind`s (`NewSaaS`, `ExistingTenantExpansion`, `DeliveryEngagement` per `D6/C`, `PartnerEngagement`, `OtherCommercialOutcome`).

---

## 9. Entitlements Platform Sales Migration Contract (`SCRIPE-741`–`743`)

- Governed by the 6-stage single-writer strangler plan in [`04_ENTITLEMENTS_PLATFORM_SALES_SAFE_MIGRATION_INVENTORY.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/04_ENTITLEMENTS_PLATFORM_SALES_SAFE_MIGRATION_INVENTORY.md): read-only preflight (`SCRIPE-741`) → typed HQ fulfillment handoff (`SCRIPE-743`) → idempotent HQ backfill via `CrmLegacyOrigin` (`SCRIPE-742` Phase A) → shadow reads & `/contact-sales` `Crm:HqPlatformSalesCutoverMode` switch (`Phase B`) → single-writer cutover & non-destructive rollback rehearsal (`Phase C`).

---

## 10. Frontend Contracts & Figma Implementation Mapping (`SCRIPE-744`)

- **Module Layout**: `SCRIPE-Frontend/src/modules/crm/` (`di.ts`, `index.ts` only at root) with 8 sub-modules (`overview`, `leads`, `accounts`, `contacts`, `opportunities`, `activities`, `reports`, `pipeline-settings`), each owning its own `locales/{sub}.en.ts` + `{sub}.ar.ts` registered in `core/locales/module-registry.ts`.
- **Strict MVVM Data Flow**: `View → ViewModel (hook) → Repository → Mapper → Service → IApiService` (`getModuleApiService("CRM")`). Zero `IApiService` or DTO imports in presentation layers.
- **Design System & Figma Subordination**:
  - Built exclusively with `@core/ui/*` primitives and semantic `--nx-*` tokens (`bg-nx-ground`, `bg-nx-surface`, `bg-nx-raised`, `border-nx-line`, `text-nx-ink`, `text-nx-on-fill` on Signal Lime; zero resting card shadows; zero raw Figma hexes).
  - Figma `#8:2` (6-column Kanban showing `Closed Won`) and `#10:2` (multi-pipeline selector) are subordinated to RC2 (`#48:431` governance note): render the **5 active stages** as columns plus header/card terminal `Close Won` / `Close Lost` actions (`#17:2` modal gap filled with `@core/ui/dialog`), keyboard `"Move Stage"` menu parity, `aria-live` announcements, and deterministic rollback + `#76:1196` guard banner on `403`/`409`/`422`.
