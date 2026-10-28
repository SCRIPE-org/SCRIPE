# 04 — Entitlements Platform Sales Inventory & Safe Migration Strategy (`R2 Reconciled`)

> **Provenance**: `VERIFIED_LOCAL_SOURCE` + `VERIFIED_BY_CODEX` (verified directly against `Entitlements` backend, `SelfServiceSignupController`, `SCRIPE-Frontend`, and `SCRIPE-Website` source files). Live HQ production database row counts, encrypted tenant-reference integrity, and orphan audits remain **`NOT_VERIFIED`** until `SCRIPE-741` is executed against the target environment.  
> **Revision**: **`R2 Final Reconciliation Pass (2026-10-27)`** — Reconciled against Codex [`05_ENTITLEMENTS_MIGRATION_AND_ROLLBACK_REVIEW.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/12_GOAL_02_CODEX_INDEPENDENT_REVIEW/05_ENTITLEMENTS_MIGRATION_AND_ROLLBACK_REVIEW.md), [`CRM_P0_DECISION_PACKAGE_RC2.md:56-65,166-205`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md#L56-L65), and [`AdminSecurityService.cs:41`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/AdminSecurityService.cs#L41).

---

## 1. Complete As-Built Inventory of Legacy Platform Sales (`VERIFIED_LOCAL_SOURCE` + `VERIFIED_BY_CODEX`)

### 1.1 Backend Entities & Persistence (`Entitlements` Module)
- **DbContext**: [`EntitlementsDbContext.cs:54-56`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs#L54-L56) (schema `entitlements`):
  - `DbSet<PlatformLead> PlatformLeads`
  - `DbSet<LeadActivity> LeadActivities`
  - `DbSet<LeadCommunicationLog> LeadCommunicationLogs`
- **Entity 1 — [`PlatformLead.cs:11-39`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/PlatformLead.cs#L11-L39)**:
  - Identity & Contact: `CompanyName`, `ContactName`, `Email`, `Phone`, `EditionKey`, `Message`, `BusinessType`, `TeamSize`, `PrimaryPriority`, `ParentLeadId` (`Guid?`)
  - Commercial State: `Source` (`LeadSource`: `Website = 0`, `Admin = 1`, `Import = 2`), `Status` (`LeadStatus`: `New = 0`, `Contacted = 1`, `Qualified = 2`, `Converted = 3`, `Closed = 4`), `AssignedToAdminId` (`string?`), `Notes` (`string?`), `RequestedAt` (`DateTime`)
  - Conversion Linkage: `ConvertedToTenantId` (`string?` — encrypted tenant reference), `ConvertedAt` (`DateTime?`)
  - Navigations: `Activities` (`ICollection<LeadActivity>`), `CommunicationLogs` (`ICollection<LeadCommunicationLog>`)
- **Entity 2 — [`LeadActivity.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/LeadActivity.cs)**:
  - `LeadId` (`Guid`), `Type` (`LeadActivityType`: `Submitted`, `StatusChanged`, `NoteAdded`, `Assigned`, `Converted`, `Closed`, `EmailSent`), `Summary`, `Note`, `FromStatus`, `ToStatus`, `ActorAdminId`, `ActorName`, `OccurredAt` (`DateTime`).
- **Entity 3 — [`LeadCommunicationLog.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/LeadCommunicationLog.cs)**:
  - `LeadId` (`Guid`), `Subject`, `BodyHtml`, `BodyText`, `SentByAdminId`, `SentByAdminName`, `RecipientEmail`, `RecipientName`, `SentAt`, `Status` (`CommunicationLogStatus`: `Pending`, `Sent`, `Failed`), `ErrorMessage`, `TemplateKey`, `SenderRole`.

### 1.2 Backend HTTP Endpoints (17 Total Endpoints)
1. **Admin Controller — [`LeadsController.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Entitlements/LeadsController.cs)** (`api/v{version:apiVersion}/leads`, 16 endpoints):
   - `POST /api/v1/leads` (`Create`, `[AdminOnly]`, `leads.create`)
   - `GET /api/v1/leads` (`GetAll`, `[AdminOnly]`, `leads.view`)
   - `GET /api/v1/leads/{id}` (`GetById`, `[AdminOnly]`, `leads.view`)
   - `PUT /api/v1/leads/{id}/status` (`UpdateStatus`, `[AdminOnly]`, `leads.update`)
   - `PUT /api/v1/leads/{id}/assign` (`Assign`, `[AdminOnly]`, `leads.assign`)
   - `POST /api/v1/leads/{id}/convert-to-tenant` (`ConvertToTenant`, `[AdminOnly]`, `leads.convert` + `tenants.create`)
   - `POST /api/v1/leads/{id}/notes` (`AddNote`, `[AdminOnly]`, `leads.update`)
   - `POST /api/v1/leads/{id}/send-email` (`SendLeadEmail`, `[PermissionRequired("leads.send_email")]`)
   - `GET /api/v1/leads/{id}/communications` (`GetLeadCommunications`, `[PermissionRequired("leads.view")]`)
   - `DELETE /api/v1/leads/{id}` (`DeleteLead`, `[AdminOnly]`, `leads.delete`) — *sets `LeadStatus.Closed` with note `"Deleted by admin."` (`LeadsController.cs:314-325`) rather than soft-deleting*
   - `POST /api/v1/leads/bulk-status` (`BulkUpdateStatus`, `[AdminOnly]`, `leads.update`)
   - `GET /api/v1/leads/{id}/activity` (`GetActivity`, `[AdminOnly]`, `leads.view`)
   - `GET /api/v1/leads/conversion/editions` (`GetConversionEditions`, `[AdminOnly]`, `leads.convert`)
   - `GET /api/v1/leads/conversion/editions/{editionId}/features` (`GetConversionEditionFeatures`, `[AdminOnly]`, `leads.convert`)
   - `POST /api/v1/leads/{id}/close` (`CloseLead`, `[AdminOnly]`, `leads.update`) — *normal commercial close distinct from `DELETE /leads/{id}`*
   - `GET /api/v1/leads/{id}/status-email-preview` (`GetStatusEmailPreview`, `[AdminOnly]`, `leads.update`)
