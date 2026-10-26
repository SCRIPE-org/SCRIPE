# SCRIPE AI Context Master — Canonical Reference Pack

> **Status:** CURRENT NEW-CHAT REFERENCE BOOTLOADER  
> **Prepared:** 2026-07-17  
> **Purpose:** Give a new AI or product/engineering agent the complete stable mental model of SCRIPE without depending on temporary implementation status.

---

# 0. Mandatory Reading

Read in this order:

1. `SCRIPE_Project_Resources_Master_Index_REFERENCE_PACK_2026-07-17.md`
2. This file.
3. `book.md`
4. `SCRIPE_Ultimate_Master_Blueprint.md`
5. `SCRIPE_Module_Ownership_and_Roadmap_Reconciliation_2026-07-16.md`
6. `SCRIPE_Product_Knowledge_Base.md`
7. `SCRIPE_Sports_Operations_OS_Release_1_Master_Execution_Blueprint.md`
8. The relevant specialized product blueprint.
9. `SCRIPE_Revised_Phase_2_Sports_Operations_Business_and_Product_Kernel_Super_Plan.md`
10. `SCRIPE_Ultimate_Implementation_Master_Plan.md`
11. Current business, market, product-story, and brand resources when relevant.

For code work, inspect the repository and its governance files. Documentation never proves that a capability is implemented.

---

# 1. SCRIPE in One Sentence

SCRIPE is a modular, multi-tenant Sports Operations OS that combines a reusable enterprise platform with facility and booking operations, multi-sport academy operations, and optional football-specific coach intelligence.

---

# 2. Product Family

## SCRIPE Venue

For sports venues, facilities, clubs, schools, municipalities, and operators that need:

- sites, venues, facilities, and resources;
- resource composition and capacity;
- availability and closures;
- operator-assisted bookings;
- recurring series and block agreements;
- pricing and immutable quotes;
- invoices, deposits, payments, receipts, and refunds;
- check-in, completion, no-show, incidents, and utilization.

## SCRIPE Academy

For independent academies, club academies, and multi-sport operators that need:

- sports and disciplines;
- athletes and guardians;
- payers and authorized relationships;
- programs and offerings;
- enrollment;
- training groups;
- sessions and attendance;
- owned, rented, partner, and external locations;
- academy fees and receivables;
- operational dashboards.

## SCRIPE Football Intelligence

For technical directors, head coaches, coaches, and analysts that need:

- football taxonomy;
- formations and pitch zones;
- versioned evaluation templates;
- repeated observations;
- Position Trial;
- explainable Position Fit;
- fixed-position baselines;
- development plans;
- internal reports;
- offline-first Flutter coach workflows.

## SCRIPE Club

A commercial bundle combining Venue, Academy, and optional Football Intelligence. It is not a separate duplicate domain.

---

# 3. Product Thesis

SCRIPE’s advantage is not the number of modules.

Its advantage is that it can model and operate connected sports businesses while preserving clean ownership:

```text
One tenant can operate facilities and academies.
One person can be customer, guardian, payer, staff, or athlete through explicit roles.
One academy can use owned, rented, partner, or external venues.
One football intelligence pack can extend a sport-neutral academy core.
```

SCRIPE is operator-first. Staff-assisted workflows must work before public marketplace complexity.

---

# 4. Core Platform and Module Layers

```text
Experience Channels
├── Operations Web
├── Facility Workspace
├── Academy Workspace
├── Football Intelligence Workspace
├── Flutter Coach App
└── Future public/partner channels

Sports Products
├── Facility Operations
├── Academy Operations
├── Sports Core
└── Football Intelligence

Horizontal Enterprise Foundation
├── Organization
├── Party & Relationship Kernel
├── CRM
├── HRMS
├── Resource Scheduling & Booking
├── Catalog & Pricing
├── Finance
├── Communication
├── Documents
├── WorkManagement
├── Workflow
├── Analytics
├── CustomFields
├── Inventory
└── ServiceManagement

Core Platform
├── Identity
├── Entitlements
├── Compliance
├── Integrations
├── Media
├── Plugins
├── Extension Marketplace
├── CLI / Studio / Developer Experience
└── Runtime / Observability / Configuration
```

---

# 5. Canonical Ownership

## Identity

Owns authentication, identity subjects, users/admins/service actors, tenant memberships, sessions, devices, roles, permissions, scoped grants, and security context.

Does not own customers, guardians, athletes, staff employment, leads, organization structure, communication providers, bookings, or customer finance.

## Organization

Owns legal entities, business units, branches, departments, teams, sites, and organizational scope.

## Party & Relationship Kernel

Owns canonical business people and organizations, contact points, roles, relationships, customers, guardians, bookers, payers, partners, and vendors.

Party stores stable business identity. It does not own leads, opportunities, pipelines, or sales activities.

## CRM

CRM is a separate horizontal module.

### CRM.PlatformSales

SCRIPE selling SCRIPE to prospective tenants:

- platform leads;
- prospect qualification;
- sales activities;
- opportunity/conversion lifecycle;
- migration of CRM-semantic legacy lead concerns from Entitlements.

### CRM.TenantCRM

A tenant selling to its own prospects and customers:

- leads;
- opportunities;
- pipelines and stages;
- sales activities;
- sources;
- segmentation and conversion.

CRM references Party records rather than creating shadow people or organizations.

## HRMS

Owns StaffMember, employment, assignments, competencies, qualifications, certifications, and workforce availability.

