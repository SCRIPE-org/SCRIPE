# Existing Entitlements Lead System → Shared CRM — Extraction Workbench

**READ ONLY / NO MIGRATION APPROVED.** Evidence from `main` code files. No live row cardinalities, SQL migrations or E2E lead conversion executed in this pass.

## Existing entities inspected

### `PlatformLead`

- Required `CompanyName`, `ContactName`, `Email`; optional `Phone`, `EditionKey`, `Message`.
- `LeadStatus`: `New`, `Contacted`, `Qualified`, `Converted`, `Closed`. This status is **legacy SaaS-specific**: comment says `Converted` means paying tenant.
- `LeadSource`: `Website`, `Admin`, `Import`.
- Fields: `RequestedAt`, `ConvertedAt`, `ConvertedToTenantId` (encrypted string), `AssignedToAdminId`, `Notes`, `BusinessType`, `TeamSize`, `PrimaryPriority`, `ParentLeadId`.
- Code comments document dedup/cap/outbox design; behavior must be inspected in handlers and exercised in tests before treating those comments as verified runtime.

### `LeadActivity`

- `LeadId`, append-only intent, `Type`, `Summary`, `Note`, status before/after, `ActorAdminId`, `ActorName`, `OccurredAt`.
- Activity enums represent submission, status, note, assignment, converted, closed, email sent.

### `LeadCommunicationLog`

- `LeadId`, `Subject`, `BodyHtml`, `BodyText`, `SentByAdminId`, `RecipientEmail`, `RecipientName`, `SentAt`, `Status`, `TemplateKey`, `SenderRole`.
- Risk: sales-facing UI should not duplicate delivery-provider truth. Migration contract must decide CRM audit activity vs Communication delivery status.

## Explicit separation for migration

| Existing concept | Target authority | Migration constraint |
|---|---|---|
| `PlatformLead` commercial inquiry | CRM inside SCRIPE HQ internal tenant | Preserve original intake and historical status; do not auto-create Party on import without match policy |
| `LeadActivity` | CRM sales timeline | Preserve timestamps, actor attribution, source IDs and type translations |
| `LeadCommunicationLog` | CRM timeline *reference* plus Communication delivery truth | Do not silently rewrite immutable email history or lose provider status |
| `ConvertedToTenantId` | External reference from fulfilled SaaS deal to Control Plane | Never generate a new tenant during data backfill |
| `EditionKey` | Historical lead interest / product selection | Do not recast archived edition as current active subscription |
| `ParentLeadId` | Legacy ABM lead association | Evaluate mapping to Party organization/contact association with historical behavior retained |
| `PendingSignupSession` | Entitlements onboarding unless approved otherwise | Not automatically extracted with CRM just because a lead appeared in signup |
| `CommissionInvoice`, `TenantSubscription` | Platform commercial/billing authority | Not moved merely because the payer is a sales account |

## Engineering steps and acceptance before cutover

1. Inspect lead controllers/handlers with source paths; document all read/write routes, public intake rate limiting, permissions, event emissions and effective dedup behavior.
2. Inventory production/current database lead records, missing contact data, unmatched company names, conversions, dangling actor IDs and duplicates. Counts are **UNKNOWN** at this step.
3. Introduce new CRM storage behind feature gates without publicly changing response contracts.
4. Decide exact immutable IDs, source `LegacyLeadId`, idempotency and data migration/replay. Keep unique migration origin keys.
5. Define a reliable event/transaction boundary between existing public form and SCRIPE HQ tenant CRM, including platform-owned unauthenticated intake safety and denial-of-service protections.
6. Backfill and reconcile with checksums/counts; never overwrite observed history with inferred canonical identity.
7. Route writes to single authorized source during cutover; dual write only with reconciliation/outbox control and clearly bounded rollback.
8. Restore/replay all in-flight requests and idempotency keys; ensure lead form never drops qualified inquiries.
9. Audit and E2E: source → SCRIPE HQ lead → Party/contact resolution → opportunity → permissioned provisioning request → created tenant; plus custom-project branch without tenant.
10. Cut over reads/frontend, prove metrics, decommission legacy write path, retain archived mapping and rollback contract.

## Critical protected architecture boundary

