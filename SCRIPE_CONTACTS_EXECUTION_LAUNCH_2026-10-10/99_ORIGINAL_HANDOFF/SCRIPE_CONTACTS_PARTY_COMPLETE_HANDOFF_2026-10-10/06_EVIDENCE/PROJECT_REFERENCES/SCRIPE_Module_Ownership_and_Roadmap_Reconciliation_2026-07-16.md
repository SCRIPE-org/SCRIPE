# SCRIPE Module Ownership, Extraction, and Roadmap Reconciliation — 2026-07-16

> **Status:** Canonical reconciliation decision for resolving conflicts between the historical Enterprise Business Foundation plan and the current Sports Operations OS execution roadmap.  
> **Authority:** This document does not replace the Ultimate Master Blueprint. It records the corrections that must be reflected in the Ultimate Master Blueprint, Release 1 Blueprint, current Phase 2 execution plan, implementation operating plan, knowledge base, and historical-plan supersession markers.  
> **Core correction:** The vertical-first Sports Operations roadmap does **not** cancel SCRIPE's horizontal modules. It changes sequencing. Party and CRM are separate responsibilities; Entitlements and Finance are separate commercial boundaries; platform sales data must not remain trapped in Entitlements forever.

---

## 1. Canonical module ownership

| Module | Canonical owner of | Must not own |
| --- | --- | --- |
| **Identity** | Authentication, identity subjects, tenant memberships, roles, permissions, sessions, devices, security events, active tenant context, explicit business-profile links | Customer/guardian/athlete/staff business profiles, sales leads, org hierarchy, message delivery, tenant-customer billing |
| **Organization** | Legal entities, business units, branches, sites, departments, teams | Login identity, external customer/partner records |
| **Party & Relationship Kernel** | Canonical business people/organizations, contact points, addresses, roles, guardian/representative/booker/payer/customer/partner/vendor relationships, controlled duplicate/merge | Authentication, staff employment, athlete sport records, leads/opportunities/pipelines, invoices/payments |
| **CRM** | Commercial relationship lifecycle and sales work | Canonical person/org identity, authentication, invoices/payments |
| **CRM.PlatformSales** | SCRIPE's own prospects and sales lifecycle when SCRIPE sells the platform to prospective tenants | Tenant-owned customer CRM data |
| **CRM.TenantCRM** | A tenant's leads, opportunities, pipelines, sales activities, sources, segmentation/sales views over Party records | SCRIPE platform-sales data; duplicate canonical people/orgs |
| **HRMS** | StaffMember business profile, employment, assignments, competencies, qualifications, certifications, availability | Login credentials, external customers, athlete sport records |
| **Entitlements** | SCRIPE product editions/packs, capability gates, quotas, tenant platform subscriptions, trials/grace/suspension, SCRIPE platform subscription billing references | Tenant leads, tenant customer plans/prices, venue/academy customer invoices, tenant business revenue |
| **Catalog & Pricing** | What a tenant sells, offerings, price books, pricing rules, discounts, taxes, customer/commercial plans, immutable price quotes/snapshots | SCRIPE platform editions/subscriptions, money settlement |
| **Finance** | Tenant-business invoices, receivables, deposits, payments, receipts, credits, refunds, payables/expenses, tenant payment reconciliation | SCRIPE platform subscription entitlement truth |
| **Communication** | Human-facing email/SMS/push/WhatsApp delivery, templates, preferences, delivery logs | Authentication, API keys/webhooks |
| **Integrations** | API keys, webhooks, OAuth/provider credentials, external machine connections, sync jobs | Human messaging semantics |
| **Media** | Raw bytes and storage | Business document lifecycle |
| **Documents** | Business document semantics, versions, requirements, verification, expiry, signatures/approval references | Raw byte storage |
| **Workflow** | Reusable approval/override execution | Owning another module's domain state |
| **WorkManagement** | Generic operational tasks/work items and collaboration references | CRM pipeline truth, booking truth, finance truth |
| **Analytics** | Metric events, projections, dashboards, governed reporting | Source-of-truth business aggregates |

---

## 2. Party and CRM are separate modules

The previous combined label **`Party / CRM`** is superseded as an ownership model.

### Party & Relationship Kernel
Owns the stable identity of business people and organizations and their relationships.

Examples:
- Ahmed Hassan as a person.
- Al Ahly Sports Club as an organization.
- Ahmed is Guardian of Ali.
- Company X is Customer, Partner, Vendor, Booker, or Payer.

### CRM
Owns the commercial journey around those parties.

#### CRM.PlatformSales
SCRIPE selling SCRIPE to prospective tenants:
- PlatformLead
- PlatformProspectCompany or Party reference
- PlatformSalesActivity
- PlatformLeadCommunication reference/log ownership as designed
- PlatformLeadConversion

