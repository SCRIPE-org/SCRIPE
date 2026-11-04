# 03 — Current PartyKernel & Cross-Module Dependencies Readiness (`R2 Reconciled`)

> **Provenance**: `VERIFIED_LOCAL_SOURCE` + `VERIFIED_BY_CODEX` (verified directly against `PartyKernel`, `WorkManagement`, `Communication`, `Entitlements`, and `Core.Application` C# source files on `2026-10-27`). Cross-module CRM runtime integration remains `NOT_VERIFIED` until `SCRIPE-732` is implemented and tested against a disposable PostgreSQL database.  
> **Revision**: **`R2 Final Reconciliation Pass (2026-10-27)`** — Narrowed `PartyKernel` atomicity claims strictly to verified per-handler `SaveChanges` boundaries (`B4` in Codex review: `CreatePerson` and `CreateOrganization` commit `Party` + typed profile + optional receipt, whereas `CreateContactPoint` and `CreatePartyRelationship` are separate commands/saves and `CreatePartyRelationship` has no idempotency receipt today), separated compiled interfaces from `PROPOSED` C1 facades (`B5`), and specified mandatory crash/retry/orphan reconciliation for two-step Party-then-CRM writes.

---

## 1. Ownership Boundaries & Transaction Isolation Law

| Bounded Context | Canonical Ownership | Transaction & Persistence Boundary Law (`VERIFIED_LOCAL_SOURCE` + `PROPOSED`) |
|---|---|---|
| **`PartyKernel`** | Canonical `Party` (`Person`, `Organization`), `PartyPerson`, `PartyOrganization`, `ContactPoint` (email, phone, address), `PartyIdentifier`, temporal `PartyRelationship`, `ConsentRecord`, `PartyMergeLog`, `PartyLookupSearchTerm`, `PartyPersonCreateReceipt`, `PartyOrganizationCreateReceipt`, `ContactPointCreateReceipt` | **PartyKernel owns its own unit of work (`IPartyKernelUnitOfWork` / `PartyKernelDbContext`).** CRM must **NEVER** open a cross-`DbContext` transaction spanning `CrmDbContext` and `PartyKernelDbContext` (preserving Dual-Mode Single/Multi-DB isolation in [`AGENTS.md:68-72`](file:///d:/01_PROJECTS/SCRIPE/AGENTS.md#L68-L72)), **NEVER** reference `PartyKernel.Infrastructure`, **NEVER** write directly to Party tables, and **NEVER** auto-merge Parties on company-name, email, or phone match. |
| **`CRM`** *(`PROPOSED`)* | Commercial sales intent (`CrmLead`), optional commercial overlay (`CrmAccountPartyRef`), `CrmOpportunity`, `CrmOpportunityStageHistory`, `CrmOpportunityPartyRole`, `CrmPipeline`, `CrmPipelineStage`, append-only `CrmSalesActivity`, `CrmFulfillmentRequest`, `CrmLegacyOrigin`, `CrmIdempotencyReceipt`, `CrmPartyOperationCorrelation` | **CRM owns its own unit of work (`ICrmUnitOfWork` / `CrmDbContext` in schema `"crm"`).** CRM references canonical identities exclusively by logical `PartyId` (`Guid`) with zero copied Party master fields (name, legal IDs, addresses, contact points stay in `PartyKernel`). |
| **`WorkManagement`** | Actionable tasks (`WorkItem`), assignees, due dates, completion lifecycle (`WorkManagementDbContext` in schema `"workmanagement"`) | CRM stores durable task references (`WorkItemRefId`) on `CrmSalesActivity`; `WorkManagement` owns task state and its own transaction. |
| **`Communication`** | Outbound email/SMS dispatch, templates (`MessageTemplateVersion`), delivery attempts (`DeliveryAttempt`), retry jobs (`MessageRetryJob`), canonical delivery status (`CommunicationDbContext` in schema `"communication"`) | CRM initiates explicit permissioned send requests and stores `CommunicationRefId`; `Communication` owns delivery state and retries. |
| **`Entitlements` & Control Plane** | `Edition`, `TenantSubscription`, feature overrides, `ITenantProvisioner` (`TenantLifecycle` / `Identity`) | HQ commercial `Won` in CRM updates CRM sales state only; explicit HQ fulfillment creates a durable `CrmFulfillmentRequest` (`SCRIPE-743`) in `CrmDbContext` + Outbox; Control Plane / `Entitlements` independently authorizes and executes provisioning/subscription changes. |

---

## 2. Verified `PartyKernel` Per-Command Atomicity & Receipt Boundaries (`VERIFIED_LOCAL_SOURCE` + `VERIFIED_BY_CODEX`)

> [!IMPORTANT]
> **Exact Current-Source Atomicity Boundary (`B4` Reconciliation)**:  
> Current `PartyKernel` C# source does **NOT** execute `Person`/`Organization` + `ContactPoint` + `PartyRelationship` in one single composite transaction. Each command below has its own exact unit-of-work boundary:

1. **`CreatePersonCommandHandler` ([`CreatePersonCommandHandler.cs:51-145`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePersonCommandHandler.cs#L51-L145))**:
   - Fails closed if `_currentUser.TenantId` is null/empty (`:53-57`).
   - Checks `IPartyPersonCreateReceiptRepository` by `(tenantId, request.KeyHash)` (`:59-70`) and recovers from concurrent unique-key races (`:131-145`).
   - Enforces tenant quota `PartyKernel.Parties.MaxPerTenant` (`:82-89`).
   - Atomically saves **`Party` (`PartyType.Person`) + `PartyPerson` + optional `PartyPersonCreateReceipt`** in one `IPartyKernelUnitOfWork.SavePartyCreateChangesAsync(ct)` call (`:91-130`). **No `ContactPoint` or `PartyRelationship` is created in this handler.**
2. **`CreateOrganizationCommandHandler` ([`CreateOrganizationCommandHandler.cs:53-138`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreateOrganizationCommandHandler.cs#L53-L138))**:
   - Atomically saves **`Party` (`PartyType.Organization`) + `PartyOrganization` (`LegalName`, `TaxId`) + optional `PartyOrganizationCreateReceipt`** in one `SavePartyCreateChangesAsync(ct)` call (`:90-126`) with quota check and concurrent receipt recovery. **No `ContactPoint` or `PartyRelationship` is created in this handler.**
3. **`CreateContactPointCommandHandler` ([`CreateContactPointCommandHandler.cs:40-115`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreateContactPointCommandHandler.cs#L40-L115))**:
   - **Separate command and separate `_unitOfWork.SaveChangesAsync(ct)` (`:95`)**.
   - Supports its own optional `ContactPointCreateReceipt` (`:52-63, 82-91, 97-110`) scoped by `(tenantId, request.KeyHash)`. Not atomic with `CreatePerson` or `CreateOrganization`.
4. **`CreatePartyRelationshipCommandHandler` ([`CreatePartyRelationshipCommandHandler.cs:37-98`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePartyRelationshipCommandHandler.cs#L37-L98))**:
   - **Separate command and separate `_unitOfWork.SaveChangesAsync(ct)` (`:95`)**.
   - Validates non-null tenant context (`:44-48`), non-self-link (`:56-61`), and same-tenant `SourcePartyId`/`TargetPartyId` (`:63-73`), **but currently has NO idempotency receipt (`KeyHash`/`RequestHash`)**. Retrying a relationship create after response loss would insert a duplicate relationship row unless `SCRIPE-732` adds idempotency/uniqueness protection.

---

## 3. Compiled Interfaces vs. Proposed Cross-Module Contracts (`B5` Strict Separation)

| Contract / Seam | Current Status | Owning Namespace / Module | Verified Source or Proposed Contract Specification |
|---|---|---|---|
| **`IPartyReader`** | **`VERIFIED_LOCAL_SOURCE` (Compiled)** | `Core.Application.Abstractions` / `PartyKernel.Infrastructure` | [`IPartyReader.cs:20-23`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IPartyReader.cs#L20-L23), [`PartyReader.cs:25-37`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/CrossModule/PartyReader.cs#L25-L37). Returns bounded `PartySummary(PartyId, TenantId, DisplayName)` or opaque `NotFound`. Used for internal existence/tenant validation; **does not apply actor/purpose FLS**. Keep unchanged. |
| **`IEntityLookupRegistry`** | **`VERIFIED_LOCAL_SOURCE` (Compiled)** | `Core.Application.Abstractions` / `PartyKernel.Application` | [`IEntityLookupRegistry.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityLookupRegistry.cs) (`"party.person"`, `"party.organization"`). Enforces PBAC (`parties.view` + typed view), tenant + `!IsDeleted` row scope, and `IRestrictedFieldsResolver` FLS on normalized name search (bounded to 500 candidates). |
| **`IEntityTypeRegistry`** & **`IEntityExistenceRegistry`** | **`VERIFIED_LOCAL_SOURCE` (Compiled)** | `Core.Application.Abstractions` | Polymorphic entity registration (`"crm.lead"`, `"crm.account"`, `"crm.contact"`, `"crm.opportunity"` to be registered by CRM) consumed by `WorkManagement` and `CustomFields`. |
| **`ICrmPartyReadService`** | **`PROPOSED` (Not Compiled — `SCRIPE-732`)** | `Core.Application.Abstractions` (v1), implemented in `PartyKernel.Application` | Purpose-scoped, server-actor-authenticated read/search service (`GetPartySummaryAsync`, `SearchPartyCandidatesAsync`, `GetContactFactsAsync`). Enforces Party permissions + `IRestrictedFieldsResolver`, returns opaque `NotFound` on foreign-tenant/deleted IDs, bounds candidate queries, and suppresses match confidence/contact facts when FLS restricts the underlying field. |
| **`ICrmPartyWriteFacade`** | **`PROPOSED` (Not Compiled — `SCRIPE-732`)** | `Core.Application.Abstractions` (v1), implemented in `PartyKernel.Application` | PartyKernel-owned write facade dispatching `PartyKernel` commands with mandatory tenant-scoped idempotency receipts (`KeyHash`, `RequestHash`) for every operation (`CreateOrganization`, `CreatePerson`, `CreateContactPoint`, `CreatePartyRelationship` — adding relationship receipt/uniqueness in `SCRIPE-732`, or an explicit PartyKernel composite command inside `PartyKernelDbContext`). |
| **`ICrmFollowUpTaskService`** | **`PROPOSED` (Not Compiled — `SCRIPE-739`)** | `Core.Application.Abstractions` (v1), implemented in `WorkManagement` | Creates idempotent `WorkItem` follow-up tasks linked to CRM entities and queries task status summaries (`Open`, `Overdue`, `Completed`). |
| **`ICrmOutboundCommunicationService`** | **`PROPOSED` (Not Compiled — `SCRIPE-740`)** | `Core.Application.Abstractions` (v1), implemented in `Communication` | Initiates manual, permission-checked (`crm.communications.send`) outbound messages via `Communication` and reads canonical delivery status (`Pending`, `Queued`, `Sent`, `Failed`). |
| **`IHqFulfillmentHandoffService`** | **`PROPOSED` (Not Compiled — `SCRIPE-743`)** | `Core.Application.Abstractions` (v1), implemented in Control Plane / `Entitlements` adapter | Processes durable HQ `CrmFulfillmentRequest` intents under independent Control Plane / `Entitlements` authorization and idempotency. |

---

## 4. Crash, Retry & Orphan Reconciliation Contract (`PartyKernel` Commit → `CRM` Commit)

Because `PartyKernelDbContext` and `CrmDbContext` must **never** share a database or distributed 2PC transaction:

1. **Per-Operation Idempotency Keys & Request Hashes**:
   - Every `ICrmPartyWriteFacade` operation requires a deterministic, tenant-scoped caller operation key and canonical payload hash:
     - Organization create: `crm:lead:{leadId}:org:v1`
     - Person create: `crm:lead:{leadId}:person:v1`
     - ContactPoint create: `crm:lead:{leadId}:contact:{type}:{normalizedHash}:v1`
     - PartyRelationship create (`SCRIPE-732` adds `PartyRelationshipCreateReceipt`): `crm:lead:{leadId}:rel:{orgPartyId}:{personPartyId}:{role}:v1`
   - Same key + same payload hash returns the durable `Result<Guid>`; same key + different payload hash returns `409 Conflict`.
2. **Durable Pending Correlation & Retry Recovery in CRM**:
   - Before invoking `ICrmPartyWriteFacade` (or on retry via deterministic key derivation from `LeadId`), CRM tracks correlation state (`CrmPartyOperationCorrelation` or deterministic receipt lookup).
   - If `PartyKernel` commits Step 1 (or Steps 1a–1d in a multi-command workflow) and `CrmDbContext` crashes or fails concurrency (`409`) before persisting `Lead.PersonPartyId` / `Lead.OrganizationPartyId`, retrying the CRM command re-executes each step with the identical deterministic `KeyHash`/`RequestHash`, recovers the already-committed `PartyId`s without creating duplicate Parties/contacts/relationships or consuming extra quota, and completes the CRM link.
3. **Bounded Orphan Reconciliation (Zero Auto-Delete of Canonical Parties)**:
   - If a Party commit succeeds and the operator never retries the failed CRM command, a bounded read-only reconciliation query/job compares CRM-originated Party creation receipts against linked `crm.leads` / `crm.account_party_refs` / `crm.opportunities` and surfaces unreferenced CRM-created Parties for operator review/linking. **Canonical `Party` records are never automatically deleted by CRM rollback or reconciliation.**
4. **Required Disposable PostgreSQL Failure-Injection Tests (`SCRIPE-732` & `SCRIPE-734`)**:
   - Test crash between Party commit and CRM commit, duplicate concurrent requests, timeout after successful Party commit, `PartyKernel.Parties.MaxPerTenant` quota race, and retry after response loss.

---

## 5. Concrete `PartyKernel` P1 Scope Items Required in `SCRIPE-732`

1. **`PK-GAP-1` (`PartyRelationshipType` Enum)**: Add owner-approved B2B commercial relationship values with explicit integers (`PrimaryContact = 2`, `Employee = 3`, `ExecutiveSponsor = 4`, `BillingContact = 5`, `DecisionMaker = 6`, `Subsidiary = 7`, `Partner = 8`) in [`PartyRelationshipType.cs:6-10`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Enums/PartyRelationshipType.cs#L6-L10) while preserving `Guardian = 0` and `EmergencyContact = 1`.
2. **`PK-GAP-2` (`ICrmPartyReadService` with PBAC + FLS)**: Implement purpose-scoped `GetPartySummaryAsync`, bounded `SearchPartyCandidatesAsync` (across normalized AR/EN names and FLS-permitted `ContactPoint` email/phone), and `GetContactFactsAsync` enforcing `IPermissionChecker` and `IRestrictedFieldsResolver`.
3. **`PK-GAP-3` (`CreatePartyRelationship` Idempotency Receipt)**: Add `PartyRelationshipCreateReceipt` (or composite PartyKernel create-and-relate UoW) so relationship creation in `ICrmPartyWriteFacade` has the same retry safety as `CreatePerson`, `CreateOrganization`, and `CreateContactPoint`.
4. **`PK-GAP-4` (`ICrmPartyWriteFacade` & Reconciliation Query)**: Expose `ICrmPartyWriteFacade` in `Core.Application.Abstractions` implemented inside `PartyKernel.Application` with zero leakage of `PartyKernelDbContext` into CRM.
