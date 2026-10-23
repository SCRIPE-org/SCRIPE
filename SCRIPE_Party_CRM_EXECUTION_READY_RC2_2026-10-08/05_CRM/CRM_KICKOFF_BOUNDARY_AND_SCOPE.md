# One SCRIPE CRM — Business Foundation and SaaS Adapter

**Status:** Architecture direction partly `TARGET_APPROVED`; detailed product spec and implementation `OPEN`.

## The approved reusable model

One CRM business engine is available to SCRIPE HQ's internal tenant and to ordinary customer tenants when entitled. The company using its own CRM does not mean the privileged provider Control Plane lives in that tenant. The Control Plane manages tenant provisioning, licensing and subscriptions; CRM owns sales work. This does **not** require three CRM deployments or three codebases.

## Core business cases the CRM must be designed to handle

| Business case | Lead and account ownership | Expected outcome, not automatic fulfillment |
|---|---|---|
| SCRIPE public Enterprise / Contact Sales inquiry | SCRIPE HQ tenant CRM | New/linked lead, qualification, opportunity and possible authorized provisioning request |
| SCRIPE Venue/Academy product sale | SCRIPE HQ tenant CRM | SaaS subscription/provisioning or existing tenant expansion through Control Plane |
| SCRIPE sells only a horizontal module | SCRIPE HQ tenant CRM | Packaging/subscription/implementation outcome according to offer; not automatically 'new SaaS tenant' |
| SCRIPE custom ERP, web/mobile platform, integration or consulting | SCRIPE HQ tenant CRM | Contract/project/service delivery; may use SCRIPE platform components but is not implicitly onboarded as a tenant |
| SCRIPE partner/reseller opportunity | SCRIPE HQ tenant CRM | Partner agreement/review/fulfillment, not default tenant creation |
| Existing SaaS customer upgrade/renewal | SCRIPE HQ tenant CRM | Existing tenant subscription update with authorization; duplicate tenant prohibited |
| Ordinary tenant sells to its own business customers | The customer's tenant CRM | Own pipeline, activities, quotations and operational handoffs; **no** SCRIPE platform provisioning rights |

## Owned by CRM / consumed from other modules

| Concern | Authority |
|---|---|
| Lead, inquiry, qualification, opportunity, pipeline, stage, sales activities, sales ownership/assignment, forecast | CRM |
| Canonical Person/Organization and contact identity | PartyKernel |
| Tenant membership, actors, roles and security boundary | Identity/Platform Security |
| SaaS plans, editions, subscriptions, feature packs, quotas, provisioning | Entitlements / Control Plane |
| Tenant offerings, rates and commercial catalog | CatalogPricing (where applicable) |
| Operational invoices and receipts for tenant businesses | Finance |
| Email/SMS delivery semantics | Communication |
| Generic tasks / follow-up execution | WorkManagement (as needed, not pipeline truth) |
| Audited approvals/restrictions | Identity, Compliance, Workflow when actually deployed |

## Design before coding

- Define core model `Lead/Inquiry` vs `Party`, `Account`/`Contact` as Party-backed semantics, `Opportunity`, multiple opportunities per buyer, pipeline/stage templates, activity timeline, source and attribution.
- Separate lead identity from business relationship and distinguish sales interest from purchasable product. A qualified sales conversation does not require a tenant and a Won opportunity does not automatically create one.
- Build explicit capability and permission model: ordinary CRM staff vs privileged SCRIPE HQ provisioning requester; deny direct API access for normal tenants; protect Platform Control Plane from impersonation.
- Design read models for sales 360 and customer linkage; cross-module consumers use contracts, not EF navigations or cross-context DB joins.
- Plan branch, team, assignment and quota scoping if demand proven; do not fake a complete forecasting or automation system with CRUD tables.
- Define configurable pipelines and custom field rules with versioning; preserve stable immutable events, company identity, and real sales audit timeline.

## Legacy modernization required

`Entitlements.PlatformLead`, sales activities, communication logs and old `Contact Sales → Tenant` conversion are **existing migration inputs**, not the design contract of all CRM. Freeze current semantics in an AS-BUILT specification before migration. Preserve historic assignments, lead statuses, conversion references and public intake operation. Any dual-write/cutover requires explicit idempotency, reconciliation, rollback, and launch gates.

## First useful CRM slice (proposed; not yet approved scope)

1. Tenant-scoped ingestion and safe Party matching; SCRIPE HQ public Contact Sales route as a controlled integration.
2. Lead/list/profile/notes/activity/assignment with permission and audit.
3. Opportunity/pipeline/stages/close outcomes across SaaS and non-SaaS offerings.
4. Party-backed Account/Contact relationship model without shadow identities.
5. Dedicated privileged `RequestTenantProvisioning` workflow and existing-tenant upgrade link; completion via Control Plane, audited and correlated.
6. Import/migration from Entitlements with stable historical interpretation and tested rollback.

**Don't claim fully complete CRM** until web UX, core workflows, security, migrations, real integrations and tests pass release acceptance. Do not silently promote the PlatformLead CRUD UI as a whole CRM.
