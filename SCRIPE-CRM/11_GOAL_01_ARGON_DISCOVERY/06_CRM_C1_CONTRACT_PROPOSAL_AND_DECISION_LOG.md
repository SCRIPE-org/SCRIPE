# 06 — CRM C1 Contract Proposal & Decision Log (`SCRIPE-731`)

> **Status**: `PROPOSED — DRAFT FOR OWNER & CODEX C1 FREEZE`  
> **Gate Condition**: This C1 contract proposal cannot be marked `FROZEN` until the owner signs off the 6 RC2 decisions (`SCRIPE-730`) and Codex completes its independent C1 contract review.

---

## 1. Bounded Context & Physical Module Layout

### 1.1 Backend Projects & Schema (`SCRIPE-Backend`)
- **Projects**:
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Domain/CRM.Domain.csproj`
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Application/CRM.Application.csproj`
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/CRM.Infrastructure.csproj`
  - `SCRIPE-Backend/src/Host/API/Controllers/CRM/` (`CrmLeadsController`, `CrmAccountsController`, `CrmContactsController`, `CrmOpportunitiesController`, `CrmPipelinesController`, `CrmActivitiesController`, `CrmReportsController`)
- **Database Schema & Provider Parity**:
  - Dedicated schema: `"crm"` in Single-DB mode; independent connection string `Database:Modules:CRM` in Multi-DB mode.
  - `CrmDbContext : BaseDbContext`:
    - `protected override string ModuleName => "CRM";`
    - `protected override bool IncludeTransactionalMessagingModel => true;` (ADR-011 `crm.outbox_messages` & `crm.inbox_messages`)
    - Calls `ApplyTenantFilters(modelBuilder);` in `OnModelCreating`.
    - Migrations generated via `scripe db add-migration InitialCrm -m CRM` for `PostgreSql`, `SqlServer`, and `Oracle`.

### 1.2 Frontend Module Layout (`SCRIPE-Frontend`)
- **Root**: `SCRIPE-Frontend/src/modules/crm/` (`di.ts`, `index.ts` ONLY — zero root `src/` or `locales/`).
- **Sub-Modules**:
  - `crm/overview` (primary sub-module; owns shared CRM nav/status locales + Overview screen `5:2`)
  - `crm/leads` (Leads Inbox `6:2`, Qualification `6:302`, New Lead `17:3`, Party Match `17:987`)
  - `crm/accounts` (Accounts directory `6:490`, Account 360 `6:767`)
  - `crm/contacts` (Contacts directory & drawer `7:2`)
  - `crm/opportunities` (Kanban `8:2`, Deal Workspace `9:2`, Create Opportunity `17:339`, Close Opportunity dialog)
  - `crm/activities` (My Activities execution desk `11:2`, timeline components, follow-up & manual comms triggers)
  - `crm/reports` (Reports & Analytics `12:2`)
  - `crm/pipeline-settings` (Pipeline Studio `10:2`, Stage Editor `17:723`, CRM Settings `13:2`)

---

## 2. Domain Aggregates, Entities & Ownership (`crm` Schema)

All mutable CRM aggregates inherit `AuditableEntity<Guid>` and implement `ITenantAwareEntity` (`Guid? TenantId`) and `IConcurrencyAwareEntity` (`byte[]? RowVersion`).

### 2.1 `CrmLead` (`crm.leads`)
- **Purpose**: Captures commercial buying intent before or independent of opportunity creation.
- **Fields**:
  - `Id` (`Guid`), `TenantId` (`Guid?` — required non-null for all tenant/HQ leads)
  - `Title` / `InquirySummary` (`string`, max 200)
  - `Source` (`CrmLeadSource`: `Website = 0`, `ContactSales = 1`, `PricingInquiry = 2`, `Referral = 3`, `Partner = 4`, `Event = 5`, `Outbound = 6`, `Import = 7`, `Other = 8`)
  - `Status` (`CrmLeadStatus` — *Proposed `RC2-D1`/`D2`*: `New = 0`, `Working = 1`, `Qualified = 2`, `Converted = 3`, `Disqualified = 4`)
  - `CustomerKind` (`CrmCustomerKind` — *Proposed `RC2-D1`*: `Organization = 0`, `Person = 1`)
  - **Immutable Intake Snapshot**: `SnapshotCompanyName` (`string?`), `SnapshotContactName` (`string`), `SnapshotEmail` (`string?`), `SnapshotNormalizedEmail` (`string?`), `SnapshotPhone` (`string?`), `SnapshotNormalizedPhone` (`string?`), `SnapshotWebsite` (`string?`), `SnapshotIndustry` (`string?`), `SnapshotCompanySize` (`string?`), `EstimatedValue` (`decimal?`), `CurrencyCode` (`string`, ISO 4217, max 3)
  - **Explicit Verified Party Links (Nullable until explicitly linked)**: `LinkedOrganizationPartyId` (`Guid?`), `LinkedPersonPartyId` (`Guid?`), `PartyLinkedAt` (`DateTime?`), `PartyLinkedByUserId` (`Guid?`)
  - **Ownership & Qualification**: `OwnerUserId` (`Guid?`), `OwnerTeamId` (`Guid?`), `Score` (`int`), `DisqualificationReasonCode` (`string?`), `QualificationNotes` (`string?`), `QualifiedAt` (`DateTime?`), `DisqualifiedAt` (`DateTime?`), `ConvertedOpportunityId` (`Guid?`), `ConvertedAccountId` (`Guid?`), `ConvertedContactId` (`Guid?`), `ConvertedAt` (`DateTime?`), `NextFollowUpAt` (`DateTime?`)
  - **Legacy Provenance (Nullable, populated for `SCRIPE-742` backfill)**: `LegacyOriginSystem` (`string?`), `LegacyOriginId` (`Guid?`), `LegacyRawStatus` (`string?`), `LegacyConvertedTenantId` (`Guid?`)
  - `RowVersion` (`byte[]?`)

### 2.2 `CrmAccount` (`crm.accounts`) & `CrmContact` (`crm.contacts`)
- **`CrmAccount`**: Commercial overlay over a canonical `PartyKernel` Party (`PartyId` `Guid`, unique per `(TenantId, PartyId)`). Stores commercial-only attributes (`AccountTier`, `CommercialStatus`, `OwnerUserId`, `OwnerTeamId`, `DefaultCurrencyCode`, `AnnualRevenueEstimate`, `LastCommercialActivityAt`, `RowVersion`). Canonical name, legal name, tax IDs, and addresses are resolved at read time from `PartyKernel` via FLS-safe contract (`SCRIPE-732`).
- **`CrmContact`**: Commercial overlay over a canonical `PartyKernel` Person (`PersonPartyId` `Guid`, unique per `(TenantId, PersonPartyId)`). Stores `PrimaryAccountId` (`Guid?`), `BuyingRole` (`DecisionMaker`, `Champion`, `Influencer`, `Billing`, `TechnicalEvaluator`), `OwnerUserId`, `OwnerTeamId`, `DoNotContact` commercial flag, `RowVersion`. Canonical person names and `ContactPoint` email/phone are resolved via `PartyKernel` with FLS redaction.

### 2.3 `CrmPipeline` (`crm.pipelines`) & `CrmPipelineStage` (`crm.pipeline_stages`)
- **`CrmPipeline`**: `TenantId`, `Code` (`"default"` in P0 per proposed `RC2-D3`), `NameEn`, `NameAr`, `IsDefault` (`bool`), `IsActive` (`bool`), `RowVersion`.
- **`CrmPipelineStage`**: `PipelineId`, `TenantId`, **`StageKey`** (immutable string key: `default.discovery`, `default.qualification`, `default.solution_fit`, `default.proposal`, `default.negotiation`), `NameEn`, `NameAr`, `SortOrder` (`int`), `DefaultProbability` (`int`, `0..100`), `RequiredFieldsJson` (`string` — e.g. `["PrimaryContactId","ExpectedCloseDate","Amount"]`), `IsRetired` (`bool`), `RowVersion`.

### 2.4 `CrmOpportunity` (`crm.opportunities`), `CrmOpportunityStageHistory` & `CrmOpportunityContactRole`
- **`CrmOpportunity`**:
  - `TenantId`, `Title`, `AccountId` (`Guid`), `PrimaryContactId` (`Guid?`), `PipelineId` (`Guid`), `CurrentStageId` (`Guid`), `CurrentStageKey` (`string`)
  - `Status` (`CrmOpportunityStatus`: `Open = 0`, `Won = 1`, `Lost = 2`) — **terminal outcomes are distinct from active stages**
  - `Amount` (`decimal`, precision `18,2`), `CurrencyCode` (`string`, ISO 4217), `Probability` (`int`, `0..100`), `ExpectedCloseDate` (`DateTime?`)
  - `OwnerUserId` (`Guid`), `OwnerTeamId` (`Guid?`), `SourceLeadId` (`Guid?`)
  - `ClosedAt` (`DateTime?`), `ClosedByUserId` (`Guid?`), `LossReasonCode` (`string?`), `CompetitorName` (`string?`), `CloseNotes` (`string?`)
  - **HQ-Only Fulfillment Fields (`SCRIPE-743`, proposed `RC2-D6`)**: `HqOutcomeKind` (`CrmHqOutcomeKind?`: `NewSaaS = 0`, `TenantExpansion = 1`, `BespokeDelivery = 2`, `Partner = 3`), `InterestedEditionId` (`Guid?`), `TargetTenantId` (`Guid?`), `FulfillmentStatus` (`NotApplicable`, `PendingApproval`, `Provisioned`, `Failed`)
  - `RowVersion` (`byte[]?`)
- **`CrmOpportunityStageHistory`**: Append-only (`OpportunityId`, `FromStageId?`, `ToStageId`, `FromStatus`, `ToStatus`, `ChangedByUserId`, `ChangedAtUtc`, `Reason`, `OverrideUsed`).

### 2.5 `CrmActivityEntry` (`crm.activity_entries`) & `CrmIdempotencyReceipt` (`crm.idempotency_receipts`)
- **`CrmActivityEntry`**: Append-only (`Entity<Guid>`, `ITenantAwareEntity`) timeline entry linked to `LeadId?`, `AccountId?`, `ContactId?`, `OpportunityId?`.
  - `ActivityKind`: `Note = 0`, `CallLog = 1`, `MeetingLog = 2`, `StatusChange = 3`, `StageChange = 4`, `FollowUpTaskLinked = 5`, `CommunicationDispatched = 6`, `PartyLinked = 7`, `FulfillmentRequested = 8`.
  - External links: `WorkManagementTaskId` (`Guid?`, `SCRIPE-739`), `CommunicationMessageId` (`Guid?`, `SCRIPE-740`).
- **`CrmIdempotencyReceipt`**: Durable receipt (`TenantId`, `OperationKey`, `IdempotencyKey`, `PayloadHash`, `ResponseStatusCode`, `ResponseBodyJson`, `CreatedAtUtc`, `ExpiresAtUtc`) with unique index on `(TenantId, OperationKey, IdempotencyKey)`.

---

## 3. API Endpoint, Permission, Visibility & Error Contract Matrix

### 3.1 Proposed REST Endpoints (`/api/v1/crm/...`)

| Endpoint | Method | Permission (`PermissionAuthorize`) | Idempotency / Concurrency | Summary |
|---|---|---|---|---|
| `/api/v1/crm/leads` | `GET` | `crm.leads.view` | Scoped by `Own`/`Team`/`All` + FLS | Paginated lead list + search/filters |
| `/api/v1/crm/leads` | `POST` | `crm.leads.create` | Requires `Idempotency-Key` | Secure lead intake + duplicate candidate check |
| `/api/v1/crm/leads/{id}` | `GET` | `crm.leads.view` | Non-enumerating `404` on out-of-scope | Lead 360 detail + masked Party candidates |
| `/api/v1/crm/leads/{id}` | `PUT` | `crm.leads.update` | Requires `rowVersion` (`409` on mismatch) | Update lead details / owner |
| `/api/v1/crm/leads/{id}/qualify` | `POST` | `crm.leads.qualify` | Requires `rowVersion` + `Idempotency-Key` | Mark lead `Qualified` with notes/checklist |
| `/api/v1/crm/leads/{id}/disqualify` | `POST` | `crm.leads.qualify` | Requires `rowVersion` + `reasonCode` | Mark lead `Disqualified` |
| `/api/v1/crm/leads/{id}/link-party` | `POST` | `crm.leads.qualify` + `parties.view` | Requires `rowVersion` | Explicitly link or create verified `PartyKernel` record (`#17:987`) |
| `/api/v1/crm/leads/{id}/convert` | `POST` | `crm.leads.convert` | Requires `rowVersion` + `Idempotency-Key` | Convert qualified Lead → Account/Contact (+ optional Opportunity per `RC2-D2`) |
| `/api/v1/crm/accounts` | `GET`, `POST` | `crm.accounts.view`, `crm.accounts.create` | `POST` requires `Idempotency-Key` | Party-backed Account directory & creation |
| `/api/v1/crm/accounts/{id}/360` | `GET` | `crm.accounts.view` | Enforces Party FLS + row ACL | Account 360 summary, relationships, deals, timeline |
| `/api/v1/crm/contacts` | `GET`, `POST` | `crm.contacts.view`, `crm.contacts.create` | Enforces Party FLS (`email`/`phone`) | Party-backed Contact directory & detail |
| `/api/v1/crm/opportunities` | `GET`, `POST` | `crm.opportunities.view`, `crm.opportunities.create` | `POST` requires `Idempotency-Key` | List or create Opportunity |
| `/api/v1/crm/opportunities/board` | `GET` | `crm.opportunities.view` | Server-aggregated stage columns | Kanban board data + allowed transitions |
| `/api/v1/crm/opportunities/{id}` | `GET`, `PUT` | `crm.opportunities.view`, `crm.opportunities.update` | `PUT` requires `rowVersion` | Deal Workspace 360 & field updates |
| `/api/v1/crm/opportunities/{id}/move-stage` | `POST` | `crm.opportunities.move_stage` | Requires `rowVersion` + `Idempotency-Key` | Authoritative stage move (`422` if exit fields missing; `409` if stale) |
| `/api/v1/crm/opportunities/{id}/close` | `POST` | `crm.opportunities.close` | Requires `rowVersion` + `Idempotency-Key` | Terminal `Won` / `Lost` close (`LossReasonCode` required for `Lost`) |
| `/api/v1/crm/opportunities/{id}/hq-fulfillment` | `POST` | `crm.hq.fulfillment.request` (`[AdminOnly]`) | Requires `rowVersion` + `Idempotency-Key` | Trigger typed HQ fulfillment handoff (`SCRIPE-743`) |
| `/api/v1/crm/pipelines/default` | `GET`, `PUT` | `crm.pipelines.view`, `crm.pipelines.manage` | `PUT` requires `rowVersion` | Read/update tenant default pipeline & stages (`SCRIPE-746`) |
| `/api/v1/crm/activities` | `GET`, `POST` | `crm.activities.view`, `crm.activities.create` | Append-only | Log note/call/meeting or list timeline (`SCRIPE-739`) |
| `/api/v1/crm/activities/follow-ups` | `POST` | `crm.activities.create` + `work-items.create` | Requires `Idempotency-Key` | Create `WorkManagement` follow-up task (`SCRIPE-739`) |
| `/api/v1/crm/communications/send` | `POST` | `crm.communications.send` | Requires `Idempotency-Key` | Delegate manual email/SMS send to `Communication` (`SCRIPE-740`) |
| `/api/v1/crm/reports/overview` & `/pipeline` | `GET` | `crm.reports.view` | Filtered by `Own`/`Team`/`All` **before** SQL aggregation | Scoped KPIs & pipeline analytics (`SCRIPE-745`) |

### 3.2 Standardized Error Contract Taxonomy
- **`400 Bad Request` / `422 Unprocessable Entity`**: Structured validation / stage-gate error (`{ code: "crm.stage_transition.missing_required_fields", message: "...", missingFields: ["PrimaryContactId", "ExpectedCloseDate"] }`).
- **`401 Unauthorized`**: Missing or expired JWT.
- **`403 Forbidden`**: Missing action permission (`crm.opportunities.close`, `crm.pipelines.manage`).
- **`404 Not Found` (Non-Enumerating)**: Foreign-tenant ID, soft-deleted ID, invalid encrypted ID, or out-of-scope (`Own`/`Team`) record ID returns an indistinguishable `404` so callers cannot probe record existence.
- **`409 Conflict`**:
  - `crm.concurrency_conflict`: `RowVersion` mismatch (includes latest server state metadata so UI can prompt refresh).
  - `crm.idempotency_payload_mismatch`: Same `Idempotency-Key` reused with a different canonical request payload hash.
