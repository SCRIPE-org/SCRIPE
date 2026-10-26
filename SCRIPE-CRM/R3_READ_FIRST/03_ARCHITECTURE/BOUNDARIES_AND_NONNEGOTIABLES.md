# Architecture & Security Boundary Contract

**Architecture baseline:** historic SCRIPE modular monolith DDD; local repository/AGENTS.md has precedence for implementation details. Never impose a greenfield stack, new ORM, direct component data fetches, ad hoc HTTP usage, or replacement shared abstractions.

| Area | Sole source of truth | CRM may | CRM must never |
|---|---|---|---|
| Identity/Tenant | Identity / platform access | inspect authorized memberships/permissions via existing contract | become identity master or accept caller TenantId as authority |
| PartyKernel | Person/Organization, typed details, contact points, relation history | search/read/link via permissioned contracts; request atomic typed create if approved | write to Party DbContext/tables directly; auto merge by name/phone |
| CRM | commercial Lead, Opportunity, pipeline, activity & handoff intent | own aggregates and sales audit | own a second identity, task or delivery truth |
| Control Plane/Entitlements | platform tenants, plans, quotas, subscription state | issue independently approved typed fulfillment requests | provision on `Won`, reuse platform-only admin credentials |
| WorkManagement | tasks | create/refer follow-up through public module interface | shadow task aggregate / fake completion |
| Communication | transport/send/delivery state | send via permissioned adapter, display canonical status | create SMTP transport or claim message delivered on enqueue |
| Finance/Catalog | money/finance and catalog semantics | reference authorized price or show indicative deal value | treat pipeline as cash/revenue or silently invoice |

**Enterprise invariants:**
- Always derive TenantId/actor from authenticated context; default deny + record/team ACL in query/list/search/detail/update/export/report (before aggregation).
- Cross-module operations use stable ID + public contracts/events, explicit outbox/correlation/idempotency, no direct cross-module EF navigation or DbContext writes; avoid distributed database transactions not supported by existing code.
- Concurrency token/version and transaction/outbox atomicity for stage/close/migration; 409 refresh/retry policy; deterministic idempotency scope; immutable audit and consent/provenance.
- Server is stage/permission/validation authority; frontend drag states and design affordances are only clients, not policy engines.
- Structured validation/error taxonomy from actual shared framework; avoid inventing endpoints, DTO shapes, permissions, event topics or database schema until C1 frozen against local code.
- Sensitive contact fields purpose-scoped/masked, logged audit context appropriate, never expose PII in page logs, event telemetry or exception strings.
- No blind code deletions. Platform Sales extract via read-only inventory, field-level mapping, dry-run reconciliation, shadow read, single writer, rollback rehearsal, owner cutover approval, then verified consumer removal.
- Multiple DB providers? Test parity according to current supported runtime/migrations; do not extrapolate PostgreSQL success to SQL Server or vice versa.
