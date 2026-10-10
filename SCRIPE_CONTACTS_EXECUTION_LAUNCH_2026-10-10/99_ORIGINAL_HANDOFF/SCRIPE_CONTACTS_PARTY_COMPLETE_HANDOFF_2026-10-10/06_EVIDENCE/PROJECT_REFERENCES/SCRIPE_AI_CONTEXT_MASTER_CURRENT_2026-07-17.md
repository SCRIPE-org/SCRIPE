# SCRIPE AI Context Master — Current Sports Operations OS Context

> **Status:** CURRENT NEW-CHAT BOOTLOADER  
> **Prepared:** 2026-07-17  
> **Purpose:** Give a fresh AI/agent the minimum correct SCRIPE context without reviving the old Football-Academy-only roadmap, neutral vertical-selection phase, or superseded horizontal execution plans.  
> **Truth rule:** Code, migrations, tests, runtime behavior, and current Git state determine implementation reality. This file explains current decisions and known status; it does not prove implementation.

---

# 0. Mandatory Reading Order

Read:

1. `SCRIPE_Project_Resources_Master_Index_CURRENT_2026-07-17.md`
2. This file.
3. `SCRIPE_Current_As_Built_Module_and_Wave_Status.md`
4. `SCRIPE_Ultimate_Master_Blueprint.md`
5. `SCRIPE_Sports_Operations_OS_Release_1_Master_Execution_Blueprint.md`
6. `SCRIPE_Module_Ownership_and_Roadmap_Reconciliation_2026-07-16.md`
7. `SCRIPE_Revised_Phase_2_Sports_Operations_Business_and_Product_Kernel_Super_Plan.md`
8. `SCRIPE_Ultimate_Implementation_Master_Plan.md`
9. `SCRIPE_Product_Knowledge_Base.md`
10. The specialized blueprint for the active wave:
   - Facility/Booking for Wave 2B.
   - Multi-Sport Academy for Wave 2C.
   - Football Intelligence for Wave 2D.
11. Repository `AGENTS.md`, current ledger, and current handoff before coding.

Do not load superseded plans as active authority.

---

# 1. One-Sentence Product Definition

SCRIPE is a modular, multi-tenant Sports Operations OS that combines reusable enterprise foundations with facility operations and booking, multi-sport academy operations, and optional football-specific coach intelligence.

---

# 2. Current Product Family

```text
SCRIPE Sports Operations OS
├── SCRIPE Venue
│   ├── Facility Operations
│   ├── Resource Scheduling & Booking
│   ├── Catalog & Pricing
│   └── Finance operational slice
│
├── SCRIPE Academy
│   ├── Multi-Sport Academy Operations
│   ├── Sports Core
│   ├── Programs, enrollment, groups, sessions, attendance
│   └── Academy fees through Finance
│
├── SCRIPE Football Intelligence
│   ├── Football taxonomy and rubrics
│   ├── Position Trial
│   ├── Position Fit evidence
│   ├── Fixed-position development
│   └── Flutter Coach App
│
└── SCRIPE Club
    └── Commercial composition of Venue + Academy + optional Football
```

SCRIPE is not:

- a generic ERP clone;
- only a coach app;
- only a booking calendar;
- a public marketplace in Release 1;
- a football-only academy system;
- an autonomous AI coach;
- a system that forces every customer/athlete/guardian/staff member to become a login user.

---

# 3. Current Working Implementation Baseline

The Project Resources working classification is:

## Baseline-active

```text
Identity
Entitlements
Compliance
Communication
Integrations
Media
OrganizationCore
PartyKernel
Hrms
CustomFields
WorkManagement
Analytics
```

## Existing substantial surfaces but business-deferred

```text
Marketplace
Plugins
```

Do not call Marketplace or Plugins commercially complete merely because routes, UI, APIs, or DbContexts exist.

Do not assume future modules exist until repository evidence proves them.

---

# 4. Current Execution Status

- Phase 1 foundation refactor is historical and completed.
- Wave 2A delivered the business/product kernel foundations including OrganizationCore, PartyKernel, HRMS, CustomFields, WorkManagement, and Analytics foundation.
- The latest baseline audit remains **NO-GO for Wave 2B** until mandatory Docker/Testcontainers integration testing and live multi-provider migration verification are completed.
- Existing reports show clean non-integration build/test progress, but static checks are not a replacement for cross-tenant integration tests or SQL Server/PostgreSQL/Oracle behavioral verification.
- The approved frontend endpoint-registry architecture requires module/submodule ownership rather than keeping module-specific endpoint definitions in shared core. This correction must be completed or explicitly classified as a blocker before Wave 2B.
- Wave 2B must not start merely because a report says GO. Use current runtime evidence and the current as-built status file.

