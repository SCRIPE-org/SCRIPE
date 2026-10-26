# SCRIPE CRM P0 Decision Package — RC2

**Status: PROPOSED FOR OWNER SIGNOFF — not approved, not implementation-complete.**  
**Evidence level:** `E2_STATIC` for source review; no CRM runtime, provider, database, migration, or E3 behavior was validated in this work.  
**Pack snapshot:** 2026-10-08. **Current refs refreshed from GitHub:** monorepo `8860e22ac1a9e1811442e58c1be2b3530564d686`; Backend `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d`; Frontend `7b27d47b22d9047339c3e530d6d5dc89f1502031`.

This package consolidates the requested signoff memo, P0 functional PRD, proposed boundary model/API contracts, legacy extraction and rollout inventory, and sequential issue/PR slices. It does not change code, create GitHub issues, or claim a feature is complete.

## A. Founder signoff memo — six blocking choices

The approved boundary remains binding: one reusable CRM engine for SCRIPE HQ and eligible customer tenants; SCRIPE HQ is a first-class internal tenant; the Platform Control Plane stays separate and owns tenant provisioning, plans, subscriptions, entitlements, and platform administration. CRM `Won` is not provisioning. This is the approved architecture direction in ADR-001; implementation and all choices below remain open. (Pack `ADR-2026-10-08-001`, blob SHA `71de8e58…`; current `START_HERE_EXECUTE_NOW.md`, blob SHA `faa9163d…`.)

| # | Blocking choice | Options and tradeoffs | Recommended default for signoff |
|---|---|---|---|
| 1 | **B2C and individual buyers** | **A. B2B only:** simpler qualification and account UX; blocks legitimate individual customers. **B. B2B-first, support Person and Organization:** covers both while keeping company sales efficient; needs person-account UX and careful account semantics. **C. Equal B2B/B2C:** broader launch UX and rules, larger initial scope. | **B.** Both Party types can be accounts/contacts; default onboarding and reports are B2B-oriented. Do not require a company for an individual opportunity. |
| 2 | **Direct opportunity creation** | **A. Lead required:** one controlled funnel; slows referrals, renewals, and manager-entered qualified deals. **B. Direct opportunity allowed:** supports already-qualified deals; requires source/provenance and qualification audit. **C. Direct only for managers:** less rep flexibility; creates role-specific edge cases. | **B.** Leads may qualify into one or more opportunities; authorized users may also create an opportunity directly with source and qualification rationale. |
| 3 | **Pipelines and stages** | **A. One fixed global pipeline:** consistent reporting; poor fit for different sales motions. **B. One tenant-editable default pipeline:** meets basic needs with contained configuration. **C. Multiple configurable pipelines in P0:** flexible; adds selection, migration, and reporting complexity. | **B.** One editable default pipeline in P0. Stable stage keys and terminal outcomes; support multiple pipelines in P1. Sign off on the default stages and transition guards below. |
| 4 | **Record ownership and visibility** | **A. Private to owner:** strongest default privacy; hinders team coverage and manager reporting. **B. Owner + assigned team, with explicit manager grants:** practical collaboration; requires server-side row scope. **C. Tenant-wide by default:** easiest collaboration; broad exposure of commercial and personal data. | **B.** Deny by default outside owner/team/authorized manager. Tenant-wide sharing is an explicit policy, not implicit access. |
| 5 | **Tasks and communications in P0** | **A. Build CRM tasks and email delivery:** one UI; duplicates WorkManagement and Communication truth. **B. CRM activity timeline + WorkManagement follow-up tasks + Communication send/delivery:** reuses owners; requires references and failure handling. **C. Timeline only, defer tasks and outbound messages:** least integration; does not meet scheduled follow-up job. | **B.** Schedule a follow-up through WorkManagement; record the CRM activity/reference. Send only manually initiated, permissioned communication through Communication; no campaigns, sequences, or AI automation. |
| 6 | **Bespoke project / services handoff** | **A. Model projects and delivery inside CRM:** end-to-end visibility; turns CRM into a project system. **B. Create WorkManagement tasks as project:** quick; tasks do not define engagement, contract, or delivery ownership. **C. Typed handoff to delivery owner:** respects domain boundaries; requires an owner/API contract before automation. | **C.** A won opportunity can create a durable `DeliveryEngagement` fulfillment request and external reference. No tenant provisioning. Until a delivery owner is selected, handoff remains queued for manual acceptance. |

**Proposed decision:** accept each recommended default or select an option for each row. **Founder signoff:** ____________________  **Date:** __________  **Exceptions / rationale:** _______________________________________________

These six choices are the only product decisions requested for this memo. They do not approve an implementation, Party schema details, a provider architecture, or a production cutover. Detailed Party creation invariants are already approved in ADR-002; Party implementation readiness remains a separate gate.