2. **Public Contact Sales Intake — [`SelfServiceSignupController.cs:431-452`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Auth/SelfServiceSignupController.cs#L431-L452)**:
   - `POST /api/v1/auth/signup/contact-sales` (`[AllowAnonymous]`, `[EnableRateLimiting("Login")]`) → dispatches [`SubmitContactSalesLeadCommand`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/SubmitContactSalesLead/SubmitContactSalesLeadCommandHandler.cs).

### 1.3 Frontend & Public Website Consumers
- **Admin Platform Sales UI**:
  - `SCRIPE-Frontend/src/modules/billing/entitlements/leads/` (`leads.endpoints.ts`, `LeadsService.ts`, `useLeadsViewModel.ts`, `LeadsView.tsx`, `LeadConvertDialog.tsx`, `LeadDetailSheet.tsx`, `LeadEmailDialog.tsx`, mounted at `/entitlements/leads`)
  - Custom-fields integration in `useLeadsViewModel.ts:42-43,75-77` (binds registered lead entity type to shared custom-fields extension).
- **Public Contact Sales Form**:
  - `SCRIPE-Frontend/src/modules/shared/auth/signup/src/presentation/components/sales/ContactSalesStep.tsx` (`src/core/config/api-endpoints/auth.endpoints.ts` → `/v1/auth/signup/contact-sales`)
  - `SCRIPE-Website/src/lib/leads/submit-lead.ts` marketing contact-sales form

---

## 2. Five Verified Technical & Architectural Findings in Legacy Platform Sales

1. **Provisioning-Before-Status Non-Atomic Saga — `CONFIRMED REACHABLE VULNERABILITY / OPERATIONAL HAZARD` ([`ConvertLeadToTenantCommandHandler.cs:106-193`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/ConvertLeadToTenant/ConvertLeadToTenantCommandHandler.cs#L106-L193))**:
   - Calls `_tenantProvisioner.ProvisionTenantAsync(...)`, creates a `TenantSubscription` + feature overrides, and saves changes *before* updating `lead.Status = LeadStatus.Converted`. If the subsequent lead update fails, a live tenant and subscription remain provisioned while the lead stays unconverted (logged as `SAGA PARTIAL FAILURE`), and retrying hits a duplicate tenant code conflict without a durable conversion receipt or operation-key reconciler. It also catches provisioning exceptions and passes raw `ex.Message` to `Error.Problem`.
2. **Unprovisioned `Converted` Status Transition — `CONFIRMED DATA-INTEGRITY HAZARD` ([`UpdateLeadStatusCommandHandler.cs:62-77`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/UpdateLeadStatus/UpdateLeadStatusCommandHandler.cs#L62-L77) & [`BulkUpdateLeadStatusCommandHandler.cs:93-100`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/BulkUpdateLeadStatus/BulkUpdateLeadStatusCommandHandler.cs#L93-L100))**:
   - Allows `PUT /api/v1/leads/{id}/status` and `POST /api/v1/leads/bulk-status` to set `Status = LeadStatus.Converted` and `ConvertedAt = DateTime.UtcNow` **without** `ConvertedToTenantId` or calling `ITenantProvisioner`. Therefore, `Status == Converted` in historical data is **not** proof that a tenant was provisioned.
3. **Existing-Customer Expansion Blocked at Intake — `CONFIRMED PRODUCT/OPERATIONAL DEFECT` ([`SubmitContactSalesLeadCommandHandler.cs:76-90`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/SubmitContactSalesLead/SubmitContactSalesLeadCommandHandler.cs#L76-L90))**:
   - Rejects any `/contact-sales` submission whose generated tenant code or company name matches an existing tenant via `_tenantInfoResolver`, returning `409 Conflict`. This blocks existing SCRIPE customers from submitting expansion, consulting, or enterprise upgrade inquiries.
4. **Missing Optimistic Concurrency on Lead Mutations — `PLAUSIBLE HAZARD`**:
   - `UpdateLeadStatusCommand`, `AssignLeadCommand`, and `CloseLeadCommand` do not require or compare caller concurrency tokens.
5. **Omitted `[AdminOnly]` on `SendEmail` / `GetCommunications` & Protected-Admin Policy — `INTENTIONAL POLICY REQUIRING VALIDATION` ([`LeadsController.cs:272,295`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Entitlements/LeadsController.cs#L272) & [`PermissionAuthorizationHandler.cs:55-85`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs#L55-L85))**:
   - While `SendLeadEmail` and `GetLeadCommunications` omit explicit `[AdminOnly]`, [`DynamicPermissionPolicyProvider.cs:30-40`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/DynamicPermissionPolicyProvider.cs#L30-L40) enforces `.RequireClaim("admin", "true")` on every `[PermissionRequired]` (`Permission:*`) policy, and [`EntitlementsPermissionProvider.cs:413-455`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Providers/EntitlementsPermissionProvider.cs#L413-L455) marks `leads.*` as `PlatformOnly`. Furthermore, [`AdminSecurityService.cs:41`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/AdminSecurityService.cs#L41) restricts `isSystemProtectedAdmin` strictly to `admin.IsProtected && admin.IsSuperAdmin && admin.TenantId == null`. Add explicit HTTP negative tests across tenant admins, stale `PlatformOnly` role grants, and platform super-admins before retiring or migrating these routes.

---

## 3. Safe 6-Stage Migration & Cutover Strategy (`SCRIPE-741` → `SCRIPE-743` → `SCRIPE-742`)

> [!CAUTION]
> **Strict Migration & Reconciliation Invariants**:
> 1. **Do NOT delete or modify `PlatformLead` during Goal 01 or initial CRM slices.**
> 2. **Single Canonical Writer at All Times**: Never allow dual-write where both `entitlements.PlatformLeads` and `crm.leads` accept independent writes without a single owning writer.
> 3. **Keep `RC2-D6` Distinct from the 5 HQ Outcomes**: `RC2-D6` (`A`: projects inside CRM, `B`: WorkManagement tasks as project, `C`: typed handoff to delivery owner) governs the delivery-system boundary; RC2 §B (`CRM_P0_DECISION_PACKAGE_RC2.md:56-65`) defines the 5 HQ `OutcomeKind`s (`NewSaaS`, `ExistingTenantExpansion`, `DeliveryEngagement`, `PartnerEngagement`, `OtherCommercialOutcome`).
> 4. **Preserve Historical Semantic Truth & Never Auto-Provision During Backfill**:
>    - A legacy `PlatformLead` with `Status = Converted` must be reconciled against `ConvertedToTenantId` and authoritative Control Plane tenant records—never assumed to have provisioned a tenant if `ConvertedToTenantId` is null, and **never** used to auto-create or guess a tenant by company/email during backfill.
>    - Legacy `Closed` rows must distinguish normal commercial close (`POST /leads/{id}/close`) from admin delete-close (`DELETE /leads/{id}` with `"Deleted by admin."`) while preserving `LegacyLifecycleStatus = "Closed"` and raw notes—never silently guessed as `Lost` or erased.

### Stage 1 — Read-Only Inventory & Data Quality Preflight (`SCRIPE-741`)
- Run read-only diagnostics against target environments (`NOT_VERIFIED` until executed) to produce a signed preflight report covering:
  1. Total counts of `PlatformLeads`, `LeadActivities`, and `LeadCommunicationLogs` by `Status` and `Source`.
  2. **Conversion & Tenant-Reference Anomaly Buckets**:
     - `Status = Converted` where `ConvertedToTenantId IS NULL`
     - `ConvertedToTenantId IS NOT NULL` where `IIdEncryptionService.TryDecrypt` fails (undecryptable/rotated key)
     - Decrypted `ConvertedToTenantId` absent from Control Plane `Tenants`
     - Multiple `PlatformLead` rows pointing to the **same** Control Plane `TenantId`
     - Unconverted leads where a partial `SAGA PARTIAL FAILURE` tenant already exists in Control Plane
  3. **Closure & Hierarchy Buckets**:
     - `Status = Closed` via `DELETE /leads/{id}` (`"Deleted by admin."`) vs. `POST /leads/{id}/close`
     - `ParentLeadId` chains and duplicate email/company combinations
  4. **Extension, Actor & PII/FLS Governance Buckets**:
     - Custom-field values attached to `PlatformLead` entity IDs (`useLeadsViewModel.ts:42-43`) and explicit migration/archive disposition
     - Orphaned `AssignedToAdminId` or `EditionKey` references
     - PII/FLS classification and retention policy for raw `BodyHtml`, `BodyText`, `RecipientEmail`, `Phone`, and free-text `Note` payloads in `LeadActivities` and `LeadCommunicationLogs` before importing into HQ CRM.

### Stage 2 — Typed Idempotent HQ Fulfillment Handoff (`SCRIPE-743`)
- Define `IHqFulfillmentHandoffService` (`PROPOSED` in `Core.Application.Abstractions`, `C1-RC1` §8.3) supporting the 5 HQ outcome branches (`CRM_P0_DECISION_PACKAGE_RC2.md:56-65`, aligned with owner-approved `D6/C` + `PD-6` on `2026-10-27`):
  - `NewSaaS`: Authorized, durable new tenant + initial subscription request (`provider.sales.fulfillment.request` `PlatformOnly` + active `HqTenantId` + independent Control Plane `tenants.create` check). Includes a deterministic conversion operation-key reconciler that locates an already-created tenant from a prior attempt with the same `IdempotencyKey` / `FulfillmentRequestId` without creating duplicates or guessing by company/email.
  - `ExistingTenantExpansion`: Entitlements change request correlated to the already-linked Control Plane `TenantId` (prohibits create-tenant fallback).
  - `DeliveryEngagement`: Durable typed handoff (`D6/C`) routed to delivery owner / `PendingApproval` manual queue; creates **no** SaaS tenant.
  - `PartnerEngagement`: Routed for partner review/activation; creates **no** SaaS tenant.
  - `OtherCommercialOutcome`: Categorized manual handoff with required owner/reason; creates **no** SaaS tenant.
- If downstream fulfillment fails, `CrmFulfillmentRequest.State` updates to `Failed` / `ManualReview` while CRM Opportunity `Won` remains stable.

### Stage 3 — Replay-Safe Backfill Adapter & Dry Run (`SCRIPE-742` Phase A)
- Build an idempotent backfill command targeting the dedicated **SCRIPE HQ Internal Tenant** (`HqTenantId`):
  - Maps each `PlatformLead` to `crm.leads` + `crm.legacy_origins` following the 21-row field mapping in [`CRM_P0_DECISION_PACKAGE_RC2.md:166-191`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md#L166-L191) (`SourceSystem = "Entitlements.PlatformLead"`, `SourceEntityId = platformLead.Id`, `SourceChecksum`, `RowDisposition`), quarantining anomalous conversion refs into explicit review dispositions rather than guessing.
  - Maps `LeadActivity` and `LeadCommunicationLog` into immutable `crm.sales_activities` / `CommunicationLegacyRef` with original UTC timestamps (`OccurredAt`, `SentAt`), actor snapshots, and FLS classification preserved, with **zero outbound email re-sends**.
  - Migrates or preserves custom-field values keyed to legacy `PlatformLead` IDs per the signed `SCRIPE-741` disposition.
- Verify 100% row disposition, count parity, checksum parity, and encrypted tenant-reference reconciliation in a disposable dry-run environment.

### Stage 4 — Shadow Reads & Feature-Flagged Public Intake Routing (`SCRIPE-742` Phase B)
- Introduce feature flag `Crm:HqPlatformSalesCutoverMode` (`LegacyOnly` → `LegacyWriterWithCrmShadow` → `CrmSingleWriter`):
  - In `CrmSingleWriter` mode, `POST /api/v1/auth/signup/contact-sales` writes directly to HQ `CRM` (persisting intake receipt/outbox before email notification so email failure never drops an accepted lead) and turns existing-company matches into match/classification signals (`ExistingTenantExpansion` / repeat interest) rather than rejecting with `409`.

### Stage 5 — Operator-Approved Cutover & Rollback Rehearsal (`SCRIPE-742` Phase C)
- Execute final delta backfill, switch `Crm:HqPlatformSalesCutoverMode = CrmSingleWriter`, switch HQ admin UI to HQ CRM, and keep legacy `LeadsController` tables/routes read-only through the bake window.
- **Rollback Plan**: On any trigger (missing intake, non-reconciling counts/checksums, cross-tenant leakage, duplicate fulfillment), flip `Crm:HqPlatformSalesCutoverMode` back to the previous single writer and idempotently replay accepted delta records from durable source/outbox **without** deleting CRM history or auto-compensating already-provisioned Control Plane tenants.

### Stage 6 — Post-Bake Legacy Retirement (Post-P0)
- Retire legacy tables/routes only after signed count, activity, communication, custom-field, FLS/retention, and tenant-reference reconciliation.