**SCRIPE HQ CRM salesperson** can update commercial details within the internal tenant. Only a separate **privileged, policy-authorized and audited platform service** can provision tenants. Control Plane's API cannot trust `SCRIPE_HQ_TENANT_ID` by itself as a sufficient authentication/authorization mechanism. Distinct permissions, service identity, entitlement, anti-replay and idempotency are required.

## Evidence source paths

- [PlatformLead](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Entitlements/Entitlements.Domain/Entities/PlatformLead.cs)
- [LeadActivity](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Entitlements/Entitlements.Domain/Entities/LeadActivity.cs)
- [LeadCommunicationLog](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Entitlements/Entitlements.Domain/Entities/LeadCommunicationLog.cs)
- [Entitlements Leads controller family](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Entitlements/)


## Additional source-verified conversion and intake risks (2026-10-08 inspection)

**EVID-CRM-011 — Existing-customer enquiries are rejected early.** `SubmitContactSalesLeadCommandHandler` lines 72–90 checks generated subdomain and matching active tenant name, returning `workspace_exists` before saving the lead. This was a sensible signup collision check but is **not** acceptable as the generic SCRIPE company sales-intake policy: existing tenants may submit upgrade, consulting, or integration leads; organizations may legitimately share normalized display names. Split tenant-code validation from CRM inquiry acceptance.

**EVID-CRM-012 — Existing lead dedup is restrictive and contact-specific.** Intake lines 92–106 checks active lead by company; same email returns `duplicate_lead` Conflict, different email is attached using `ParentLeadId`. Target CRM needs explicit lead identity/duplicate policy: repeated marketing submission, second interest in a different product, coworkers on the buying committee, duplicate spam and consent revisions are distinct states. Do not simply preserve the rejection behavior.

**EVID-CRM-013 — Public intake limit is hardcoded.** `DailyLeadCap = 1_000`, enforced in `SubmitContactSalesLeadCommandHandler`. Evaluate against published rate-limiting policy, multi-origin/public intake and enterprise load; replace with security-governed configurable controls if target calls for it. Do not claim 1,000 is a market-supported operating threshold.

**EVID-CRM-014 — Sales lead creation precedes email delivery.** Source writes lead and LeadActivity with `SaveChangesAsync` then invokes `SendLeadEmailsAsync`. Email delivery failure/latency must not convert a stored lead into an invisible failed intake or retry duplicates; verify exact handler and API error semantics in the future runtime tests.

**EVID-CRM-015 — Provisioning is not transactionally atomic with CRM conversion state.** `ConvertLeadToTenantCommandHandler` lines 114–129 calls `ITenantProvisioner.ProvisionAsync(...)` before updating/saving the lead at lines 140–185. A catch at 186–193 explicitly logs `SAGA PARTIAL FAILURE` if the tenant exists but the lead status write fails; it rethrows, potentially encouraging the user to retry. New CRM provisioning should use an explicit persisted `FulfillmentRequest` with idempotency/correlation, reconciled status and safe retry/recovery. This is a concrete engineering risk, not proof production is currently broken.

**EVID-CRM-016 — Two distinct privileges already guard the legacy endpoint.** `LeadsController` `[HttpPost("{id}/convert-to-tenant")]` has `[AdminOnly]`, `[PermissionRequired("leads.convert")]` and `[PermissionRequired("tenants.create")]`. Preserve this defense-in-depth intent and harden it across the new SCRIPE HQ tenant → Control Plane service boundary. Do not collapse the two rights into an ordinary tenant CRM role.

**EVID-CRM-017 — Historical conversion semantics explicitly tie to tenant provision.** `PlatformLead.Status=Converted`, `ConvertedToTenantId` and `LeadActivityType.Converted` reflect specific legacy SaaS outcome. Do not mechanically map all of these to generic `Opportunity Won` or assume every Won deal must have a TenantId.

### Evidence refs

- [Current Contact Sales handler](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/SubmitContactSalesLead/SubmitContactSalesLeadCommandHandler.cs)
- [Current convert handler](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/ConvertLeadToTenant/ConvertLeadToTenantCommandHandler.cs)
- [Lead admin endpoint permissions](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Entitlements/LeadsController.cs)