## B. P0 functional PRD — user work first

### Product outcome

Give a sales team a tenant-safe place to manage buying intent from first inquiry through qualification, opportunity, follow-up, and outcome. Reuse canonical Party identities and existing task/message services. Support SCRIPE HQ’s product subscriptions and its broader custom delivery business without granting ordinary CRM users control-plane authority. Ordinary customer tenants see only the standard CRM surfaces licensed to them; no SCRIPE provisioning, plan administration, or provider-only options appear in their navigation or APIs.

### Roles and user journeys

| Role | Journey and acceptance outcome |
|---|---|
| Sales representative (any CRM tenant) | Creates a Lead from a referral, inbound inquiry, or call; records original submitted contact facts and source; searches for and relates an existing Party Organization/Person or leaves the identity unresolved; assigns/schedules a follow-up; qualifies the lead; creates one or more opportunities; moves an opportunity through permitted stages; closes won/lost with required outcome/reason. Can see only own and authorized team records. |
| Sales manager | Reviews team workload and overdue actions; assigns/reassigns leads and opportunities; sees pipeline and basic counts/value by stage, owner, outcome, and period; can grant or revoke sharing under policy; can reopen/override a transition only with an audited permission. Reports never imply cash collected. |
| Sales operations / tenant CRM administrator | Enables the entitled CRM surface, configures one default pipeline and required transition fields, assigns roles/teams, and reviews change history. Cannot weaken tenant isolation, compliance, or record permissions. |
| SCRIPE HQ account manager | Finds an existing HQ customer Party and its linked SaaS tenant, then records an expansion/renewal opportunity. Won creates an Entitlements handoff for the **same** tenant; no new tenant is made. |
| SCRIPE HQ SaaS salesperson + provisioning operator | Accepts a public Contact Sales inquiry into HQ CRM, qualifies it, links Party and commercial offer, gets the required commercial approval, and requests new SaaS provisioning. A separate Control Plane authorization approves and executes it. Sales staff do not receive general tenant-admin rights. |
| SCRIPE HQ delivery manager | Accepts a won bespoke software, website/mobile, integration, implementation, migration, or consulting engagement handoff. The deal can be won without creating a SCRIPE SaaS tenant. |
| SCRIPE HQ partner owner | Records a reseller/technology partnership opportunity and routes its outcome to partner review/agreement. It does not masquerade as a SaaS tenant sale. Full partner activation is a later wave. |
| Compliance reviewer | Uses purpose-limited access to review protected data requests, consent/provenance, export, and retention actions; reads are audited and sensitive Party fields remain permission-scoped. |

### Normal tenant workflow

1. **Start Lead:** capture who submitted, organization/person text as supplied, source/channel, sales interest, and timestamp. Show likely same-tenant Party matches; never silently merge or create a canonical Party from a company-name match. Creating/linking a Party uses PartyKernel and its atomic typed create API once ready.
2. **Relate buyer:** optionally link one Organization Party and multiple Person Parties/roles (buyer, decision maker, signatory, billing contact). Allow no Party link while incomplete. A Person can be associated with multiple organizations over time.
3. **Follow up:** schedule a task in WorkManagement with CRM target reference, owner, due instant, and reminder preference. Timeline shows the task reference and completion state without owning another task aggregate.
4. **Qualify:** record qualification outcome, reason, and actor. Qualified lead can create a new opportunity; direct opportunity creation is allowed only if decision 2 is signed, with source and rationale.
5. **Progress / close:** move through the approved pipeline; each move is policy-checked, version-checked, and audited. Won or Lost records close time/actor; Won is a sales result and does not imply money received, implementation complete, subscription active, or tenant provisioned.
6. **Report:** see own/team pipeline, next actions, aging and stage totals. Export is separately permissioned, bounded, purpose logged, and tenant scoped.

### SCRIPE HQ outcome branches

The sales motion/outcome is explicit on the opportunity and fulfillment request, independent of the pipeline stage:

| Outcome kind | Won action | Control Plane tenant created? |
|---|---|---|
| `NewSaaS` | Authorized, durable new tenant + initial subscription request | Yes, only after separately authorized fulfillment |
| `ExistingTenantExpansion` | Entitlements change request correlated to the already-linked tenant | No; the existing tenant ID remains stable |
| `DeliveryEngagement` | Route a custom software, ERP, website/mobile, integration, migration, implementation, or consulting engagement to delivery owner | No by default |
| `PartnerEngagement` | Route partnership/reseller agreement for review/activation | No by default; partner activation contract is later-wave |
| `OtherCommercialOutcome` | Manual categorized handoff with required owner/reason until a domain owner is established | No implicit provisioning |

