# CRM ARD / Proposed Logical ERD / Cross-Context Integration — Draft v1

> **Snapshot:** 2026-10-08. **Status:** DRAFT / discussion-ready, not executable specification until approved. **Truth tags:** `AS_BUILT_CODE`, `TARGET_APPROVED`, `TARGET_PROPOSED`, `VALIDATION_REQUIRED`. No tests, SQL migrations, live data or production runtime were executed for this Phase 1 documentation update. **Security:** sensitive party data never belongs in examples, public logs or uncontrolled indexes.

## 1. Architectural intent

Use one `CRM` bounded module with a tenant-owned storage model for SCRIPE HQ and all customers. **Control Plane has NO ordinary CRM SalesDbContext** and no permission to view tenant CRM merely because it owns Tenant creation. SaaS sales fulfillment is a narrowly privileged integration from internal tenant business CRM to provider Control Plane. `PartyKernel` owns real-world identities; CRM owns commercial lifecycle; HRMS owns employment; Entitlements owns platform subscriptions; Finance owns customer monetary truth; communication transport stays in Communication.

## 2. Proposed aggregate roots

| Aggregate | Primary scope, keys | Invariants | Source of truth |
|---|---|---|---|
| `Lead` | TenantId, LeadId, source/inquiryRef, owner, status | Qualification transition and source provenance, no implicit tenant provisioning | CRM |
| `Opportunity` | TenantId, OpportunityId, pipeline/version/stage, party/account refs, expected amount+currency | Won/Lost requires reason/permissions; fulfillment separate | CRM |
| `Pipeline` | TenantId, PipelineId, stable version | Stage keys unique; past deals retain historical stage meaning | CRM |
| `SalesActivity` | TenantId, ActivityId, target reference, actor/time | Append-only history for activity events, edits auditable | CRM activity trail |
| `CrmAccountOverlay` | TenantId, AccountId? or PartyId | No duplicate canonical names, addresses, IDs or contact points | CRM commercial preference only |
| `CrmContactRole` | TenantId, OpportunityId/PartyId/RoleId | Buying group dated; staff login not implied | CRM context over Party |
| `FulfillmentRequest` | TenantId, FulfillmentRequestId, OpportunityId, kind, externalCorrelation | At most one logical request per stable key; retry safe and observable | CRM handoff intent, external owner handles outcome |
| `ExternalBusinessLink` | TenantId, PartyId? / OpportunityId?, targetSystem/key | link to SCRIPE tenant or custom-delivery project only when actually provisioned | CRM reference; external system is source of truth |
| `SalesImportSource` | TenantId, sourceSystem, legacySourceId | Preserve historical source key; idempotent backfill | CRM + provenance |

## 3. Logical ERD — internal CRM relationships only

```mermaid
erDiagram
    LEAD ||--o{ SALES_ACTIVITY : records
    PIPELINE ||--o{ PIPELINE_STAGE : defines
    PIPELINE_STAGE ||--o{ OPPORTUNITY : stage_for
    OPPORTUNITY ||--o{ SALES_ACTIVITY : records
    OPPORTUNITY ||--o{ OPPORTUNITY_PARTY_ROLE : participants
    OPPORTUNITY ||--o{ FULFILLMENT_REQUEST : requests
    LEAD ||--o| OPPORTUNITY : qualifies_into
    CRM_ACCOUNT_OVERLAY ||--o{ OPPORTUNITY : customer_commercial_context
    LEAD { uuid LeadId PK
      uuid TenantId
      string Status
      uuid PartyId_nullable
      string SourceKey
    }
    CRM_ACCOUNT_OVERLAY { uuid AccountId PK
      uuid TenantId
      uuid PartyId_external
      string AccountTier
    }
    OPPORTUNITY { uuid OpportunityId PK
      uuid TenantId
      uuid PipelineStageId
      decimal EstimateAmount
      string CurrencyCode
      string State
    }
    OPPORTUNITY_PARTY_ROLE { uuid RoleId PK
      uuid OpportunityId
      uuid PartyId_external
      string RoleCode
    }
    FULFILLMENT_REQUEST { uuid RequestId PK
      uuid OpportunityId
      string RequestKind
      string IdempotencyKey
      string State
      string ExternalReference
    }
```

**External PartyId, TenantId of fulfilled SaaS customer and Entitlement IDs are scalar references, NOT database FKs to other module schemas**. The Party/CRM aggregate shape is provisional. If account overlay unnecessary for an early slice, use typed projections referencing Party rather than premature duplicated entities.

## 4. Proposed cross-module contracts

| Contract | Producer/owner | Consumer | Trigger / read | Failure outcome |
|---|---|---|---|---|
| `ResolvePartyCandidates(tenant, query, purpose)` | PartyKernel | CRM lead conversion / account linking | User resolution | No matches vs restricted projection; never cross-tenant |
| `ResolvePartySummary(tenant, partyId)` | PartyKernel (`IPartyReader` existing) | CRM | Normal read | Safe NotFound for foreign and absent Party |
| `GetContactFacts(tenant, partyId, scope)` | PartyKernel | CRM readiness evaluator | Qualification/follow-up | Missing facts response; do not invent contacts |
| `CreateCanonicalParty(tenant, type, identity, contacts, key)` | PartyKernel | CRM account/contact creation | Explicit user action | Atomic, idempotent, no orphan |
| `SalesCommunicationRequested` | CRM | Communication | Authorized send intent | Retry/outbox; failure recorded without lead loss |
| `BusinessOpportunityWon` | CRM | Analytics/fulfillment dispatch | Confirmed sales outcome | No automatic SaaS subscription |
| `RequestTenantProvisioning` | HQ CRM privileged adapter | Platform control plane | Signed/approved SaaS order | Durable pending/error/reconciled; no silent retry-create |
| `RequestTenantExpansion` | HQ CRM privileged adapter | Entitlements control plane | Existing tenant account approval | Target tenant remains same |
| `RequestCustomEngagement` | HQ CRM adapter | Dedicated delivery/engagement owner TBD | Won professional-services order | Pending until accepted; no fallback to tenant creation |
| `FulfillmentStatusChanged` | External owner | CRM | Correlated status event | Idempotent read model update |
| `BillingStatusChanged` | Finance/Entitlements | CRM reporting projection | Real bill/payment changed | Read-model consistency, source remains authoritative |

