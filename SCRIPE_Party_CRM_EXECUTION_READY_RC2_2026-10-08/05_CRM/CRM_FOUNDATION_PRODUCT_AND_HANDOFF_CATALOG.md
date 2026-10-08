# CRM — Shared Engine, Tenant Sales, SCRIPE HQ Sales, and Explicit Fulfillment

**Architecture state:** `TARGET_APPROVED` for one reusable CRM, SCRIPE HQ internal tenant, independent control plane. **Implementation state:** no `CRM` backend/frontend module directory found in the inspected `main` snapshots. Legacy platform leads remain in Entitlements. Full product features are **PROPOSED / not approved** until PRD workshops and acceptance.

## One shared CRM — two deployment/business usages, not two cloned CRM products

- **SCRIPE HQ internal tenant:** CRM for SCRIPE as a technology company. Leads, contacts, accounts, opportunities for SaaS, horizontal capability subscriptions, enterprise bundles, custom ERP, standalone web/mobile, integrations, consulting, implementation, partnerships, existing tenant upgrades/renewals.
- **Customer tenants:** CRM for each tenant's own customers and offerings. Their sales lifecycle never receives privileged SCRIPE platform provisioning API access.
- **Platform Control Plane:** manages tenant creation and SaaS subscriptions/entitlements. It does **not** own ordinary CRM lead/opportunity truth. SCRIPE HQ CRM requests permitted actions via secured idempotent integration.

## End-to-end sales stories to model in the PRD

| Journey | Entry | Party resolution | Opportunity | Won fulfillment | Tenant provisioning? |
|---|---|---|---|---|---|
| CRM-SALES-001 Enterprise Contact Sales | SCRIPE public website | SCRIPE HQ tenant contact/org | SaaS commercial deal | Provisioning request to Control Plane after approved order/contract | **Only if new tenant** |
| CRM-SALES-002 Add Venue/Academy module | Existing SCRIPE account/customer | Resolve known Party/linked tenant | SaaS expansion | Entitlements subscription/pack adjustment | No new tenant |
| CRM-SALES-003 Custom ERP solution | Website/direct sales | SCRIPE HQ Party-backed business company | Custom system opportunity | Project contract and delivery/engagement | Not by default |
| CRM-SALES-004 Website/mobile development | Referral or inquiry | SCRIPE HQ Party | Services project opportunity | Scope, milestones, agreement | Not by default |
| CRM-SALES-005 Integration or implementation | Customer or partner | Party-backed account | Services opportunity | Integration/implementation engagement | No unless explicitly sold |
| CRM-SALES-006 Reseller/technology partner | Partnership form | Party-backed partner org/contact | Partnership opportunity or relationship workflow | Agreement/partner activation | Not by default |
| CRM-SALES-007 Standard tenant CRM | Tenant website/import/direct | Tenant-scoped parties | Tenant opportunity | Tenant-defined sales fulfillment | Never SCRIPE Control Plane |
| CRM-SALES-008 Existing SaaS renewal | Subscription-related sales event | Existing customer Party and tenant link | Renewal/upsell | Authorized subscription change | No new tenant |
| CRM-SALES-009 Lost/Duplicate/Spam | Any | Existing Party may or may not exist | Disqualified / lost | Audit/reason, no customer provisioning | No |
| CRM-SALES-010 Multiple decision makers | Enterprise inquiry | One organization Party, multiple person Parties and relationships | Account buying committee / many opps | Explicit signatories and billing contacts | Conditional |

## Proposed domain feature tree (each `TARGET_PROPOSED`)

### 1. Intake and lead management
- Lead/inquiry create, website ingestion, API/manual/import, duplicate ingress idempotency, spam protection, origin/channel/UTM capture, exact contact fields as submitted, traceable consent/provenance.
- Qualification policy, fit/need, source attribution, stage/status history, owner and team assignment, SLA/next action, retries and rejection/closed reasons.
- Lead may initially contain **submitted strings**; matching to a Party is tenant scoped and audited. Contact info must not drift into competing permanent canonical identities.

### 2. Party-backed Account and Contact
- Accounts/contacts as CRM commercial views over canonical Party Person/Organization records, not shadow identity tables.
- Contact-to-organization associations with relationship role and validity; organization may have multiple divisions/contacts; one person may represent multiple orgs.
- Distinguish sold-to, bill-to, signatory, booker, payer, end user and other contextual parties.
- Account intelligence is a CRM concern; shared legal/contact identity is a Party concern.