An existing customer is valid Contact Sales input. A shared company name is a match hint, not a denial, duplicate verdict, or authorization rule. Repeated submissions are separated into transport retry (same idempotency key, one receipt), repeat interest (new sales intent), colleague/buying-group member, spam, and duplicate requiring review.

### P0 scope and exclusions

**P0:** tenant-scoped Lead CRUD and qualification; Party references and bounded Party summary/search contract; account/contact participation overlay without copied master identity; one pipeline with guarded stages; direct-create support if signed; assignments and ACL; append-only audit/activity; one next-action task through WorkManagement; manual Communication integration; basic reports; five typed outcome values; durable fulfillment request contract; Arabic/English and RTL-ready UX; migration design and safe backfill/cutover plan.

**Not P0:** marketing campaigns, mass email, automated sequences, lead scoring, AI, full forecasting, CPQ, accounting, full PSA/project management, general BPM builder, advanced multi-pipeline operations, full partner lifecycle. No SCRIPE-only fulfillment menu is shown to a normal tenant.

### Stage identifiers and transition policy proposed for signoff

Use immutable, pipeline-scoped `StageKey` values; labels are localized/editable snapshots and never the identity. Default keys: `default.discovery`, `default.qualification`, `default.solution_fit`, `default.proposal`, `default.negotiation`. `default.closed_won` and `default.closed_lost` are terminal **outcomes**, not normal editable stages. Stage row IDs are opaque GUIDs; key + pipeline version is the durable semantic reference in audit/history. Keys cannot be renamed/reused after an opportunity references them; retire a key and preserve the historical label snapshot instead.

P0 guardrails: new opportunity starts at Discovery; normal moves follow the configured forward path; skip/backward moves require `crm.opportunities.stage.override` and reason; `Won` requires an outcome kind and required commercial approval/close facts; `Lost` requires a loss reason; reopening a terminal opportunity requires manager permission, reason, and an append-only event. A tenant admin may change labels/order and allowed required fields, but cannot delete referenced stages, remove audit, bypass ACL, or change past opportunity meaning. Store optimistic concurrency/version on moves. This is a proposed policy pending decision 3, not a current implementation.

## C. Boundary ERD and API contract skeleton

### Domain ownership and ERD

```mermaid
erDiagram
  CRM_LEAD ||--o{ CRM_ACTIVITY : has_timeline
  CRM_LEAD o|--o{ CRM_OPPORTUNITY : qualifies_to
  CRM_PIPELINE ||--|{ CRM_PIPELINE_STAGE : configures
  CRM_PIPELINE_STAGE ||--o{ CRM_OPPORTUNITY : current_stage
  CRM_OPPORTUNITY ||--o{ CRM_ACTIVITY : has_timeline
  CRM_OPPORTUNITY ||--o{ CRM_OPPORTUNITY_PARTY_ROLE : has_participants
  CRM_OPPORTUNITY ||--o{ CRM_FULFILLMENT_REQUEST : requests
  CRM_ACCOUNT_PARTY_REF ||--o{ CRM_OPPORTUNITY : commercial_context
  PARTY_PERSON_OR_ORGANIZATION ||--o{ CRM_ACCOUNT_PARTY_REF : external_reference
  CRM_OPPORTUNITY ||--o{ WORK_ITEM_REF : followups
  CRM_ACTIVITY ||--o{ COMMUNICATION_REF : delivery_reference
```

All CRM-owned rows carry `TenantId`; every primary/business key and index is tenant scoped. The Party link is an opaque PartyId resolved by PartyKernel, with no cross-module EF navigation or DB FK. Account/contact name, legal identifiers, addresses, and contact points remain Party-owned. CRM owns sales account preferences, opportunity roles, qualification, commercial estimates, stage and sales history. `WORK_ITEM_REF` and `COMMUNICATION_REF` are references to owning modules. `FulfillmentRequest` is CRM’s durable intent and correlation record; Control Plane, Entitlements, WorkManagement/delivery, Finance, and Communication own their execution facts.

### P0 entities and invariants