## Entitlements

Owns what SCRIPE sells to tenants:

- platform products and editions;
- capability packs;
- feature gates;
- quotas;
- trials;
- tenant subscriptions to SCRIPE;
- platform-subscription lifecycle and billing references.

## Catalog & Pricing

Owns what a tenant sells to its customers and how the price is calculated.

## Finance

Owns tenant-business invoices, receivables, deposits, payments, receipts, credits, refunds, payables, expenses, and reconciliation.

## Communication

Owns human-facing delivery: email, SMS, push, in-app, WhatsApp abstraction, templates, preferences, retries, and delivery logs.

## Integrations

Owns API keys, webhooks, OAuth/provider credentials, machine connections, external IDs, and synchronization.

## Media and Documents

Media owns raw bytes. Documents owns business document meaning, versions, requirements, verification, approvals, signatures, expiry, and retention.

---

# 6. Semantic Separations

```text
Identity User
≠ Party Person
≠ StaffMember
≠ AthleteProfile
≠ CRM Lead
```

```text
Platform Edition / SCRIPE Subscription
= Entitlements
```

```text
Tenant Offering / Price Book / Quote
= Catalog & Pricing
```

```text
Tenant Customer Invoice / Payment / Receipt
= Finance
```

```text
Facility Profile
≠ Schedulable Resource
≠ Reservation
≠ Training Session
```

---

# 7. Release 1

Release 1 proves three connected commercial products:

1. Venue operators can safely run facilities, resources, bookings, agreements, pricing, payments, check-in, and utilization.
2. Multi-sport academies can operate people, programs, enrollment, groups, sessions, attendance, fees, and venue relationships.
3. Football organizations can add evidence-led coach intelligence without contaminating the generic academy domain.

Public marketplace, parent/player portals, video AI, wearables, and autonomous coaching decisions are not universal Release 1 dependencies.

---

# 8. Architecture Constitution

- Disciplined modular monolith with extraction readiness.
- Each module owns its domain, application, infrastructure, persistence, migrations, APIs, permissions, tests, and documentation.
- No cross-module EF navigation.
- No cross-module foreign key.
- No direct use of another module’s DbContext or repository.
- No hidden cross-module SQL joins.
- Collaborate through IDs, contracts, events, gateways, APIs, and projections.
- Tenant isolation is mandatory.
- Critical commands are idempotent and concurrency-safe.
- Outbox/inbox are used for reliable cross-module behavior.
- Arabic and English are first-class.
- RTL is designed and verified.
- Money, timezones, recurrence, audit, and historical snapshots are explicit.
- Completion claims require code/test/runtime evidence.

---

# 9. Experience Principles

- Operator-first.
- Fast daily work before broad configurability.
- Calendar, timeline, wizard, roster, check-in, and coach-capture experiences must be purpose-built.
- Generic CRUD is not acceptable for workflows that require operational visualization.
- Every screen has loading, empty, validation, permission, feature, conflict, offline, success, and recovery states where applicable.
- Arabic is not translated English layout; it is a first-class RTL experience.
- Sensitive youth, staff, financial, and coaching information is permission-aware and auditable.

---

# 10. Brand

Use:

```text
SCRIPE
SCRIPE Sports Operations OS
SCRIPE Venue
SCRIPE Academy
SCRIPE Football Intelligence
SCRIPE Club
```

Brand posture:

- premium;
- operational;
- precise;
- trustworthy;
- intelligent without AI hype;
- modern without generic cyberpunk;
- neutral-first application foundation in both light and dark themes;
- SCRIPE violet as the primary action and selection accent;
- blue and cyan for controlled operational and informational context;
- restrained magenta only for exceptional or Football Intelligence emphasis;
- stronger dark obsidian/violet expression is permitted for marketing, showcase, authentication, and launch moments, but it does not define every application surface;
- semantic success, warning, danger, and information colors are reserved for meaning;
- English and Arabic parity, RTL, accessibility, and visible focus states are mandatory;
- visual behavior is governed by `SCRIPE_Brand_and_Showcase_System_CURRENT.md`.

Primary contact:

```text
support@scripe.org
```

Primary logo:

```text
logo.png
```

---

# 11. Strategic Guardrails

- Do not turn SCRIPE into a generic ERP clone.
- Do not position the complete platform as football-only.
- Do not make public marketplace the first dependency.
- Do not collapse Party into CRM.
- Do not move tenant-business finance into Entitlements.
- Do not rebuild horizontal modules inside sports modules.
- Do not make every real-world person a login user.
- Do not call AI-generated advice authoritative.
- Do not claim certifications, partnerships, or market leadership without evidence.
- Do not revive superseded plans.

---

# 12. Fresh-Chat Prompt

```text
اقرأ Project Resources حسب
SCRIPE_Project_Resources_Master_Index_REFERENCE_PACK_2026-07-17.md.

اعتبر SCRIPE منصة Sports Operations OS مكوّنة من:
SCRIPE Venue + SCRIPE Academy + SCRIPE Football Intelligence
فوق reusable core platform وhorizontal enterprise foundation.

افصل دائمًا:
Identity / Party / HRMS / CRM / Athlete
و
Entitlements / Catalog & Pricing / Finance
و
Facility / Booking / TrainingSession.

لا تعتبر أي capability منفذة لمجرد وجودها في المرجع.
في الشغل البرمجي ارجع للكود والاختبارات والـruntime.
```
