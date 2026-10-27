# 04 — Entitlements Platform Sales Inventory & Safe Migration Strategy

> **Evidence Classification**: `E2_STATIC` (verified directly against `Entitlements` backend and `SCRIPE-Frontend` source files) + `E1_UNIT` (verified via 22/22 Entitlements lead intake/validation/communication unit tests and 8/8 permission-handler unit tests). Live HQ production database row counts and orphan audits remain `NOT_VERIFIED` until `SCRIPE-741` is executed against the target environment.

---

## 1. Complete As-Built Inventory of Legacy Platform Sales

### 1.1 Backend Entities & Persistence (`Entitlements` Module)
- **DbContext**: [`EntitlementsDbContext.cs:54-56`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs#L54-L56) (schema `entitlements`):
  - `DbSet<PlatformLead> PlatformLeads`
  - `DbSet<LeadActivity> LeadActivities`
  - `DbSet<LeadCommunicationLog> LeadCommunicationLogs`
- **Entity 1 — [`PlatformLead.cs:11-39`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/PlatformLead.cs#L11-L39)** (`AuditableEntity<Guid>`, `IConcurrencyAwareEntity`):
  - Identity & Contact: `CompanyName`, `ContactName`, `Email`, `Phone`, `Website`, `Industry`, `CompanySize`
  - Commercial State: `Source` (`LeadSource`: `Website = 0`, `ContactSales = 1`, `PricingInquiry = 2`, `Referral = 3`, `Partner = 4`, `Event = 5`, `ColdOutreach = 6`, `Other = 7`), `Status` (`LeadStatus`: `New = 0`, `Contacted = 1`, `DemoScheduled = 2`, `ProposalSent = 3`, `Negotiating = 4`, `Converted = 5`, `Lost = 6`, `Closed = 7`), `InterestedEditionId` (`Guid?`), `AssignedTo` (`Guid?`), `Score` (`int`), `Notes` (`string?`), `NextFollowUpAt` (`DateTime?`), `LossReason` (`string?`)
  - Conversion Linkage: `ConvertedTenantId` (`Guid?`), `ConvertedAt` (`DateTime?`), `RowVersion` (`byte[]?`)
  - Navigations: `Activities` (`ICollection<LeadActivity>`), `Communications` (`ICollection<LeadCommunicationLog>`)
- **Entity 2 — [`LeadActivity.cs:8-15`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/LeadActivity.cs#L8-L15)** (`Entity<Guid>`):
  - `LeadId` (`Guid`), `Type` (`LeadActivityType`), `Title` (`string`), `Notes` (`string?`), `PerformedBy` (`Guid?`), `CreatedAt` (`DateTime`).
- **Entity 3 — [`LeadCommunicationLog.cs:8-22`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/LeadCommunicationLog.cs#L8-L22)** (`AuditableEntity<Guid>`):
  - `LeadId` (`Guid`), `CommunicationType` (`string`), `TemplateKey` (`string?`), `Subject` (`string`), `BodyHtml` (`string`), `RecipientEmail` (`string`), `SentByUserEmail` (`string?`), `SentAt` (`DateTime`), `IsSuccess` (`bool`), `ErrorMessage` (`string?`).

### 1.2 Backend HTTP Endpoints (17 Total Endpoints)
1. **Admin Controller — [`LeadsController.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Entitlements/LeadsController.cs)** (`api/v{version:apiVersion}/leads`, 16 endpoints):
   - `POST /api/v1/leads` (`Create`, `[AdminOnly]`, `leads.create`)
   - `GET /api/v1/leads` (`GetAll`, `[AdminOnly]`, `leads.view`)
   - `GET /api/v1/leads/{id}` (`GetById`, `[AdminOnly]`, `leads.view`)
   - `PUT /api/v1/leads/{id}/status` (`UpdateStatus`, `[AdminOnly]`, `leads.update`)
   - `PUT /api/v1/leads/{id}/assign` (`Assign`, `[AdminOnly]`, `leads.assign`)
   - `POST /api/v1/leads/{id}/convert-to-tenant` (`ConvertToTenant`, `[AdminOnly]`, `leads.convert` + `tenants.create`)
   - `POST /api/v1/leads/{id}/notes` (`AddNote`, `[AdminOnly]`, `leads.update`)
   - `POST /api/v1/leads/{id}/send-email` (`SendEmail`, **missing `[AdminOnly]`**, `leads.send_email`)
   - `GET /api/v1/leads/{id}/communications` (`GetCommunications`, **missing `[AdminOnly]`**, `leads.view`)
   - `DELETE /api/v1/leads/{id}` (`Delete`, `[AdminOnly]`, `leads.delete`) — *Note: sets `LeadStatus.Closed` with note `"Deleted by admin."` rather than soft-deleting*
   - `POST /api/v1/leads/bulk-status` (`BulkUpdateStatus`, `[AdminOnly]`, `leads.update`)
   - `GET /api/v1/leads/{id}/activity` (`GetActivity`, `[AdminOnly]`, `leads.view`)
   - `GET /api/v1/leads/conversion/editions` (`GetConversionEditions`, `[AdminOnly]`, `leads.convert`)
   - `GET /api/v1/leads/conversion/editions/{editionId}/features` (`GetConversionEditionFeatures`, `[AdminOnly]`, `leads.convert`)
   - `POST /api/v1/leads/{id}/close` (`CloseLead`, `[AdminOnly]`, `leads.update`)
   - `GET /api/v1/leads/{id}/status-email-preview` (`GetStatusEmailPreview`, `[AdminOnly]`, `leads.update`)
2. **Public Contact Sales Intake — [`SelfServiceSignupController.cs:431-452`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Auth/SelfServiceSignupController.cs#L431-L452)**:
   - `POST /api/v1/auth/signup/contact-sales` (`[AllowAnonymous]`, `[EnableRateLimiting("PublicSignup")]`) → dispatches [`SubmitContactSalesLeadCommand`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/SubmitContactSalesLead/SubmitContactSalesLeadCommandHandler.cs).

### 1.3 Frontend & Public Website Consumers
- **Admin Platform Sales UI**:
  - `SCRIPE-Frontend/src/modules/system/platform-sales/` (mounted at `/platform-sales`)
  - `SCRIPE-Frontend/src/modules/billing/entitlements/leads/` (`leads.endpoints.ts`, `LeadsService.ts`, `useLeadsViewModel.ts`, `LeadsView.tsx`, `LeadConvertDialog.tsx`, `LeadDetailSheet.tsx`, `LeadEmailDialog.tsx`, mounted at `/entitlements/leads`)
- **Public Contact Sales Form**:
  - `SCRIPE-Frontend/src/modules/auth/register/` (`register.endpoints.ts` → `/v1/auth/signup/contact-sales`)
  - `SCRIPE-Website` marketing contact-sales form

---

## 2. Five Verified Technical & Architectural Hazards in Legacy Platform Sales

1. **Provisioning-Before-Status Non-Atomic Saga ([`ConvertLeadToTenantCommandHandler.cs:111-193`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/ConvertLeadToTenant/ConvertLeadToTenantCommandHandler.cs#L111-L193))**:
   - Calls `_tenantProvisioner.ProvisionTenantAsync(...)`, creates a `TenantSubscription` + feature overrides, and saves changes *before* updating `lead.Status = LeadStatus.Converted`. If the subsequent lead update fails, a live tenant and subscription remain provisioned while the lead stays unconverted, and retrying hits a duplicate subdomain conflict.
2. **Unprovisioned `Converted` Status Transition ([`UpdateLeadStatusCommandHandler.cs:76-77`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/UpdateLeadStatus/UpdateLeadStatusCommandHandler.cs#L76-L77))**:
   - Allows `PUT /api/v1/leads/{id}/status` to set `Status = LeadStatus.Converted` and `ConvertedAt = DateTime.UtcNow` **without** `ConvertedTenantId`, creating historical `Converted` leads that never provisioned a tenant.
3. **Existing-Customer Expansion Blocked at Intake ([`SubmitContactSalesLeadCommandHandler.cs:76-90`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/SubmitContactSalesLead/SubmitContactSalesLeadCommandHandler.cs#L76-L90))**:
   - Rejects any `/contact-sales` submission whose company name matches an existing tenant via `_tenantInfoResolver.GetByCodeAsync` / `_tenantInfoResolver.SearchAsync`, returning `409 Conflict ("workspace_exists")`. This blocks existing SCRIPE customers from submitting expansion/enterprise upgrade inquiries.
4. **Ignored `RowVersion` on Lead Mutations**:
   - While `PlatformLead` implements `IConcurrencyAwareEntity`, `UpdateLeadStatusCommand`, `AssignLeadCommand`, and `CloseLeadCommand` do not require or compare the caller's expected `RowVersion`.
5. **Missing `[AdminOnly]` + Protected-Role Short-Circuit ([`LeadsController.cs:272,295`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Entitlements/LeadsController.cs#L272) & [`PermissionAuthorizationHandler.cs:55-61`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs#L55-L61))**:
   - `SendEmail` and `GetCommunications` omit `[AdminOnly]`, and `PermissionAuthorizationHandler` short-circuits `isProtected` roles (`tenant_admin`) before checking `platformOnlyCodes` (`leads.*`).

---

## 3. Safe 6-Stage Migration & Cutover Strategy (`SCRIPE-741` → `SCRIPE-743` → `SCRIPE-742`)

> [!CAUTION]
> **Strict Migration Rules**:
> 1. **Do NOT delete or modify `PlatformLead` during Goal 01 or initial CRM slices.**
> 2. **Single Canonical Writer at All Times**: Never allow dual-write where both `entitlements.PlatformLeads` and `crm.leads` accept independent writes without a single owning writer.
> 3. **Preserve Historical Semantic Truth**: A legacy `PlatformLead` with `Status = Converted` and `ConvertedTenantId != null` represents a historical tenant conversion fact, **not** an automatic license to re-provision a tenant. A legacy `PlatformLead` with `Status = Closed` (including rows "deleted" via `DELETE /leads/{id}`) must be mapped with its exact `LegacyStatus = "Closed"` and `Notes` preserved—never silently guessed as `Lost` or erased.

### Stage 1 — Read-Only Inventory & Data Quality Preflight (`SCRIPE-741`)
- Run read-only SQL/application diagnostics against target databases to inventory:
  - Total counts of `PlatformLeads`, `LeadActivities`, `LeadCommunicationLogs` by `Status` and `Source`.
  - Anomaly quarantine buckets: (a) `Status = Converted` with `ConvertedTenantId IS NULL`, (b) `ConvertedTenantId IS NOT NULL` where tenant does not exist, (c) duplicate email/company combinations, (d) rows where `Status = Closed` with `"Deleted by admin."`, and (e) orphaned `AssignedTo` or `InterestedEditionId` references.

### Stage 2 — Typed Idempotent HQ Fulfillment Handoff (`SCRIPE-743`)
- Define `IHqFulfillmentHandoffService` in `Core.Application.Abstractions`:
  - Supports typed HQ outcomes (`NewSaaSWorkspace`, `ExistingTenantExpansion`, `BespokeDelivery`, `PartnerOnboarding`).
  - When an HQ Opportunity is marked `Won` in `CRM`, `CRM` records the commercial `Won` state and creates an idempotent fulfillment request (`FulfillmentRequestId`, `OpportunityId`, `IdempotencyKey`).
  - Control Plane / `Entitlements` independently authorizes (`tenants.create` / `entitlements.manage`) and executes tenant provisioning (`ITenantProvisioner`) and subscription creation (`TenantSubscription`), reporting fulfillment status back to `CRM`.

### Stage 3 — Replay-Safe Backfill Adapter & Dry Run (`SCRIPE-742` Phase A)
- Build an idempotent backfill command targeting the dedicated **SCRIPE HQ Tenant** (`HqTenantId`):
  - Maps each `PlatformLead` to a `crm.leads` record (and, where `Converted` or active in pipeline, linked `PartyKernel` candidates/records + `crm.opportunities` only per signed owner mapping policy) carrying immutable provenance columns:
    - `LegacyOriginSystem = "Entitlements.PlatformSales"`
    - `LegacyOriginId = platformLead.Id` (unique index on `(TenantId, LegacyOriginSystem, LegacyOriginId)`)
    - `LegacyRawStatus = platformLead.Status.ToString()`
    - `LegacyConvertedTenantId = platformLead.ConvertedTenantId`
    - `LegacyOriginalCreatedAt = platformLead.CreatedAt`
  - Maps `LeadActivity` and `LeadCommunicationLog` into immutable `crm.activity_entries` with original UTC timestamps and actor references (`SentByUserEmail`, `PerformedBy`) preserved, with **zero outbound email re-sends**.
- Verify 100% checksum parity (row counts, status distribution, communication counts, tenant links) in a dry-run environment.

### Stage 4 — Shadow Reads & Feature-Flagged Public Intake Routing (`SCRIPE-742` Phase B)
- Introduce feature flag `Crm:HqPlatformSalesCutoverMode` (`LegacyOnly` → `LegacyWriterWithCrmShadow` → `CrmSingleWriter`):
  - Refactor `POST /api/v1/auth/signup/contact-sales` (`SubmitContactSalesLeadCommandHandler`) behind `ICrmPublicLeadIntakeService`.
  - In `CrmSingleWriter` mode, `/contact-sales` writes directly to `CRM` (under `HqTenantId`) and converts existing-workspace matches (`_tenantInfoResolver`) into tagged **Expansion Leads** instead of throwing `409 workspace_exists`.

### Stage 5 — Operator-Approved Cutover & Rollback Rehearsal (`SCRIPE-742` Phase C)
- Execute final delta backfill, flip `Crm:HqPlatformSalesCutoverMode = CrmSingleWriter`, switch `/platform-sales` and `/entitlements/leads` to read/redirect to HQ `/crm/leads` while locking legacy `LeadsController` mutation endpoints to `409/410 Read-Only Legacy Mode`.
- **Rollback Plan**: If a P0 regression occurs, flip `Crm:HqPlatformSalesCutoverMode` back to `LegacyOnly` and replay any delta `crm.leads` created during the window back into `entitlements.PlatformLeads` using `IdempotencyKey`.

### Stage 6 — Post-Bake Legacy Retirement (Post-P0)
- Only after a full release cycle with zero active consumers and signed owner approval, archive and remove `PlatformLeads`, `LeadActivities`, and `LeadCommunicationLogs`.