| CRM concept | Minimum fields / invariants |
|---|---|
| `Lead` | TenantId, Id, lifecycle status, original submitted snapshots, Source/SourceReference, received UTC, optional PartyId/AccountId, owner/team, qualification result/reason, idempotency source key, audit fields, concurrency. One record represents one buying intent, not a unique company. |
| `CrmAccountPartyRef` | TenantId, CRM AccountId, PartyId, account type/context, CRM-owned relationship/customer tier preferences. Unique active ref per Party under tenant policy; no copied canonical attributes. May be a projection if the first slice does not need a stored overlay. |
| `Opportunity` | TenantId, Id, optional LeadId, optional AccountId/PartyId, PipelineId, StageId + StageKey + label/version snapshot, owner/team, outcome kind, estimated amount and ISO currency, target close date, win/loss reason, status/timestamps, row version. Many opportunities may relate to one Account. No cash/subscription truth. |
| `Pipeline` / `PipelineStage` | TenantId, stable IDs, immutable keys, version, stage order, allowed-next keys, localized labels, active/retired flag, requirements. Historical snapshots survive config edits. |
| `OpportunityPartyRole` | TenantId, OpportunityId, PartyId, role code, valid-from/to, provenance. Represents buying group roles, not login/membership. |
| `SalesActivity` | TenantId, LeadId/OpportunityId, activity kind, actor, occurred UTC, immutable event/note; modifications are new audited events. May reference WorkManagement/Communication IDs. |
| `FulfillmentRequest` | TenantId, OpportunityId, request kind, stable request/idempotency key, approval evidence ref, immutable payload snapshot/version, state, retry count, correlation/outbox ID, external target/reference, error classification, requested/completed timestamps. CRM Won remains stable if fulfillment fails. |
| `LegacyOrigin` | Target entity ID, source system/entity/key, source version, imported-at UTC, source checksum, row disposition. Unique by source system + source entity + source ID. |

### Proposed API contract skeleton (names are illustrative; no route is implemented)

| Endpoint / query | Permission and contract |
|---|---|
| `POST /api/v1/crm/leads` | `crm.leads.create`; server tenant from authenticated context, not body. Accept source, original submission, optional Party/account refs, idempotency key. Returns lead ID + receipt. |
| `GET /api/v1/crm/leads?page=&pageSize=&status=&owner=` / `GET .../leads/{id}` | `crm.leads.read`; tenant + owner/team/manager ACL in query and detail path; pageSize capped at 100; mask Party facts by Party read policy. |
| `POST .../leads/{id}/qualify` | `crm.leads.qualify`; expected version, decision/reason, optional create-opportunity intent; idempotent command. Does not call provisioning. |
| `POST .../opportunities` | `crm.opportunities.create`; direct creation only if decision 2 is approved; source and rationale required for direct path. |
| `POST .../opportunities/{id}/stage` | `crm.opportunities.stage`; expected version, target stage key, reason where needed. Server checks transition map, required close facts, tenant and object scope. |
| `POST .../opportunities/{id}/close` | `crm.opportunities.close`; Won/Lost, outcome kind, required facts and expected version. No generic side-effect to Control Plane. |
| `PUT .../leads/{id}/owner` and `PUT .../opportunities/{id}/owner` | `crm.records.assign`; actor must manage record/team; assignment history appended. |
| `POST .../{leadId}/activities` | `crm.activities.create`; append-only note/call/meeting reference; actor and UTC timestamp server assigned. |
| `POST .../activities/{id}/follow-up` | `crm.activities.followup`; creates WorkManagement item with tenant/object link and idempotency key; CRM retains returned reference. |
| `POST .../communications` | `crm.communications.send`; requires Party/recipient read + CRM send permission and Communication authorization; outbox-backed intent; CRM stores message reference, not parallel delivery state. |
| `POST .../opportunities/{id}/fulfillment-requests` | HQ-only adapter permission `provider.sales.fulfillment.request` plus Control Plane authorization for SaaS actions. Customer tenant routes cannot reach provider adapter. Requires approval ref and idempotency key. |
| `GET .../reports/pipeline` | `crm.reports.read`; tenant + owner/team scope filters apply before aggregation; estimate values never labeled revenue/cash. |

### Party read APIs and ACLs

Use existing PartyKernel `IPartyReader.GetByIdAsync(tenantId, partyId)` as the current bounded read baseline per the pack’s integration contract matrix. Contract freeze required before CRM API implementation: tenant-scoped `GetPartySummary(tenantId, partyId, purpose)` and `SearchPartyCandidates(tenantId, query, purpose, limit)`; optional `GetContactFacts(tenantId, partyId, requestedScopes)` for permitted contact availability/verification. Proposed APIs return only fields granted to that actor and purpose, and differentiate no match from foreign-tenant match without disclosing existence. CRM link/create endpoints require same tenant, stable PartyId, immutable type, and atomic Person/Organization create. No CRM role may write Party name/contact facts through CRM endpoints. Party creation and lookup permission remain independently enforced by PartyKernel; CRM applies object ACL before returning or bulk-resolving refs.

### Security matrix

