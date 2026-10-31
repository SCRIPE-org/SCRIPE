# 09 — Codex Independent Architecture, Security & Code Review Brief (`R2 + Goal 03 Sync`)

> **Review Lifecycle Status**:
> 1. **Goal 02 Independent Discovery & C1 Baseline Review — COMPLETE (`2026-10-27`, `VERIFIED_BY_CODEX`)**: Codex completed [`SCRIPE-CRM/12_GOAL_02_CODEX_INDEPENDENT_REVIEW/00`–`07`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/12_GOAL_02_CODEX_INDEPENDENT_REVIEW/00_CODEX_GOAL02_EXECUTIVE_VERDICT.md). All confirmed Goal 02 findings (`B1`–`B10`) were reconciled in Goal 01 `R2` ([`GOAL01_R2_FINAL_RECONCILIATION_REPORT.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/GOAL01_R2_FINAL_RECONCILIATION_REPORT.md)).
> 2. **Goal 03 Targeted Final C1 Contract Gate Review (`SCRIPE-731` — ACTIVE NEXT GATE)**: On `2026-10-27`, the Founder approved `D1`–`D6` (`B/B/B/B/B/C`) and `PD-1`–`PD-6` in conversation (`01_FOUNDER_DECISION_RECORD.md`, `SCRIPE-730` comment `10548`), and Argon prepared [`05_CRM_C1_RELEASE_CANDIDATE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md) (`C1-RC1 — READY FOR TARGETED CODEX TECHNICAL REVIEW`, `NOT FROZEN`) and [`09_CODEX_C1_REVIEW_HANDOFF.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/09_CODEX_C1_REVIEW_HANDOFF.md).
> 3. **Per-Slice Code & Test Review (`Slice 0`–`Slice 8`)**: Use §2 below before accepting any vertical slice.  
> **Revision**: **`R2 + Goal 03 Sync (2026-10-27)`**

---

## 1. Gate C1 Final Pre-Implementation Freeze Checklist (`SCRIPE-731` — See `09_CODEX_C1_REVIEW_HANDOFF.md`)

1. **Approved Product Governance Fidelity (`SCRIPE-730` — `D1`..`D6` = `B/B/B/B/B/C` & `PD-1`..`PD-6` Approved in Conversation `2026-10-27`)**:
   - Confirm [`05_CRM_C1_RELEASE_CANDIDATE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md) preserves every approved choice in [`01_FOUNDER_DECISION_RECORD.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/01_FOUNDER_DECISION_RECORD.md) without unapproved drift:
     - **`PD-1`**: `Opportunity.LeadId?`, `AccountId?`, `PartyId?` optional at create/discovery (`RC2:107`), mandatory before `default.proposal`, `Won`, or customer-bound HQ fulfillment (never bypassable by `crm.opportunities.stage.override`; `Lost` needs no `PartyId`).
     - **`PD-2`**: Exact 5 active `StageKey`s/ordering (`default.discovery`, `default.qualification`, `default.solution_fit`, `default.proposal`, `default.negotiation`) + terminal `default.closed_won` / `default.closed_lost` (`RC2:74-78`), and stage `%` probabilities kept as optional metadata.
     - **`PD-3`**: Adjacency rules, per-stage required exit fields, `crm.opportunities.stage.override` + `reason`, and `crm.opportunities.reopen` policy (blocked when any HQ `FulfillmentRequest` is active or succeeded).
     - **`PD-4`**: Customer-tenant `DealKind` (`NewBusiness`, `Expansion`, `Renewal`, `Services`) vs. SCRIPE HQ's 5 `OutcomeKind`s (`NewSaaS`, `ExistingTenantExpansion`, `DeliveryEngagement`, `PartnerEngagement`, `OtherCommercialOutcome`), controlled `LossReasonCode` list, and `approvalEvidenceRef`.
     - **`PD-5`**: ISO 4217 `CurrencyCode` (`Iso4217.IsActive`) per-currency grouping (zero silent cross-currency `SUM`), labeled *Pipeline Estimates*.
     - **`PD-6`**: `provider.sales.fulfillment.request` (`PlatformOnly` + `HqTenantId` + destination authority) and `DeliveryEngagement` (`D6/C`) audited manual queue.
2. **Unified C1 API, Permission (`ENG-OPEN-01`) & Jira Ownership Alignment**:
   - Confirm `05_CRM_C1_RELEASE_CANDIDATE.md` unifies routes, `[PermissionRequired]` (`AuthorizationAttributes.cs:11`), and resolves `ENG-OPEN-01` (`.read` route permissions vs. compiled `EntityReadAuthorizer.cs:82` `.view` & `CustomFields` `.update`).
   - Confirm `SCRIPE-744` remains frontend-only (`antigravity-frontend`) and allocated **`SCRIPE-748`** (`id: 11718`) owns Backend CRM Foundation (`codex-backend`).
3. **PartyKernel Seam & Partial-Failure Recovery (`SCRIPE-732`)**:
   - Confirm `IPartyReader` remains untouched for `Venue`, `Finance`, and `CatalogPricing`, while `ICrmPartyReadService` enforces `IPermissionChecker`, tenant isolation, non-enumerating `NotFound`, and `IRestrictedFieldsResolver` FLS masking.
   - Confirm `ICrmPartyWriteFacade` adds the missing durable idempotency receipt on `CreatePartyRelationship` (or an explicit composite `PartyKernelDbContext` command), uses deterministic per-step keys across `CreatePerson`, `CreateOrganization`, `CreateContactPoint`, and `CreatePartyRelationship`, prohibits cross-`DbContext` transactions, and defines bounded orphan diagnostics without auto-deleting canonical Parties.
4. **Platform Sales Migration Preflight & Rollback (`SCRIPE-741`–`743`)**:
   - Confirm `SCRIPE-741` preflight covers `Converted` with null/undecryptable/missing tenant refs, multi-lead-to-one-tenant refs, `DELETE /leads/{id}` (`"Deleted by admin."`) vs `POST /leads/{id}/close`, custom-field rows, and PII/FLS retention rules before `SCRIPE-742` backfill runs.

---

## 2. Per-Slice Adversarial Code & Test Audit Checklist (`Slice 0`–`Slice 8`)

### 2.1 Persistence, Tenancy & Concurrency (`CrmDbContext`)
- [ ] Does `CrmDbContext` override `IncludeOutboxInMigrations => true` (ADR-011) and place `outbox_messages` and `inbox_messages` inside schema `"crm"` across `PostgreSql`, `SqlServer`, and `Oracle` migration artifacts?
- [ ] Does `CrmDbContext.OnModelCreating` call `ApplyTenantFilters(modelBuilder)` and configure `TenantId` as `IsRequired()` on all CRM entities?
- [ ] Because `BaseDbContext.cs:151-154` has no global `!IsDeleted` filter, does **every** handler and custom query fail closed if `_currentUser.TenantId == null` and explicitly filter `.Where(x => x.TenantId == tenantId && !x.IsDeleted)`?
- [ ] Do all mutable CRM entities implement `IConcurrencyAwareEntity`, and do all update/qualify/link-party/stage/close/reopen/fulfillment handlers reject missing or stale `expectedRowVersion` with `409 Conflict`?
- [ ] Are relational acceptance tests executed against an approved disposable **PostgreSQL** database, with `SqlServer`/`Oracle` runtime status accurately reported (`NOT_VERIFIED` if not executed)?

### 2.2 Authorization, Record Visibility (`D4`) & FLS
- [ ] Are `[PermissionRequired("crm....")]` (`AuthorizationAttributes.cs:11`) attributes applied to every controller action using canonical `.read` HTTP route permissions (plus `.view`/`.update` compatibility aliases if adopted per `ENG-OPEN-01`), and does `CrmEntityExistenceChecker` enforce `!IsDeleted` + `ICrmRecordVisibilityPolicy` (`D4/B`)?
- [ ] Are HQ-only fulfillment routes protected by `PlatformOnly` `provider.sales.fulfillment.request` + `HqTenantId` check and tested across: (a) tenant admins (`403`), (b) stale `PlatformOnly` role grants (`403`), and (c) platform super-admins (`TenantId == null`) with and without explicit `X-Tenant-Context`?
- [ ] Is `D4` record visibility applied to `IQueryable` **before** `CountAsync`, sorting, pagination, lookup, report `SUM`/`COUNT`, and `crm.reports.export`?
- [ ] Do unauthorized, cross-tenant, soft-deleted, or malformed encrypted IDs return an indistinguishable `404 Not Found`?

### 2.3 Idempotency & Cross-Module Side Effects
- [ ] Are cross-`DbContext` transactions between `CrmDbContext` and `PartyKernelDbContext` absent, and does mid-sequence crash + client retry recover cleanly via per-step PartyKernel receipts without duplicating Parties?
- [ ] Is `CrmIdempotencyReceipt` persisted in the same `CrmDbContext` transaction as the business write, reauthorizing replays under current caller authority and returning `409 Conflict` on payload mismatch?
- [ ] Do `WorkManagement` follow-up tasks (`SCRIPE-739`) and `Communication` manual sends (`SCRIPE-740`) preserve canonical truth in their owning modules without shadow tables or shadow SMTP senders?

### 2.4 Frontend Architecture, Design System & Accessibility
- [ ] Does `SCRIPE-Frontend/src/modules/crm/` follow strict sub-module MVVM (`View -> ViewModel -> Repository -> Mapper -> Service -> IApiService`) with zero root `src/`/`locales/` and zero DTO or `IApiService` imports in presentation code?
- [ ] Are there zero raw Figma hex colors, zero resting card shadows, and zero `text-white` classes on Signal Lime surfaces (`text-nx-on-fill` enforced)?
- [ ] Does the 5-active-stage Kanban (`#8:2` subordinated to RC2) provide full keyboard `"Move Stage"` parity, `aria-live` announcements, and automatic rollback + `#76:1196` guard banner on `403`/`409`/`422`?
- [ ] Are all 4 data states (`#46:453`, `#46:466`, `#46:479`, `#46:492`) and EN/AR RTL layouts implemented and verified via real Frontend-to-Backend vertical-slice integration tests?