---

# 5. Current Roadmap

```text
Final Baseline Closure
↓
Wave 2B — Resource Commerce & Facility Operations
↓
Wave 2C — Multi-Sport Academy Operations
↓
Wave 2D — Football Intelligence + Flutter Coach App
↓
Wave 2E — Hardening, Pilot, Release
```

Parallel horizontal completion remains real:

```text
CRM.PlatformSales
CRM.TenantCRM
Documents full foundation
Workflow full foundation
Inventory
ServiceManagement
```

Vertical-first sequencing does not cancel horizontal modules.

---

# 6. Canonical Ownership

## Identity owns

- authentication;
- identity subjects/users/admins/service actors;
- tenant memberships;
- active tenant context;
- roles, permissions, groups, scoped grants;
- sessions, devices, security events;
- explicit links to business profiles.

Identity does not own staff employment, customers, guardians, leads, organization structure, message providers, API keys, or tenant-customer finance.

## Organization owns

- legal entities;
- business units;
- branches;
- sites;
- departments;
- teams;
- internal organizational scope.

## Party & Relationship Kernel owns

- canonical business people and organizations;
- contact points;
- customer, booker, payer, guardian, partner, vendor roles;
- typed relationships;
- controlled duplicate/merge behavior.

Party is not CRM.

## CRM owns future commercial lifecycle

### CRM.PlatformSales

SCRIPE selling SCRIPE to prospective tenants:

- PlatformLead;
- platform prospect state;
- platform sales activity;
- conversion to tenant.

### CRM.TenantCRM

A tenant selling to its own customers:

- TenantLead;
- Opportunity;
- Pipeline/Stages;
- CRM activities;
- sources and conversion.

CRM references Party records and must not duplicate canonical people/organizations.

## HRMS owns

- StaffMember;
- employment;
- assignments;
- availability;
- competencies;
- qualifications;
- certifications.

StaffMember is not automatically an Identity user.

## Entitlements owns

- SCRIPE platform editions;
- Venue/Academy/Football capability packs;
- feature gates;
- quotas;
- trials;
- tenant subscription to SCRIPE;
- platform-subscription lifecycle and billing references.

## Catalog & Pricing owns

- what the tenant sells;
- offerings;
- price books;
- packages/plans;
- pricing rules;
- discounts/taxes;
- immutable quote/price snapshots.

## Finance owns

- tenant-customer invoices;
- receivables;
- deposits;
- payments;
- receipts;
- credits;
- refunds;
- reconciliation.

Entitlements and Finance integrate but do not own the same money.

## Communication owns

Human-facing email, SMS, push, WhatsApp, templates, preferences, delivery orchestration, and delivery logs.

## Integrations owns

API keys, webhooks, OAuth/provider credentials, external machine connections, and sync jobs.

## Media owns

Raw binary storage and access primitives.

## Documents owns

Business document meaning, versions, requirements, verification, expiry, approval/signature references, and retention semantics.

---

# 7. Release 1 Mandatory Products and Journeys

## SCRIPE Venue

- facilities/resources;
- availability;
- operator-assisted bookings;
- holds;
- atomic conflict prevention;
- recurring series;
- block-booking agreements;
- pricing;
- invoices/payments/receipts;
- check-in/completion/no-show;
- utilization and receivables.

## SCRIPE Academy

- multi-sport programs and offerings;
- athletes and guardians;
- payer semantics;
- enrollment;
- groups;
- sessions;
- attendance;
- internal/rented/external locations;
- fees through Finance;
- operational dashboards.

## SCRIPE Football Intelligence

- football positions/formations/zones;
- versioned evaluation templates;
- observations;
- Position Trial;
- explainable fit snapshots;
- fixed-position development;
- internal reports;
- offline-first Flutter coach workflow.

---

# 8. Explicit Release 1 Boundaries

Deferred or architecture-ready, not universal Release 1 launch dependencies:

- public consumer booking;
- consumer sports marketplace;
- parent/player portals;
- autonomous AI recommendations;
- video/computer vision;
- wearables;
- full medical/wellness system;
- public scouting marketplace;
- automated cross-tenant settlement network;
- broad Inventory and ServiceManagement depth;
- full CRM sales platform unless separately scheduled.

Do not hide deferred functionality inside another module.

---

# 9. Architecture Rules

SCRIPE uses a disciplined modular monolith with extraction readiness.

Non-negotiable:

- no cross-module EF navigation;
- no cross-module database FK;
- no direct use of another module's DbContext/repository;
- no cross-module table joins as business logic;
- stable IDs/contracts/events/gateways/projections across boundaries;
- tenant filters and write ownership;
- permission, feature, quota, scope, and policy checks;
- outbox/inbox and idempotency where reliability requires;
- provider-safe migrations;
- EN/AR and RTL;
- auditability and observability;
- no completion claim without evidence.