| Principal | CRM data | Party facts | SCRIPE fulfillment |
|---|---|---|---|
| Tenant rep | Own/team records and allowed fields | PartyKernel-authorized tenant-scoped summary | Never |
| Tenant manager/admin | Tenant records only within granted scope; config rights separate | Same Party tenant + field scopes | Never |
| SCRIPE HQ rep/account manager | HQ tenant records only by ownership/team grant | HQ Party facts by purpose/permission | May request only if separately granted; cannot execute Control Plane operation directly |
| HQ provisioning operator/service | Minimal correlated won deal snapshot; reason and actor logged | No broad Party export | Control Plane independently validates service identity, scope, approval, entitlement and idempotency |
| Platform operator | Platform Control Plane data; no implicit HQ CRM read | No implicit CRM Party access | Platform administration under its separate authorization |

Authenticated actor + tenant context + permission + record/team scope + purpose are checked on list, detail, search, joins, report, export and write paths. TenantId from route/body is never authority. HQ internal tenant identity is not a provider API credential.

## D. Legacy field migration, routing, rollout, and risks

### As-built inventory and claim evidence

The following claims are direct static source reads (`E2_STATIC`), not runtime results:

| Claim | File + symbol | Source SHA (Backend tip / blob) |
|---|---|---|
| Lead has company/contact/email/phone, edition/message, legacy status/source, timestamps, converted tenant ref, assigned admin, notes, discovery fields, ParentLeadId; statuses New/Contacted/Qualified/Converted/Closed; sources Website/Admin/Import. | [`Entitlements.Domain/Entities/PlatformLead.cs`](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d/src/Modules/Entitlements/Entitlements.Domain/Entities/PlatformLead.cs) — `PlatformLead`, `LeadStatus`, `LeadSource` | commit `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d`; blob `93c35df6a2c43193ceeab5ddabafe8cb2ee52c7c` |
| Activity is a lead-linked event with type, summary, note, optional from/to status, encrypted actor ID/name, UTC occurrence; enum includes Submitted/StatusChanged/NoteAdded/Assigned/Converted/Closed/EmailSent. | [`Entitlements.Domain/Entities/LeadActivity.cs`](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d/src/Modules/Entitlements/Entitlements.Domain/Entities/LeadActivity.cs) — `LeadActivity`, `LeadActivityType` | commit `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d`; blob `704be35dc71ea27b42d0c7bac04133e7c75bb4fb` |
| Email log holds subject, HTML/text bodies, sender admin ID/name, recipient email/name, sent time, Pending/Sent/Failed, error text, template key and sender role. | [`Entitlements.Domain/Entities/LeadCommunicationLog.cs`](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d/src/Modules/Entitlements/Entitlements.Domain/Entities/LeadCommunicationLog.cs) — `LeadCommunicationLog`, `CommunicationLogStatus` | commit `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d`; blob `d72f02ad3516ba7fa632f477d1cd013fc2320bb1` |
| Public intake normalizes email/company, rejects generated tenant-code collision and exact case-insensitive tenant-name match before save, rejects same-company+email active duplicate, parent-links a different-email colleague, applies a hardcoded 1,000/day cap, then saves lead/activity before sending email. | [`Entitlements.Application/Commands/Leads/SubmitContactSalesLead/SubmitContactSalesLeadCommandHandler.cs`](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/SubmitContactSalesLead/SubmitContactSalesLeadCommandHandler.cs) — `Handle`, `DailyLeadCap` | commit `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d`; blob `e3cbaba76b2745ca82d9957c927815b49cb838a7` |
| Authenticated admin API includes create, paged/search list (page size capped at 100), detail, status, assignment, notes, activity, communications, email, bulk status, conversion, soft delete; create skips public dedup/cap. | [`Host/API/Controllers/Entitlements/LeadsController.cs`](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d/src/Host/API/Controllers/Entitlements/LeadsController.cs) — `LeadsController` | commit `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d`; blob `b20e54ced7b095c3a107152f3ea7029c3c1ae131` |
| `POST /contact-sales` is anonymous and `Login` rate-limited; contact-sales checkout signup returns validation 422 from register path. | [`Host/API/Controllers/Auth/SelfServiceSignupController.cs`](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d/src/Host/API/Controllers/Auth/SelfServiceSignupController.cs) — `ContactSales`, `Register` | commit `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d`; blob `8f875c8b24a22abcc5b23b63f706fc13ff1838d8` |
| Convert handler provisions first, mutates/saves Converted status and tenant reference afterward; explicitly logs `SAGA PARTIAL FAILURE` if save fails after tenant exists. | [`Entitlements.Application/Commands/Leads/ConvertLeadToTenant/ConvertLeadToTenantCommandHandler.cs`](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/ConvertLeadToTenant/ConvertLeadToTenantCommandHandler.cs) — `Handle` | commit `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d`; blob `44ded1c97c888e284c74e2eeb24835bc48fbf5ac` |
| Existing targeted tests assert fresh intake and the legacy workspace-name/code and duplicate-email rejections. No conversion test was found in the targeted source search. | [`tests/Entitlements.Application.Tests/SubmitContactSalesLeadCommandHandlerTests.cs`](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d/tests/Entitlements.Application.Tests/SubmitContactSalesLeadCommandHandlerTests.cs) — `SubmitContactSalesLeadCommandHandlerTests` | commit `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d`; blob `1e9dc0213fb611b60bdda1acc44e6ebe85e89361` |