### 3. Opportunity / pipeline
- Multiple opportunities per account. Configurable pipelines/stages with stable IDs, validation and historic snapshots. Sales process must support SaaS and service offerings.
- Activity capture, meetings/calls/email references, notes, tasks, appointments, attachments, forecasting and stage hygiene; source of truth explicitly assigned per feature.
- Currency, probable value and weighted forecasting must be consistent with money type and quote ownership; do not turn CRM estimates into paid cash or accounting truth.
- Product/offer linking as a typed, versioned interface to Catalog/Entitlements; avoid hardcoding SaaS-only fields in generic CRM aggregate.

### 4. Win / loss / fulfillment
- `Opportunity Won` records a commercial state; **not** a universal `Tenant Created` state.
- SaaS new: approved handoff to Control Plane, idempotent provisioning and correlation; provisioning may fail/pending while CRM opportunity stays historically won.
- SaaS expansion: existing tenant resolved and subscription updated, no duplicate tenant.
- Custom services: approved engagement/order/delivery handoff. WorkManagement task CRUD is not automatically a project fulfillment engine.
- Partner agreement: governed activation outside tenant billing; exact system ownership to be decided.

### 5. Permissions and business privacy
- Tenant RLS/filters and application scope; SCRIPE HQ access cannot be inferred merely by Platform SuperAdmin status.
- Distinguish normal CRM salesperson, supervisor, sales operations, billing viewer, business director, SCRIPE provisioning requester, Control Plane service actor.
- No unguarded cross-tenant search, query filters, public admin route, power-admin shortcut or PII bulk export.

### 6. Administrative configuration / UX
- Pipeline templates, stages, lifecycle rules, required fields and permissions; business users configure their pipeline without breaking historic opportunities.
- Business-first UI: My Work, Leads, Accounts, Contacts, Opportunities, Pipeline, Activities, Reporting and Configuration. Not generic one-page-per-table CRUD.
- Language parity Arabic/English/RTL, timezone and country phone input, partial and empty states, smart search and clear permission errors.

## Adjacent module ownership: do not duplicate

| Concern | Source of truth | CRM relationship |
|---|---|---|
| Person / Organization / contact / identifiers | PartyKernel | PartyId, resolution, bounded read models |
| SaaS subscription/pack/quota/tenant activation | Entitlements + Platform Control Plane | Authorized intent and status events |
| Tenant sellable offers and price lists | CatalogPricing | Quote/reference contracts by value/ID |
| Receivables, received payment, refunds | Finance | Read models + correlation IDs, not CRUD ownership |
| Authentication, staff membership, authorization | Identity | Actors and authorized access |
| Human email/SMS delivery | Communication | Communication intent and status events |
| General work items | WorkManagement | Can reference CRM lead/opportunity; not sales lifecycle truth |
| Business compliance and DSR | Compliance | Consent, purpose, retention, export and erasure policies |
| Extensions | CustomFields | Add controlled fields; never replace canonical core identity fields |

## Recommended PRD / ARD / ERD order before implementation

1. Approve customer segments, B2B/B2C/partner sales motions and core opportunity outcomes.
2. Approve Lead vs Inquiry vs Account vs Contact/Party semantics and internal vs external tenant lifecycle.
3. Approve stage, pipeline, permission/team and assignment policy; define which parts are tenant-configurable.
4. Approve source/attribution and contact communication constraints (country/privacy jurisdiction).
5. Define exact Party–CRM query/write contracts and tenancy/security invariants; no FK across modules.
6. Extract legacy Entitlements as-built behavior and matching historical data semantics.
7. Specify schema, indexes/unique constraints, optimistic concurrency for contested sales moves, events and outbox.
8. Define migration, flags, public intake cutover, observed runtime tests, and rollback.

## Implementation milestone posture

- **M0**: dossier + approved ADR/PRD/ARD/ERD and Party contracts; not feature-complete.
- **M1**: lead, account/contact resolution, activity timeline, tenant scoping, permissions and frontend core journey.
- **M2**: opportunity/pipeline, multiple sales motions, conversion governance and SCRIPE HQ legacy migration.
- **M3**: privileged provisioning integration + expansion flow + custom engagement handoff + audited E2E.
- **M4**: reporting, advanced scoring/automation, integrations/import and higher-volume hardening as validated.

**Evidence warning:** `PlatformLead` existing LeadStatus enum has `Converted` meaning tenant conversion. Migration must preserve legacy meaning explicitly; new generic CRM status should not reuse it blindly.