Backend target:

```text
Clean Architecture
CQRS
DDD where domain complexity justifies it
SOLID
Dependency Inversion
Modular Monolith
```

Frontend target:

```text
Next.js App Router
Module-owned features
Clean/MVVM-style presentation separation
Typed endpoint registries owned by module/submodule
DTO ↔ model mappers
Service/use-case contracts
Repository contracts and implementations
Module DI/composition root
Thin route connectors
EN/AR/RTL
```

Do not create empty ceremonial layers.

---

# 10. Tenant and Person Semantics

- Tenant is an independent workspace/security/commercial boundary.
- Branch/Site are internal operational structures, not automatic subtenants.
- No rigid permanent `TenantType = Venue | Academy | Club`.
- One tenant may activate multiple capability packs.
- Customer, guardian, athlete, and staff profiles may exist without login.
- IdentityUser, PartyPerson, StaffMember, AthleteProfile, and CRM Lead are different concepts.
- The same real person must not be duplicated once per business role or sport.

---

# 11. Current Branding

Use:

- SCRIPE;
- SCRIPE Sports Operations OS;
- SCRIPE Venue;
- SCRIPE Academy;
- SCRIPE Football Intelligence;
- SCRIPE Club where describing the combined commercial bundle;
- `support@scripe.org`;
- `logo.png`;
- neutral-first application surfaces in both light and dark themes;
- violet for primary actions, selection, focus, and limited brand emphasis;
- blue/cyan for controlled operational or informational meaning;
- restrained magenta for rare highlights only;
- branded dark purple/obsidian is acceptable for marketing, showcase, authentication, and launch artwork, not as the default color of every application surface;
- status colors remain semantic and accessible;
- visual behavior is governed by `SCRIPE_Brand_and_Showcase_System_CURRENT.md`;
- premium, precise, operational, trustworthy product language.

Avoid:

- Pitchmark as product name;
- personal contact details;
- “AI-powered everything”;
- FIFA certification claims;
- football-only public positioning for the whole platform;
- random lime cyberpunk as the dominant brand;
- purple-tinted every-surface application themes;
- lavender-washed light mode;
- arbitrary rainbow icon tiles;
- gradients and glows on routine operational cards;
- hard-coded page-level color palettes that bypass semantic theme tokens;
- `3D-abstract-S-logo.png` as the primary logo.

---

# 12. Files That Must Not Govern Current Work

Do not use these as active authority:

```text
implementation_plan.md
phase1_plan.md
phase2_business_kernel_plan.md
SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md
SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md
SCRIPE_Sports_Academy_OS_Market_Research_Deep_Dive.md
SCRIPE_New_Chat_Context_Brief_Neutral_Vertical_Thinking.md
the previous SCRIPE_AI_CONTEXT_MASTER.md
```

`SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md` is historical/task-specific horizontal reference only. The current Ultimate Master Blueprint outranks it.

---

# 13. AI Behavior Rules

- Do not start SCRIPE from scratch.
- Read authority before advice.
- Distinguish code reality, decided target, planned scope, and deferred ideas.
- Do not invent module completion.
- Do not accept a report's “100%” without evidence.
- Do not silently move domain ownership.
- Do not collapse Party into CRM.
- Do not collapse Entitlements into Finance.
- Do not rebuild future modules inside vertical modules.
- Do not start the next wave until its evidence gate passes.
- Be direct and honest about uncertainty.
- Update authoritative files when a decision changes; do not leave only a side report.
- Preserve user work and repository history.
- For current/fresh technical facts, inspect the repository and current handoff.

---

# 14. Short Prompt for a Fresh Chat

```text
اقرأ Project Resources بالترتيب المحدد في
SCRIPE_Project_Resources_Master_Index_CURRENT_2026-07-17.md.

ماتبدأش SCRIPE من الصفر، وماتستخدمش الخطط القديمة أو SCRIPE_AI_CONTEXT_MASTER القديم.

اعتبر إن الاتجاه الحالي هو SCRIPE Sports Operations OS:
SCRIPE Venue + SCRIPE Academy + SCRIPE Football Intelligence
فوق platform/horizontal enterprise foundation.

افصل دائمًا:
Identity عن Party عن HRMS عن CRM،
وEntitlements عن Catalog/Pricing عن Finance.

استخدم SCRIPE_Current_As_Built_Module_and_Wave_Status.md لمعرفة الموجود فعليًا.
لا تفترض إن أي module كامل من الوثائق فقط.
لا تبدأ Wave جديدة قبل evidence gate واضح.
```
