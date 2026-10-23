# Cross-module Contracts and Dependency Inventory — Party → CRM first

> **Snapshot:** 2026-10-08. **Status:** DRAFT / discussion-ready, not executable specification until approved. **Truth tags:** `AS_BUILT_CODE`, `TARGET_APPROVED`, `TARGET_PROPOSED`, `VALIDATION_REQUIRED`. No tests, SQL migrations, live data or production runtime were executed for this Phase 1 documentation update. **Security:** sensitive party data never belongs in examples, public logs or uncontrolled indexes.

## 1. Module ownership map

| Module/context | Owns | Must NOT own | Party usage |
|---|---|---|---|
| Identity | Credential, actor, membership, roles, sessions and platform/tenant scope | Customer/person identity, sales, employment | Optional explicit linkage from Party or HRMS |
| OrganizationCore | Internal legal entities, sites, teams, departments | External customer organizations | Own internal structure, external counterparties are Party |
| PartyKernel | People/org identity, contacts, addresses, external identifiers and durable relations | Lead status, sales pipeline, staff employment, finance | Canonical business reference |
| CRM | Leads, Opportunities, Pipelines, sales activities and commercial overlays | Base person/legal identity, invoice/cash, tenant creation | Resolve/list/reference Party IDs |
| HRMS | StaffMember, employment, certification, assignment and workforce availability | Login and general Party biography | `StaffMember.PartyId` target proposal |
| Venue | Resources, holds, reservations, booking rights and rules | Party master profile, money source truth | CustomerPartyId, Booker/Payer contextual IDs |
| CatalogPricing | Tenant offerings, prices, commercial snapshots | SCRIPE edition licensing, tenant provisioning | Agreement-specific customer PartyId |
| Finance | Tenant receivable/payment/receipt/refund truth | Platform SaaS subscriptions, customer master | Tenant-controlled customer/payer PartyId, historic snapshots |
| Entitlements (Control Plane) | Provider editions, subscriptions, entitlements, onboarding and provider commercial billing | General CRM lead/opportunity | External provisioning adapter for HQ authorized requests |
| Communication | Human message delivery, provider status, preference where owned | Sales state or Party canonical identity | Contact facts from permitted Party projections |
| Compliance | DSR/retention/consent rules and audit needs | Booking/CRM lifecycle decisions | Data subject references, legal hold |
| CustomFields | Extension schema and values, permissions | Core legal identity semantics | Owned Party entity type refs and safe read restriction |
| WorkManagement | Generic tasks/checklists | CRM opportunity state, complex project-delivery truth | Links to CRM/Party via opaque ref |
| Analytics | Metrics/projections | Transactional business truth | Tenant-level aggregate only where lawful |

## 2. Endpoint/contract state distinction

| Contract | Status | Owner | Consequence |
|---|---|---|---|
| `IPartyReader.GetByIdAsync(tenantId, partyId)` | `AS_BUILT_CODE` | PartyKernel | Safe minimal tenant-scoped display reference |
| `CreatePartyCommand` then `CreatePartyPerson` | `AS_BUILT_CODE` | PartyKernel | Two writes; not atomic typed create |
| Venue customer `POST /v1/Parties` | `AS_BUILT_CODE` | Venue UI→Party | Creates partial Person/Organization |
| `ResolvePartyCandidates` | `TARGET_PROPOSED` | PartyKernel | Search/email/phone/name resolution and candidate warning |
| `CreatePersonAtomically` / `CreateOrganizationAtomically` | Principle `TARGET_APPROVED`, route/DTO `TARGET_PROPOSED` | PartyKernel | No incomplete roots |
| `CheckPartyContactFacts` | `TARGET_PROPOSED` | PartyKernel | Consumer enforces contextual policy without cloning fields |
| `CrmAccountPartyRef` | `TARGET_PROPOSED` | CRM | Account360/read model references Party not duplicate name |
| `StaffMember.PartyId` | `TARGET_PROPOSED` | HRMS | Prevent staff/person duplicate without forcing login |
| `ProviderProvisioningRequest` | `TARGET_PROPOSED` | HQ CRM→Platform Control Plane | Explicit privileged idempotent SaaS event |
| `PartyMerged` event | `TARGET_PROPOSED` and advanced | PartyKernel | Financial historic refs safe; no automatic merge claimed |

## 3. Party facts vs business readiness pattern

`Party can answer whether contact exists/is verified according to authorized query.` CRM, Venue, HRMS and Finance must **not** ask Party to decide whether a booking, an employment contract or an invoice is legal. Example: Venue contract requires reachable responsible phone before booking; CRM may accept a name-only person in a draft; Finance can require verified tax address for specific invoice. Frontend validation is usability; server-side consumer transition is authoritative.

## 4. Data ownership edge case: OrganizationCore vs PartyOrg

**A tenant company is not the same object as the external corporate counterparty it sells to.** OrganizationCore is the internal org tree of the tenant and its workspaces; PartyOrganization is how the tenant knows suppliers, customers and partner legal organizations. SCRIPE HQ PartyOrg may represent a current SaaS customer company; Control Plane Tenant represents the SaaS deployment boundary. An explicit association `ProviderCustomerAccountPartyId ↔ SaaSTenantId` exists as a commercial relationship, **not** same row, same database FK or unique-by-company-name rule.

## 5. Acceptance conditions

- Tenant A cannot use guessed Party ID from Tenant B in CRM opportunity, Venue draft, HRMS StaffMember or Finance invoice.
- SCRIPE HQ can operate normal CRM/HRMS/Party modules without requiring platform admin context.
- SCRIPE HQ ordinary CRM sales users cannot run Control Plane provisioning endpoints without distinct permission and service action.
- Identity Admin/User may have no Party Person until explicitly linked, and a Party Person may exist without login.
- One person can become customer, staff, guardian, partner and opportunity contact without separate canonical Parties in the **same** tenant, subject to dedup policy.
- Existing finance history remains attributable after a Party changes display name or goes inactive.
- Cross-module failures return distinguishable retryable operational state vs user validation without leaking foreign tenant existence.