## 5. Authority and tenant context enforcement

The currently approved internal tenant design means **SCRIPE HQ ordinary sales reps operate as tenant users**, not as system-wide superadmins. The same CRM routes and data contracts work for any customer tenant, but SCRIPE-only adapters are bound to a privileged **server-side** approval, platform capability policy and authenticated service actor. Tenant ID in URL/query/body is never proof of authority. Internal HQ TenantId must not function as an API key; require explicit rights and origin context. Privileges: `crm.leads.*`, `crm.opportunities.*`, `crm.accounts.*`, `crm.exports.*`, `provider.sales.fulfillment.request`, `platform.tenants.provision` controlled separately.

### Principals and boundaries

```mermaid
flowchart LR
 Public[Unauthenticated Contact Sales] --> Edge[Rate-limit / intake validation / anti-abuse]
 Edge --> Router[Trusted HQ CRM Intake]
 Router --> HQ[CRM data scoped to SCRIPE HQ tenant]
 HQ --> Party[PartyKernel scoped to HQ]
 HQ --> Adapter[Authorized SaaS fulfillment adapter]
 Adapter --> Ctrl[Platform Control Plane provisioning/subscriptions]
 Tenant[Other tenant CRM] --> TenantParty[Its own PartyKernel records]
 Tenant -. DENIED .-> Adapter
 HQ -. NO DEFAULT BUSINESS DIRECT DB WRITE .-> Ctrl
```

The public edge must **not** receive arbitrary rights to write any tenant. A narrowly privileged server identity/queue can route approved public submissions only into the designated SCRIPE HQ CRM domain. Separate the public intake authorization from staff UI identity.

## 6. Reliable provisioning saga / outbox design

**AS_BUILT_CODE:** legacy ConvertLead handler provisions using `ITenantProvisioner.ProvisionAsync` before persisting lead conversion, explicitly logs a partial failure. **TARGET_PROPOSED:** persist `FulfillmentRequest` (kind, origin, immutable correlation/idempotency token and authorization decision) in CRM transaction, publish command intent through outbox, Control Plane processes safely at-most-once *effectively* via unique idempotency key + durable reconciliation; result event updates request status. Network retry cannot create a second tenant. CRM deal remains Won if fulfilment fails; operator sees `Provisioning failed` independently and can recover. Save checked entitlement/contract snapshot as part of request, not merely mutable lead.EditionKey.

## 7. Event contracts — candidate payloads and boundaries

```text
CrmLeadAccepted.v1  { EventId, TenantId, LeadId, IntakeSourceKey, OccurredAt, CorrelationId }
CrmOpportunityWon.v1  { EventId, TenantId, OpportunityId, OutcomeKind, OccurredAt, CorrelationId }
CrmFulfillmentRequested.v1 { EventId, TenantId, RequestId, OutcomeKind, CorrelationId, IdempotencyKey }
PlatformTenantProvisioned.v1 { EventId, OriginRequestId, CreatedTenantId, SubscriptionReference, OccurredAt }
```

Published event payload should not contain raw national IDs, phone, email bodies or secret provider credentials unless explicitly required and encrypted per policy. Version schemas and implement outbox/retry/dead-letter and observable recovery. Strongly correlated request/outcome schemas, not distributed DB transaction across CRM and Entitlements.

## 8. Read models and query authorization

CRM can assemble an Account360 response from Party summary, CRM history and Finance/Entitlements reporting facts through authorized read adapters. Do not join multiple EF DbContexts directly in cross-module SQL, create cross-module EF navs, or replicate protected identifiers into unrestricted CRM search indexes. For sensitive facts, send narrow authorized read query. Materialized projections store only whitelisted, purpose-appropriate fields with freshness and invalidation contract.

## 9. Provider parity, concurrency and error cases

- Composite business identity creation is atomic in Party's own UoW; CRM lead save and Party match do not pretend to be one cross-DB transaction.
- Lead conversion match conflict must not create a phantom Party.
- Stage moves use optimistic version to guard contested changes; idempotent public intake replays return original receipt/result.
- Recipient access to opportunity/team owner checked server-side on reads, writes, filters, exports and batched lookup.
- Test SQL Server, PostgreSQL and Oracle actual schema/migrations, unique source keys and statuses; zero vendor-specific semantics without equivalent provider behavior.
- Instrument queue lag, failed fulfillment requests, duplicate public intake rate, failed/abandoned migration records.

## 10. First end-to-end vertical slices

`CRM-SLICE-01`: tenant scoped lead + Party selection + audit + minimum frontend; `CRM-SLICE-02`: opportunity/pipeline and one complete business sale; `CRM-SLICE-03`: SCRIPE HQ public intake through a narrow route; `CRM-SLICE-04`: SaaS new vs existing tenant expansion with durable provisioning; `CRM-SLICE-05`: custom-services win and engagement handoff without tenant creation; `CRM-SLICE-06`: migration/rollback/E2E. These can be reordered only with dependency evidence.