#### CRM.TenantCRM
A tenant selling to its own customers:
- TenantLead
- Opportunity
- Pipeline / OpportunityStage
- CrmActivity
- CrmSource
- LeadConversionRecord
- Account/Contact **views or roles over Party**, not duplicate canonical people/organizations

### Non-negotiable separation

```text
Identity User      = login/security actor
Party Person       = real-world business person
StaffMember        = employment/business staff profile
AthleteProfile     = sport participation profile
CRM Lead           = commercial prospect state
Customer/Booker/Payer = Party roles/relationships
```

One record must not silently substitute for another.

---

## 3. What must leave Identity

### Already extracted / should remain outside Identity

| Concern | Correct owner | Decision |
| --- | --- | --- |
| SMTP/email senders, SMS senders, delivery templates and human delivery logs | Communication | Extracted/fenced; Identity emits intents only |
| API keys, outgoing/incoming webhooks, OAuth/provider machine credentials | Integrations | Machine connectivity belongs to Integrations |
| Staff business profile and employment | HRMS | Identity may store only an explicit ID link |
| Customer, guardian, partner, vendor, real-world person/organization | Party | Never use login User as the business record |
| Lead, opportunity, pipeline, sales activity | CRM | Never store in Identity |
| Legal entity/branch/site/department/team hierarchy | Organization | Identity only resolves access context/membership |

### Identity keeps

```text
Authentication
IdentitySubject/User/Admin
TenantMembership
Roles / Permissions / Scoped Grants
Sessions / Refresh families
Devices
Security events
Authentication policies
Active tenant context
Explicit links to Party/Staff profiles
```

The **Tenant security/admin context** belongs with core tenancy/Identity responsibilities. The **business organization inside the tenant** belongs to Organization.

---

## 4. What must leave Entitlements

### Definitive migrations

| Current/legacy Entitlements concern | Future owner | Why |
| --- | --- | --- |
| `PlatformLead` | `CRM.PlatformSales` | A prospect is sales state, not entitlement state |
| `LeadActivity` | `CRM.PlatformSales` | Sales activity belongs to CRM |
| `LeadCommunicationLog` | `CRM.PlatformSales` / Communication references | CRM owns sales timeline semantics; Communication owns delivery truth |
| `TenantPlan` | Catalog & Pricing | A tenant-created customer/commercial plan is a sellable offering, not a SCRIPE platform edition |
| `TenantPlanFeature` | Catalog & Pricing | Customer offering composition |
| `TenantPlanPrice` | Catalog & Pricing | Tenant-customer pricing |
| `TenantPlanPromotion` | Catalog & Pricing | Commercial pricing rule/promotion |
| `TenantPlanVersion` | Catalog & Pricing | Offering/version history |

### Commission entities require semantic classification before migration

The old blanket rule “move every `PlatformCommission*` object to Finance” is too coarse.

| Semantic meaning | Correct owner |
| --- | --- |
| Tenant charges/owes commission in its own business flow | Finance |
| Partner/vendor payable or settlement owned by tenant | Finance |
| SCRIPE platform subscription fee | Entitlements platform billing |
| SCRIPE marketplace/network transaction commission | Future Platform Finance / Marketplace Settlement boundary, or explicitly isolated platform-billing sub-area — **not tenant Finance by default** |

Therefore `CommissionInvoice`, `CommissionLedgerEntry`, and `PlatformCommission` must be classified from actual code/business semantics before migration.

### Entitlements keeps

```text
PlatformProduct
PlatformEdition
CapabilityDefinition / Feature Gates
QuotaDefinition / TenantQuota
TenantEntitlement
PlatformSubscription / TenantSubscription to SCRIPE
User-level SCRIPE subscription if supported
Trial / Grace / Suspension / Renewal state
SCRIPE platform subscription Invoice/PaymentTransaction references where currently owned
Usage reservation and quota accounting
```

No new CRM, tenant-customer Catalog, or tenant-business Finance features may be added inside Entitlements.

---

## 5. Entitlements vs Finance — simplest mental model

```text
SCRIPE → charges a tenant for using SCRIPE
        = Entitlements / Platform Billing

Tenant → charges its own customer for a pitch, academy program, service, etc.
        = Finance

What the tenant sells and how price is calculated
        = Catalog & Pricing

Who the customer/prospect is
        = Party + CRM
```

### Example

A football academy pays SCRIPE $300/month:
- Edition, pack access, quota, subscription lifecycle: **Entitlements**.
- SCRIPE's platform subscription billing record: **Entitlements platform billing**.

The academy charges a parent EGP 2,000 for a program:
- Parent/guardian/payer identity: **Party**.
- Lead/opportunity before joining: **CRM.TenantCRM**.
- Program/offering/price/discount: **Catalog & Pricing**.
- Invoice/payment/receipt/refund: **Finance**.
- Enrollment status: **Academy Operations**.