Legacy conversion currently has separate admin/permission attributes for `leads.convert` and `tenants.create` in the pack’s inspected controller evidence; the new adapter must retain defense in depth across the HQ-tenant-to-Control-Plane boundary. The existing code is not permission to keep platform sales inside Entitlements forever or to move subscriptions/finance into CRM.

### Field-level mapping (preserve original semantics)

| Legacy source | CRM destination | Transform and guard |
|---|---|---|
| `PlatformLead.Id` | `LegacyOrigin.SourceEntityId`; target Lead ID linked in map | Exact GUID + source `Entitlements.PlatformLead`; unique source key; never reissue intake on replay. |
| `CompanyName` | `Lead.SubmissionSnapshot.companyName`; optional Party Organization link only after controlled resolution | Preserve raw submitted value; no company-name uniqueness; no automatic match or denial. |
| `ContactName` | `Lead.SubmissionSnapshot.contactName`; optional Party Person link | Preserve raw form; do not guess name parts or create a duplicate person during backfill. |
| `Email` | `Lead.SubmissionSnapshot.email`; Party contact only after authorized resolution | Preserve original; normalize into separately protected lookup form if policy allows; retain provenance/consent. Never expose raw PII in migration logs. |
| `Phone` | `Lead.SubmissionSnapshot.phone`; optional Party contact | Preserve raw value/country hint; no guessed normalization/verification; Party link remains explicit. |
| `Message` | `Lead.SubmissionSnapshot.message` or restricted legacy note | Preserve by retention policy; sanitize display at rendering, not source history. |
| `EditionKey` | `Lead.InterestSnapshot.legacyEditionKey` | Preserve exact text/name and source timestamp; map to current offer only by reviewed mapping. Never treat as current subscription/active entitlement. |
| `Status` | `Lead.LegacyLifecycleStatus` + explicit map to new Lead status | Preserve original enum and lifecycle event. `Converted` means legacy SaaS tenant conversion, not generic Won. `Closed` does not distinguish spam/lost/duplicate without evidence. |
| `Source` | `Lead.IntakeSource` + legacy source code | Map Website/Admin/Import exactly; do not infer campaign/source details. |
| `RequestedAt` | `Lead.CreatedAt` and intake occurred time | Preserve UTC instant; do not replace with import time. Audit actual source timezone/UTC assumption during preflight. |
| `ConvertedAt` | Legacy outcome fact / `ExternalBusinessLink.createdAt` | Preserve only when recorded; do not manufacture a won timestamp. |
| `ConvertedToTenantId` | `ExternalBusinessLink` to existing Control Plane tenant | Validate opaque/encrypted reference with authorized adapter; map to existing tenant only; migration must never create a tenant. |
| `AssignedToAdminId` | `LeadOwner.LegacyActorRef`; current owner only after Identity mapping | Resolve to HQ actor/membership; unresolved remains explicit and reportable, never assign to a similarly named user. |
| `Notes` | Restricted CRM internal note/timeline import | Preserve content and timestamps available; label actor/time unknown where absent; do not put private notes in public Party fields. |
| `BusinessType` | `Lead.DiscoverySnapshot.businessType` | Preserve raw category; map to controlled taxonomy only with versioned mapping. Not access/pricing authority. |
| `TeamSize` | `Lead.DiscoverySnapshot.teamSize` | Preserve literal; map only by reviewed taxonomy; never infer organization employee count. |
| `PrimaryPriority` | `Lead.DiscoverySnapshot.priority` | Preserve literal; taxonomy conversion is non-destructive and versioned. |
| `ParentLeadId` | `LegacyLeadAssociation` | Preserve exact edge and source; do not infer legal parent, account hierarchy, or Party organization from it. |
| `LeadActivity.Id`, `LeadId`, `Type`, `Summary`, `Note`, `FromStatus`, `ToStatus`, `ActorAdminId`, `ActorName`, `OccurredAt` | `SalesActivity` legacy event + origin map | Preserve order/UTC and both actor ref/display snapshot; unknown actor remains unknown. Translate type via explicit enum map, keep original type. |
| `LeadCommunicationLog.Id`, `LeadId`, `Subject`, `BodyHtml`, `BodyText`, `SentByAdminId`, `SentByAdminName`, `RecipientEmail`, `RecipientName`, `SentAt`, `Status`, `ErrorMessage`, `TemplateKey`, `SenderRole` | CRM timeline `CommunicationLegacyRef` + retained immutable legacy payload or Communication archive pointer | Preserve exact delivery status and authored body only under approved retention/access policy. Do not claim current provider status or resend historic mail. Do not duplicate future delivery truth in CRM. |
| Common audit columns on auditable legacy entities | `LegacyOrigin` + CRM audit metadata | Preserve source created/updated actor/time/deletion state when present; distinguish import actor/time from original facts. Verify actual column population before mapping. |

