# 03 — Current PartyKernel & Cross-Module Dependencies Readiness

> **Evidence Classification**: `E2_STATIC` (verified directly against `PartyKernel`, `WorkManagement`, `Communication`, `Entitlements`, and `Core.Application` source files) + `E1_UNIT` (verified via focused PartyKernel unit tests: 8/8 tenant stamping & relationship handler tests, 2/2 controller attribute tests). Database-backed cross-module integration for CRM remains `NOT_VERIFIED` until `SCRIPE-732` is implemented and tested.

---

## 1. Ownership Boundaries (Non-Negotiable Architecture Law)

| Bounded Context | Canonical Ownership | What CRM Must NEVER Do |
|---|---|---|
| **`PartyKernel`** | Canonical `Party` (`Person`, `Organization`), `PersonProfile`, `OrganizationProfile`, `ContactPoint` (email, phone, address), `PartyIdentifier`, temporal `PartyRelationship`, `ConsentRecord`, `PartyMergeLog`, `PartyLookupSearchTerm` | Never duplicate a second person/organization master table, never write directly to `PartyKernelDbContext` tables, and never auto-merge Parties on name/phone match. |
| **`CRM`** *(Target)* | Commercial sales intent (`Lead`), commercial overlays (`Account`, `Contact`), `Opportunity`, `OpportunityStageHistory`, `OpportunityContactRole`, `PipelineConfig`, `StageConfig`, immutable `ActivityEntry`, `CrmIdempotencyReceipt` | Never auto-provision SaaS tenants on `Won`, never own subscription/plan state, never own task workflow engine, and never implement a direct SMTP sender. |
| **`WorkManagement`** | Actionable tasks (`WorkItem`), assignees, due dates, completion lifecycle | CRM stores durable task references (`WorkItemId`) on `ActivityEntry` / follow-up projections (`SCRIPE-739`); `WorkManagement` owns task state. |
| **`Communication`** | Outbound email/SMS dispatch, templates (`MessageTemplateVersion`), delivery attempts (`DeliveryAttempt`), retry jobs (`MessageRetryJob`), canonical delivery status | CRM initiates explicit permissioned send requests and displays canonical `Pending`/`Queued`/`Sent`/`Failed` state from `Communication` (`SCRIPE-740`). |
| **`Entitlements` & Control Plane** | `Edition`, `TenantSubscription`, feature overrides, `ITenantProvisioner` (`TenantLifecycle` / `Identity`) | HQ commercial `Won` in CRM emits a typed, idempotent fulfillment handoff (`SCRIPE-743`); Control Plane independently authorizes and executes tenant provisioning. |

---

## 2. PartyKernel As-Built Capabilities (`SCRIPE-Backend/src/Modules/PartyKernel`)

