# 09 — Codex Independent Architecture, Security & Code Review Brief

> **Purpose**: Structured adversarial review brief for **Codex** (`gpt-5.4` high-reasoning reviewer) across two review gates:
> 1. **Gate C1 Review**: Reviewing the proposed C1 Contract (`06_CRM_C1_CONTRACT_PROPOSAL_AND_DECISION_LOG.md`), PartyKernel P1 seam (`03_CURRENT_PARTY_AND_CROSS_MODULE_DEPENDENCIES.md`), and Platform Sales migration plan (`04_ENTITLEMENTS_PLATFORM_SALES_SAFE_MIGRATION_INVENTORY.md`) before implementation starts.
> 2. **Per-Slice Code & Test Review**: Reviewing each completed Gemini Flash vertical slice (`Slice 0`–`Slice 8`) before slice acceptance.

---

## 1. Gate C1 Pre-Implementation Review Checklist for Codex

1. **Source-of-Truth & RC2 Decision Integrity (`SCRIPE-730`)**:
   - Confirm no unsigned RC2 product recommendation (`RC2-D1` through `RC2-D6`) has been treated as approved without owner sign-off.
   - Confirm Figma concept features (4 pipelines on `#10:2`, `Closed Won` as a 6th draggable Kanban column on `#8:2`, AI forecast widgets on `#5:2`, custom schema builder on `#13:2`) are excluded from P0 unless explicitly signed by the owner.
2. **PartyKernel Boundary & FLS Safety (`SCRIPE-732`)**:
   - Verify `CRM` stores only `LinkedOrganizationPartyId` / `LinkedPersonPartyId` (`Guid`) and commercial overlay attributes (`CrmAccount`, `CrmContact`), never a duplicate person/organization master table.
   - Verify the fix for [`PartyReader.cs:36`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/CrossModule/PartyReader.cs#L36) enforces `IPermissionChecker`, tenant scope (`tenantId != null`), and `IRestrictedFieldsResolver` (FLS) across all Party summary and candidate search responses.
   - Verify [`PartyRelationshipType.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Enums/PartyRelationshipType.cs) commercial enum additions use explicit integer values and preserve existing `Guardian = 0`, `EmergencyContact = 1`.
3. **Platform Sales Strangler & Control Plane Separation (`SCRIPE-741`, `742`, `743`)**:
   - Verify `CRM` Opportunity `Won` never calls `ITenantProvisioner` or creates `TenantSubscription` directly.
   - Verify `IHqFulfillmentHandoffService` (`SCRIPE-743`) requires independent Control Plane authorization (`tenants.create` / `[AdminOnly]`) and idempotency.
   - Verify the `SCRIPE-742` migration strategy maintains a **single canonical writer** at every phase, preserves `LegacyOriginId`, `LegacyRawStatus`, `ConvertedTenantId`, and original timestamps, and does not misclassify legacy `Closed` leads (including `DELETE /leads/{id}` admin closures) as `Lost`.

---

## 2. Per-Slice Adversarial Code & Test Audit Checklist for Codex

### 2.1 Persistence, Tenancy & Concurrency (`CrmDbContext`)
- [ ] Does `CrmDbContext` override `IncludeTransactionalMessagingModel => true` (ADR-011) and place `outbox_messages` and `inbox_messages` inside schema `"crm"` across `PostgreSql`, `SqlServer`, and `Oracle`?
- [ ] Does `CrmDbContext.OnModelCreating` call `ApplyTenantFilters(modelBuilder)`?
- [ ] Does **every** handler and custom query explicitly check `_currentUser.TenantId != null` and filter `.Where(x => x.TenantId == tenantId && !x.IsDeleted)` so neither a missing global soft-delete filter nor a null tenant claim can leak rows?
- [ ] Do all mutable CRM entities implement `IConcurrencyAwareEntity`, and do all update/stage-move/close handlers reject missing or stale `RowVersion` with `409 Conflict`?

### 2.2 Authorization, Record Visibility (`Own` / `Team` / `All`) & FLS
- [ ] Are `[PermissionAuthorize("crm....")]` attributes applied to every controller action?
- [ ] For HQ-only endpoints (`hq-fulfillment`, platform sales cutover), is `[AdminOnly]` explicitly applied, and is tenant-context vs platform-admin authorization tested against the [`PermissionAuthorizationHandler.cs:55-61`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs#L55-L61) protected-role short-circuit?
- [ ] Is record visibility (`Own` / `Team` / `All`) applied in the database `IQueryable` **before** `CountAsync`, sorting, pagination, and report aggregation (`SUM`/`COUNT`)?
- [ ] Do unauthorized, cross-tenant, soft-deleted, or malformed encrypted IDs return an indistinguishable `404 Not Found`?

### 2.3 Idempotency & Cross-Module Side Effects
- [ ] Is `CrmIdempotencyReceipt` persisted in the same transaction as the business write for Lead intake, Lead conversion, Stage move, and Opportunity close?
- [ ] Does replaying the same `Idempotency-Key` with a mutated payload return `409 Conflict` (`crm.idempotency_payload_mismatch`)?
- [ ] Do `WorkManagement` follow-up tasks (`SCRIPE-739`) validate CRM entity existence via `IEntityTypeRegistry` and `IEntityExistenceRegistry` without cross-module DB joins?
- [ ] Do `Communication` manual sends (`SCRIPE-740`) reflect canonical delivery status from `Communication` without a shadow SMTP sender?

### 2.4 Frontend Architecture, Design System & Accessibility
- [ ] Does `SCRIPE-Frontend/src/modules/crm/` strictly follow the sub-module MVVM pattern (`View -> ViewModel -> Repository -> Mapper -> Service -> IApiService`) with zero DTO or `IApiService` imports in presentation code?
- [ ] Are there zero raw Figma hex colors (`#090D12`, `#12191E`, `#131A20`, `#C4F70F`, etc.) and zero `text-white` classes on Signal Lime surfaces?
- [ ] Does the Kanban board (`#8:2`) provide full keyboard stage movement parity, screen-reader announcements, and automatic rollback + `#76:1196` error banner on `409`/`422`/`403`?
- [ ] Are all 4 data states (`#46:453` Empty, `#46:466` Loading, `#46:479` Error, `#46:492` Access Denied) and EN/AR RTL layouts implemented and tested?