No current production row counts, duplicate counts, null distributions, orphan counts, retention holds, tenant-identity mappings, conversion consistency counts, or provider migration results were accessible in this static review. They are a mandatory read-only preflight, not invented estimates.

### Public routing, retry, saga, cutover, and rollback

1. Anonymous public edge performs input limits, bot/spam checks, security rate limits, consent/provenance capture, and assigns a server-generated source/idempotency key. It accepts no caller-supplied TenantId.
2. A trusted server identity writes to the configured SCRIPE HQ internal tenant CRM only. Store an intake receipt/outbox record before email notification. Email failure cannot undo or hide an accepted Lead; Communication retries independently.
3. Party matching is tenant-scoped and permissioned. Existing tenant/company collision becomes a match/classification signal. Route legitimate upgrade/consulting/integration inquiries; never reject solely because company name matches.
4. For won SaaS, persist approval reference + typed `FulfillmentRequest` + unique idempotency/correlation key in the CRM transaction/outbox. Control Plane validates service identity, HQ source, target tenant scope, current offer/edition snapshot, approval and replay key; it returns the same outcome on retry. CRM consumes result events idempotently. Failure changes fulfillment state, not sales Won. Manual reconciliation has an explicit queue and operator.
5. For expansion, require an existing linked Control Plane tenant ID and route an idempotent Entitlements change request; prohibit create-tenant fallback. For bespoke/services, route `DeliveryEngagement`; never call tenant provisioner. Partner route waits for approved partner owner.
6. Cutover stages: (0) freeze legacy API/data contract and snapshot; (1) add CRM store, origin uniqueness and feature flag; (2) dry-run/backfill into HQ tenant with source-ID maps/checksums/quarantine; (3) shadow-read and reconcile while legacy remains sole writer; (4) switch new public intake to CRM with outbox and disable duplicate legacy writer; (5) switch HQ admin UI and actions; (6) enable only signed, idempotent outcome handoffs; (7) keep legacy tables/routes read-only through rollback window; (8) retire only after signed count/activity/communication/tenant-reference reconciliation.
7. Rollback trigger: missing intake, non-reconciling counts/checksums, cross-tenant result, duplicate fulfillment, failed provider parity, excessive retry/dead-letter, or ACL breach. Resume the previous single writer behind feature flag; replay from durable source/outbox; do not dual-write without reconciliation; do not erase CRM-created history. Restore from pre-cutover snapshot and source mapping, then replay accepted events idempotently. Historical provisioned tenants are linked, never compensated/deleted by CRM rollback.

Principal risks: company-name collision currently rejects legitimate current-customer requests; legacy dedup conflates repeat intent with same email/company; hardcoded intake cap is not a validated operating limit; email runs after save with unclear retry visibility; provisioning-before-status-save can strand a tenant relative to the lead; long-lived email bodies and personal data carry retention risk; actor mappings may be stale; `ParentLeadId` is not a reliable account hierarchy; provider-specific constraints and production data counts remain unknown.

## E. Sequential GitHub issue / PR slices and acceptance

Create issues in this dependency order after signoff; these are proposed titles and acceptance criteria, not created GitHub records.