### 2.1 Verified Domain & Persistence Assets
- **Domain Entities**:
  - [`Party.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Entities/Party.cs): `AuditableEntity<Guid>`, `ITenantAwareEntity`, `IConcurrencyAwareEntity` (`PartyType`: `Person = 0`, `Organization = 1`; `DisplayName`; `Status`: `PartyLifecycleStatus`; `RowVersion`).
  - [`PersonProfile.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Entities/PersonProfile.cs) & [`OrganizationProfile.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Entities/OrganizationProfile.cs).
  - [`ContactPoint.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Entities/ContactPoint.cs) (`ContactPointType`: `Email`, `Phone`, `Address`, `NormalizedValue`, `IsPrimary`).
  - [`PartyRelationship.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Entities/PartyRelationship.cs) (`FromPartyId`, `ToPartyId`, `RelationshipType`, `EffectiveFrom`, `EffectiveTo`).
  - [`PartyLookupSearchTerm.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Entities/PartyLookupSearchTerm.cs) (normalized Arabic/English search tokens maintained in [`PartyKernelDbContext.cs:301-323`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/Persistence/PartyKernelDbContext.cs#L301-L323)).
- **Existing Safe Cross-Module Lookup (`IEntityLookupRegistry`)**:
  - [`IEntityLookupRegistry.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityLookupRegistry.cs) is implemented by:
    - [`PartyPersonLookupProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Services/PartyPersonLookupProvider.cs) (`EntityTypeKey = "party.person"`)
    - [`PartyOrganizationLookupProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Services/PartyOrganizationLookupProvider.cs) (`EntityTypeKey = "party.organization"`)
  - **Verified Security Properties**: Both providers declare `EnforcesCallerAuthorization => true` (checking `parties.view` + `party-people.view` / `party-organizations.view`), `EnforcesSafeRowScope => true` (filtering `TenantId == request.Scope.TenantId && !IsDeleted`), and `EnforcesFieldLevelSecurity => true` (checking `IRestrictedFieldsResolver` for `display_name`, `given_name`, `family_name`, `legal_name` and returning empty results if restricted).

### 2.2 Four Concrete PartyKernel Gaps Blocking Dependent CRM Slices (`SCRIPE-732`)

| Gap ID | Verified Source Location | Exact Technical Limitation | Required Fix in `SCRIPE-732` |
|---|---|---|---|
| **PK-GAP-1** | [`PartyRelationshipType.cs:6-10`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Enums/PartyRelationshipType.cs#L6-L10) | Enum only contains `Guardian = 0` and `EmergencyContact = 1`. Has zero B2B/commercial relationship types. | Add explicit integer-indexed commercial relationship values (e.g., `PrimaryContact = 2`, `Employee = 3`, `ExecutiveSponsor = 4`, `BillingContact = 5`, `DecisionMaker = 6`, `Subsidiary = 7`, `Partner = 8`) and verify validation in `CreatePartyRelationshipCommandHandler`. |
| **PK-GAP-2** | [`IPartyReader.cs:20-23`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IPartyReader.cs#L20-L23) & [`PartyReader.cs:23-39`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/CrossModule/PartyReader.cs#L23-L39) | `IPartyReader` only exposes `GetByIdAsync(Guid? tenantId, Guid partyId)` returning `(Guid Id, PartyType Type, string DisplayName, PartyLifecycleStatus Status)`, and `PartyReader` **does not check `IPermissionChecker` or `IRestrictedFieldsResolver`** (unlike [`GetPartyProfileByIdQueryHandler.cs:64-128`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Queries/GetPartyProfileByIdQueryHandler.cs#L64-L128)). | Harden `PartyReader` (or replace with `ICrmPartyContractService`) to enforce caller permissions, tenant isolation (`tenantId == null` must fail closed), and FLS redaction on `DisplayName`, `LegalName`, and `ContactPoint` fields. |
| **PK-GAP-3** | [`PartyPersonLookupProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Services/PartyPersonLookupProvider.cs) & [`PartyOrganizationLookupProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Services/PartyOrganizationLookupProvider.cs) | Current lookup providers only match name tokens in `PartyLookupSearchTerms`. Lead qualification (`SCRIPE-734`) and Contact directory (`SCRIPE-736`) also require tenant-scoped, FLS-aware candidate search across normalized `ContactPoint` email/phone and dated `PartyRelationship` context. | Expose a CRM-facing candidate search & summary contract (`ICrmPartyCandidateService`) supporting name + normalized email/phone candidate lookup (returning masked fields when FLS restricts `email`/`phone`) and dated `Person <-> Organization` relationships. |
| **PK-GAP-4** | `Core.Application.Abstractions` (No cross-module write contract) | `CreatePartyCommandHandler` exists inside `PartyKernel.Application`, but no cross-module contract exists for `CRM` to atomically create a verified `Person` / `Organization` Party + `ContactPoint`s + `PartyRelationship` during Lead Conversion (`SCRIPE-734`). | Define `ICrmPartyResolutionService` in `Core.Application.Abstractions` (implemented in `PartyKernel`) supporting idempotent, permission-checked, `RowVersion`-safe Party creation and relationship linking without CRM touching `PartyKernelDbContext`. |

---

## 3. WorkManagement & Communication Cross-Module Dependencies

### 3.1 `WorkManagement` (`SCRIPE-739`)
- **As-Built Mechanism**: [`WorkItem.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/WorkManagement/WorkManagement.Domain/Entities/WorkItem.cs) links tasks to owning domain records using `OwnerEntityTypeKey` (`string`) and `OwnerEntityId` (`Guid`). [`CreateWorkItemCommandHandler.cs:65-75`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/WorkManagement/WorkManagement.Application/Commands/CreateWorkItemCommandHandler.cs#L65-L75) validates these via [`IEntityTypeRegistry`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityTypeRegistry.cs) and [`IEntityExistenceRegistry`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityExistenceRegistry.cs).
- **CRM Integration Requirement**:
  1. `CRM` registers `"crm.lead"`, `"crm.account"`, `"crm.contact"`, and `"crm.opportunity"` in `IEntityTypeRegistry` and `IEntityExistenceRegistry` (scoping existence checks by `TenantId` and `!IsDeleted`).
  2. Define a narrow cross-module facade `ICrmFollowUpTaskService` in `Core.Application.Abstractions` (implemented by `WorkManagement`) so `CRM` can schedule follow-up tasks idempotently and query task status summaries (`Open`, `Overdue`, `Completed`) without cross-schema joins.

### 3.2 `Communication` (`SCRIPE-740`)
- **As-Built Mechanism**: `Communication` owns `MessageTemplateVersion`, `DeliveryAttempt`, `SentSmsLog`, and `MessageRetryJob`.
- **CRM Integration Requirement**:
  1. Define `ICrmOutboundCommunicationService` in `Core.Application.Abstractions` (implemented by `Communication`) to accept manual, permission-checked (`crm.communications.send`), idempotent outbound email/SMS requests from CRM.
  2. `CRM` stores the returned `CommunicationMessageId` on an immutable `ActivityEntry` and queries/projects the canonical delivery state (`Pending`, `Queued`, `Sent`, `Failed`) from `Communication`—never displaying a fake `"Sent"` state before `Communication` confirms delivery and never sending via a shadow SMTP client.

---

## 4. Blocked vs. Unblocked CRM Activities Relative to `PartyKernel` (`SCRIPE-732`)

| Activity | Blocked by `SCRIPE-732`? | Rationale |
|---|---|---|
| **Gate 0**: Owner RC2 decision sign-off (`SCRIPE-730`), C1 contract specification (`SCRIPE-731`), Legacy Platform Sales read-only inventory (`SCRIPE-741`) | **UNBLOCKED** | Planning and contract specification can complete immediately. |
| **CRM Module & Frontend Shell Scaffold (`SCRIPE-744`)**: `CRM.{Domain,Application,Infrastructure}`, `CrmDbContext`, migrations, Next.js shell, tokens, RTL foundation | **GATED BY `SCRIPE-730` + `SCRIPE-731` ONLY** | Does not require Party runtime calls to scaffold schema and UI primitives. |
| **Live Jira `SCRIPE-733` (`CRM Lead`), `SCRIPE-734` (`Lead Qualification`), `SCRIPE-735` (`Account 360`), `SCRIPE-736` (`Contacts`)** | **BLOCKED BY `SCRIPE-732`** | In live Jira (`https://scripe.atlassian.net`), `SCRIPE-732` has explicit `Blocks` links (`#10703`, `#10717`, `#10718`, `#10719`) blocking `733`, `734`, `735`, and `736`. Must complete `SCRIPE-732` (`Slice 0`) first. |