---

## 6. Release roadmap vs complete horizontal platform roadmap

The major reconciliation is that SCRIPE has **two coordinated roadmaps**, not one.

### Track A — Sports Operations Release 1 execution

```text
2A  Foundation Closure & Operating Model              DONE / under final closure evidence
2B  Resource Commerce & Facility Operations
2C  Multi-Sport Academy Operations
2D  Football Intelligence + Flutter Coach App
2E  Integration, Migration, Pilot & Release Hardening
```

This track prioritizes a complete sellable operational product.

### Track B — Horizontal Foundation Completion

```text
H1  CRM Foundation
    - CRM.PlatformSales migration from Entitlements
    - CRM.TenantCRM leads/opportunities/pipeline/activity foundation
    - Party references instead of duplicate canonical people/orgs

H2  Documents Full Foundation
H3  Workflow Full Foundation
H4  Inventory & Equipment
H5  ServiceManagement
H6  Advanced HRMS / CRM / Finance / Analytics expansion as validated
```

Track B is **not cancelled** by the vertical-first strategy.

### Release 1 minimum shared slices

Release 1 may require smaller slices before the full horizontal module is completed:
- Party & Relationship Kernel: mandatory and already started/completed in 2A.
- HRMS Core: mandatory and already started/completed in 2A.
- Catalog & Pricing operational slice: 2B.
- Finance operational slice: 2B.
- Documents minimum slice: must be implemented before the first R1 flow that requires governed contracts/receipts/verification documents.
- Workflow minimum slice: must be implemented before the first R1 flow that requires reusable approval/override execution.
- Full CRM sales pipeline: not an R1 launch blocker, but the module and extraction decisions remain mandatory platform roadmap commitments.

### Recommended execution sequence

```text
Final 2A forensic closure + generator hardening
        ↓
2B Facility / Booking / Catalog / Finance
        ↓
2C Academy
        ↓
H1 CRM Foundation (or parallel after 2B if separate capacity exists)
        ↓
2D Football Intelligence
        ↓
2E Release hardening

Documents/Workflow minimum slices are pulled forward just-in-time before the first dependent R1 flow.
```

This prevents building a generic CRM in a vacuum while also preventing CRM from disappearing from the platform roadmap.

---

## 7. Current module status snapshot

| Module | Current interpretation |
| --- | --- |
| Identity | Existing core; boundaries must remain fenced |
| Entitlements | Existing core; platform subscription/pack/quota owner only |
| Compliance | Existing core + sports extensions |
| Communication | Extracted horizontal foundation |
| Integrations | Extracted horizontal foundation |
| Media | Horizontal raw-storage foundation |
| Organization | 2A foundation |
| Party & Relationship Kernel | 2A foundation |
| HRMS Core | 2A foundation |
| CustomFields | 2A minimum slice |
| WorkManagement | 2A minimum slice |
| Analytics | 2A event foundation |
| Catalog & Pricing | 2B operational slice; full horizontal module evolves later |
| Finance | 2B operational slice; full horizontal module evolves later |
| CRM | Decided horizontal module; separate from Party; H1 completion track |
| Documents | Minimal R1 slice when first needed; H2 full foundation |
| Workflow | Minimal R1 slice when first needed; H3 full foundation |
| Inventory | H4 / deferred from R1 unless validated need appears |
| ServiceManagement | H5 / deferred from R1 unless validated need appears |

---

## 8. Governance corrections

1. Historical `implementation_plan.md` and `phase2_business_kernel_plan.md` remain useful for migration archaeology but do not govern current sequencing.
2. Their migration decisions are valid only where restated in this reconciliation.
3. Any legacy `Party / CRM` wording must be interpreted as:
   - Party/person/organization/relationship/contact/customer/payer/booker/guardian → **Party & Relationship Kernel**.
   - Lead/opportunity/pipeline/sales activity/conversion → **CRM**.
4. Any legacy statement that all horizontal modules must be fully completed before the first vertical is superseded by the two-track strategy.
5. Any statement implying the vertical-first roadmap cancelled CRM, Documents, Workflow, Inventory, or ServiceManagement is incorrect.
6. Any implementation plan must maintain an explicit module registry showing: implemented, partial, R1-minimum, planned, deferred, and migration source.

---

## 9. Decisions that require implementation-time code audit

Before physical migration of legacy entities:
- inspect actual fields, consumers, migrations, APIs, jobs, and reporting dependencies;
- classify platform-level vs tenant-business semantics;
- design compatibility views/events/migration scripts;
- preserve IDs and audit lineage where required;
- do not perform table moves based only on historical names.

The most important semantic-audit group is:

```text
CommissionInvoice
CommissionLedgerEntry
PlatformCommission
```

Their final owner depends on what money flow they actually represent.