| Order | Proposed issue / PR slice | Dependency | Acceptance evidence |
|---|---|---|---|
| 0 | **Freeze Party P1 read/write contract for CRM** — atomic Person/Organization create, immutable Party type/ID, tenant-scoped summary/search, authorized contact facts | Party P1 acceptance | Contract and negative ACL/atomicity tests on supported DBs; same tenant required; CRM has no direct EF dependency. |
| 1 | **CRM module foundation + tenant-scoped Lead** — domain/application/infrastructure, source/provenance, create/list/detail/qualify, permissions, audit, duplicate idempotency | 0 + six decisions | Cross-tenant list/detail/write denial; owner/team filtering; duplicate retry one receipt; distinct repeat intent accepted; no Party auto-creation. |
| 2 | **Party-backed account/contact and relationship roles** | 1 + Party search contract | Multiple Person roles per Org; same Person can have dated org relations; no shadow master fields; foreign Party IDs indistinguishable from absent. |
| 3 | **Opportunity lifecycle + default pipeline** | 1; decision 2/3 | Direct and lead-converted flows as signed; stable stage keys; transition denial/override audit, concurrency conflict, close requirements; won never implies provisioning. |
| 4 | **Activity, WorkManagement follow-up, Communication references** | 1–3 + WorkManagement/Communication contract owners | Follow-up creates one linked task on retry; delivery state comes from Communication; task/send failure does not erase lead/opportunity; immutable CRM history. |
| 5 | **HQ fulfillment intents: new SaaS, expansion, delivery, partner routing** | 3 + Control Plane and delivery contracts/security | Normal tenant cannot see/call routes; new SaaS one tenant under concurrent retry; expansion retains target tenant; delivery/partner create no tenant; failed handoff is recoverable and correlated. |
| 6 | **Legacy migration, public Contact Sales routing, cutover rehearsal** | 1–5 + data preflight and rollback signoff | 100% row disposition with count/checksum/source map; original history and encrypted tenant links reconciled; public collision no longer loses inquiries; one writer; rollback/replay rehearsal. |
| 7 | **Manager reporting, bilingual UX, release gates** | 1–6 | ACL-filtered report totals; masked/bounded export; AR/EN and RTL; accessibility; E2E journey coverage and explicit runtime evidence. |

### One-page feature waves and test acceptance

| Wave | Deliverable | Minimum acceptance / test case |
|---|---|---|
| P0-A (after Party P1) | Lead intake, ownership, qualification, Party references, audit, one WorkManagement follow-up, baseline ACL | Tenant A cannot read/write Tenant B Lead/Party; manager can see assigned team only; Party create failure leaves no partial identity; transport retry is idempotent; repeat interest remains a new intent. |
| P0-B | Opportunity, one pipeline, stage guards, person/org roles, basic reporting | Stage graph and terminal guards enforced server-side; direct path obeys signoff; row version conflict detected; Lost needs reason; Won needs typed outcome; dashboard applies identical ACL filters. |
| P0-C (HQ-only) | Public ingress, existing tenant upsell, new SaaS and delivery handoffs, legacy backfill | Existing customer accepted; no duplicate tenant on retry or CRM-save failure; expansion targets existing tenant; custom/service/partner won does not call provisioner; migration preserves status meaning and communication history. |
| P1 | Multiple pipelines, richer task/reminder and communications, partner operations, import/export, advanced account hierarchy | Stage retirement preserves history; exports are purpose-scoped and audited; external source idempotency; Communication delivery remains canonical; no cross-tenant lookup leakage. |
| P2 | Forecasting, scoring, automation, advanced analytics | Only after clean event data, model versioning, consent/purpose approval, explainability and false-positive review. |

### Evidence and validation notes

- Pack decision board: `5d8678ad…`; master PRD: `942f5468…`; ARD/ERD: `a7a30833…`; migration evidence: `3b75963e…`; safe cutover runbook: `cfd376ba…`; company identity reference: `aaa96c6d…`; CRM wave gates: `86febc15…`. All are in monorepo `8860e22…`.
- Current Backend commit checks show the `Backend CI` run `37791752147` failing at **Code Style & Formatting** and its **Build & Unit Tests** job skipped; CodeQL run `37791752245` also failed. The logs endpoint was unavailable in the connector, so the specific formatter/CodeQL finding is not asserted. Current Frontend CI run `37790881074` passed lint, type check, unit tests, and production build. These are repository CI summaries, not CRM runtime validation.
- No live database, production data, schema migration, provider-runtime, control-plane saga, or CRM end-to-end tests were run. Do not label any CRM capability `E3 validated` or `Verified Complete` from this package.
- Local Droprompt and requested skill files could not be loaded because the Windows command runtime repeatedly failed before process start (`helper_unknown_error: setup refresh had errors`). Work continued from the accessible GitHub source pack and repositories; the Droprompt brief is therefore unavailable.

## Executive answer: what coding can start when Party P1 passes?

Once Party P1 acceptance freezes its atomic create and tenant-scoped read/search contract **and the six owner choices are signed**, the first CRM code slice is the isolated three-project CRM module for tenant-scoped Lead intake, qualification, source/idempotency, owner/team ACL, Party references (no shadow identity), append-only activity, and one WorkManagement follow-up reference. In parallel with that slice, prepare Opportunity/pipeline contracts; do not begin HQ provisioning, public Contact Sales cutover, or Entitlements data migration until the typed outcomes, Control Plane idempotency/auth contract, data preflight, and rollback gates are accepted. Party P1 can proceed independently now; this package does not authorize CRM implementation before signoff.
