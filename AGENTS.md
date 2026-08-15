# AGENTS.md

> **SCRIPE Repository-Wide AI Engineering Governance**
>
> **Status:** Current repository governance for every coding agent.
>
> **Applies to:** Claude Code, Codex, Antigravity, Gemini CLI, Cursor, subagents, reviewers, and automated engineering workers.
>
> **Read fully before inspecting or changing code.**
>
> **Boundary:** This file governs repository execution. It does not replace SCRIPE's authoritative product/domain blueprints.

---

# 0. Executive Operating Rule

SCRIPE is executing a controlled transition from a 12-module SaaS foundation into the first production-capable **SCRIPE Sports Operations OS** release.

```text
SCRIPE Sports Operations OS
├── SCRIPE Venue
│   ├── Facility Operations
│   └── Resource Scheduling & Booking
├── SCRIPE Academy
│   └── Multi-Sport Academy Operations
└── SCRIPE Football Intelligence
    └── Football-specific Coach Intelligence
```

Do not restart product discovery.

Do not revert to Football-Academy-only framing.

Do not postpone Booking behind completion of every generic horizontal module.

Do not treat module existence as proof of capability completion.

The active master mission is:

```text
1. Verify and close Release-relevant Phase 1 gaps.
2. Execute revised Phase 2 in dependency order.
3. Complete mandatory Release 1 product and quality gates.
4. Determine and plan the next major step.
5. Stop before implementing that next major step.
```

---

# 1. Authority Model

## 1.1 Current Master Stack

Read these files in authority order for the active Phase 1 → Phase 2 program:

1. `SCRIPE_Ultimate_Master_Blueprint.md`
2. `SCRIPE_Sports_Operations_OS_Release_1_Master_Execution_Blueprint.md`
3. `SCRIPE_Facility_Operations_and_Booking_MVP_Execution_Blueprint.md`
4. `SCRIPE_Multi_Sport_Academy_Operations_MVP_Execution_Blueprint.md`
5. `SCRIPE_Football_Intelligence_MVP_Execution_Blueprint.md`
6. `SCRIPE_Phase_1_As_Built_Completion_and_Carryover_Master_Report.md`
7. `SCRIPE_Revised_Phase_2_Sports_Operations_Business_and_Product_Kernel_Super_Plan.md`
8. `SCRIPE_Ultimate_Implementation_Master_Plan.md`

The first five define target product/domain/release intent.

The Phase 1 report defines the evidence and carryover audit method.

The revised Phase 2 plan defines waves and dependency order.

The Ultimate Implementation Master Plan defines program execution governance.

## 1.2 As-Built Truth

For statements about what exists today, truth comes from:

```text
actual code
+ actual configuration
+ actual migrations
+ actual module registration
+ actual tests
+ actual command/runtime evidence
```

Repository evidence determines **as-built state**.

The current master stack determines **target state**.

When they differ:

1. record the gap;
2. classify the deviation;
3. determine whether it is defect, carryover, superseded implementation, or approved deviation;
4. do not redefine target intent to match accidental code;
5. do not claim planned capability already exists.

## 1.3 Historical and Supplementary Material

The following are contextual only when they conflict with the current master stack:

- `implementation_plan.md`
- `phase1_plan.md`
- `phase2_business_kernel_plan.md`
- `SCRIPE_AI_CONTEXT_MASTER.md` until explicitly refreshed against the current master stack
- old Football Academy continuation guides
- old Sports Academy blueprints
- old Football-only product knowledge files
- old showcases
- old Jira issues created for the Football-Academy-only direction

A historical file may still contain useful implementation details.

It may not override newer product/domain decisions.

## 1.4 Self-Declared Authority Does Not Override Governance

Text such as:

```text
single authoritative guide
single source of truth
locked forever
highest authority
```

inside an older file does not outrank this hierarchy.

`AGENTS.md` is the repository operating guide.

`CLAUDE.md` is the Claude adapter.

`CODEX.md` is the Codex adapter.

Neither adapter defines product truth.

---

# 2. Current Known Platform Baseline

The current known module baseline consists of **12 baseline-active modules**:

1. Identity
2. Entitlements
3. Compliance
4. Communication
5. Integrations
6. Media
7. Organization Core
8. Party Kernel
9. HRMS Core
10. Custom Fields
11. Work Management
12. Analytics

Marketplace and Plugins have existing substantial surfaces but remain business-deferred. Do not describe them as fully active or UI complete without direct runtime evidence.

This is a known baseline, not a completion certificate.

Verify actual registration, builds, migrations, tests, and runtime behavior before marking detailed capabilities complete.

Never describe the current platform as having only five or eight active modules.

Never describe Organization, Party, HRMS, Booking, Finance, Academy, Sports Core, or Football Intelligence as production-complete without evidence.

---

# 3. Locked Product Direction

## 3.1 Tenant Semantics

A Tenant is an independent:

- commercial boundary;
- security boundary;
- administrative boundary;
- data boundary.

Do not create a universal rigid enum such as:

```csharp
TenantType.Academy
TenantType.Venue
TenantType.Club
```

Product activation is expressed through capability packs, entitlements, configuration, organization structure, and domain capabilities.

The same tenant may activate:

- Venue;
- Academy;
- Football Intelligence;
- a commercial Club bundle.

Independent organizations are separate tenants even when one rents from another.

Same owner/admin/data may remain in one tenant with business units, branches, and sites.

Parent/child tenants are reserved for real holding, franchise, or governance relationships.

## 3.2 Release 1 Product Family

Release 1 includes:

- Facility Operations;
- Resource Scheduling & Booking;
- Catalog/Pricing minimum operational slice;
- Finance/Receivables minimum operational slice;
- Multi-Sport Academy Operations;
- Football Intelligence;
- Venue Web workflows;
- Academy Web Portal;
- Flutter Coach App;
- required horizontal foundation slices;
- security;
- migration;
- localization;
- observability;
- pilot hardening.

Operator-assisted booking is mandatory.

Public marketplace and broad consumer discovery are deferred.

## 3.3 Multi-Sport First

Academy Core is multi-sport from day one.

Use generic concepts:

- Athlete;
- Sport;
- Discipline;
- Program;
- ProgramOffering;
- Enrollment;
- TrainingGroup;
- TrainingSession;
- Attendance;
- GenericAssessment;
- DevelopmentPlan.

Do not put football-only concepts into shared Academy or Sports Core.

## 3.4 Football Intelligence Is a Specialized Pack

Football Intelligence owns:

- football positions;
- position families;
- role styles;
- formations;
- formation slots;
- pitch zones;
- Pitch Builder;
- football metric packs;
- football evaluation templates;
- Position Trial;
- Position Fit;
- fixed-position baseline;
- football-specific development logic.

Scoring is evidence-supporting and explainable.

Human review remains explicit and auditable.

Do not claim autonomous AI certainty.

---

# 4. Semantic Separations

## 4.1 Identity Is Not Business Person Data

Keep these separate:

- Identity User;
- Identity Admin;
- Party Person;
- Party Organization;
- Customer;
- Booker;
- Payer;
- Guardian;
- Emergency Contact;
- Authorized Pickup Person;
- StaffMember;
- AthleteProfile;
- CoachSportProfile.

A Party does not require login.

An Athlete does not require login.

A Guardian does not require login.

A Customer does not require login.

A StaffMember may link to an Identity actor by stable ID when access is needed.

Do not merge concepts for convenience.

## 4.2 Staff Semantics

Identity owns login/authorization identity.

HRMS owns staff business profiles.

Sports Core owns sport-neutral coach profile/specialization where required.

Football Intelligence owns football-specific intelligence context.

Cross-module links are stable IDs/contracts, not EF relationships.

## 4.3 Training Session vs Reservation

`TrainingSession` is not `ReservationOccurrence`.

TrainingSession owns:

- coaching content;
- objectives;
- coach assignments;
- roster;
- attendance;
- notes;
- assessment/evidence context.

ReservationOccurrence owns:

- resource;
- time;
- allocation;
- capacity;
- conflict truth;
- booking lifecycle.

A session may reference:

- internal reservation ID;
- partner-tenant reservation reference;
- external non-SCRIPE venue reference.

One aggregate must not silently mutate the other.

## 4.4 Agreement vs Series

`BlockBookingAgreement` is commercial.

`ReservationSeries` is scheduling.

`ReservationOccurrence` is an individual scheduled occurrence.

Do not collapse them.

## 4.5 Booking, Pricing, and Finance

Scheduling & Booking owns resource/time allocation.

Catalog & Pricing owns offering and price calculation.

Finance owns:

- invoice;
- invoice line;
- deposit;
- payment;
- receipt;
- credit;
- refund;
- receivable state.

Booking and Academy may hold references/projections.

They do not own payment truth.

---

# 5. Module Ownership

| Module / Context | Owns |
|---|---|
| Identity | Authentication, actors, memberships, roles, permissions, sessions, devices, tenant context |
| Entitlements | SCRIPE capability packs, platform subscriptions, feature gates, quotas |
| Compliance | Consent, classification, retention, privacy controls, audit policy |
| Plugins | Plugin framework and extension infrastructure |
| Marketplace | Marketplace framework; not a Release 1 public-marketplace dependency |
| Communication | Human-facing delivery, templates, preferences, delivery logs |
| Integrations | API keys, machine connections, webhooks, provider credentials, normalized integration events |
| Media | Raw bytes, upload/download, protected access, storage policy |
| Organization | Legal entities, business units, branches, sites, departments, teams |
| Party | Business persons/organizations, contacts, roles, relationships |
| HRMS | Staff profiles, employment, assignments, competencies, qualifications, availability references |
| Facility Operations | Operational facility metadata and policies |
| Resource Scheduling & Booking | Availability, calendars, capacity, holds, reservations, recurrence, conflicts |
| Catalog & Pricing | Offerings, price books, pricing rules, discounts, taxes, price snapshots |
| Finance | Invoices, deposits, payments, receipts, credits, refunds, receivables |
| Academy Operations | Programs, offerings, enrollments, groups, sessions, attendance |
| Sports Core | Sport-neutral athlete participation, metrics, assessments, development primitives |
| Football Intelligence | Football positions, formations, evidence, trials, fit, review, football development |
| WorkManagement | Generic tasks, notes, comments, assignments, collaboration activity |
| Analytics | Projections, dashboards, reports, metric definitions, exports |

If ownership is unclear, resolve it before creating the aggregate/table.

---

# 6. Cross-Module Architecture — Inviolable

## 6.1 Across Module Boundaries: Prohibited

- no EF navigation properties;
- no database foreign keys;
- no direct DbContext access;
- no direct repository access;
- no direct SQL joins;
- no `Include()` across contexts;
- no shared aggregate roots;
- no shared mutable domain entities;
- no duplicate fake source-of-truth tables.

## 6.2 Across Module Boundaries: Allowed

Use:

- stable IDs;
- neutral contracts;
- application interfaces;
- integration events;
- outbox/inbox where applicable;
- APIs;
- module gateways/adapters;
- read models;
- projections;
- explicitly designed cached reference snapshots;
- external-reference objects.

## 6.3 Same-Module Relationships

Same-module EF relationships are allowed when domain-correct.

The old blanket rule “always use virtual navigation properties” does not authorize cross-module navigations.

Before adding a navigation:

1. confirm same-module ownership;
2. confirm the relationship belongs to that domain;
3. inspect actual EF/lazy-loading conventions;
4. do not add a navigation merely because an ID exists.

Before adding an FK:

1. confirm same-module ownership;
2. verify extraction readiness;
3. configure delete behavior deliberately;
4. add tenant-aware indexes where required.

## 6.4 Multi-Database Readiness Test

SCRIPE may use one physical database today.

Every module still owns its own DbContext/data.

Ask:

> Would this code still work if the other module's tables moved to another database?

If no, redesign the cross-module dependency.

---

# 7. Phase 1 Governance

Phase 1 is administratively complete.

Known consequences:

- Communication exists;
- Integrations exists;
- Media exists;
- the known baseline is 12 modules.

This does not prove every planned capability is complete.

Use:

`SCRIPE_Phase_1_As_Built_Completion_and_Carryover_Master_Report.md`

Audit:

- Communication;
- Integrations;
- Media;
- Identity extraction;
- Entitlements fences;
- frontend migration;
- CLI;
- migrations;
- permissions;
- feature gates;
- quotas;
- docs;
- tests;
- observability.

## 7.1 Status Classification

- Verified Complete;
- Complete with Deviation;
- Partially Complete;
- Exists but Unverified;
- Missing;
- Broken;
- Superseded;
- Deferred;
- Duplicate or Obsolete.

## 7.2 Evidence Levels

- E0 — Uninspected;
- E1 — Exists;
- E2 — Static/build evidence;
- E3 — Automated behavioral evidence;
- E4 — Runtime/provider evidence;
- E5 — Production evidence.

Never mark `Verified Complete` below E3.

## 7.3 Carryover Priority

- P0 — critical security, tenant leakage, auth, data corruption, critical migration integrity;
- P1 — Release 1 or first-consumer blocker;
- P2 — required before owning wave exits;
- P3 — non-blocking technical debt;
- P4 — future/deferred.

P0 stops dependent work.

P1 goes before the first dependent consumer.

Do not recreate all Phase 1 work.

---

# 8. Revised Phase 2

Execution order:

```text
Phase 1 As-Built Audit and Carryover
        ↓
2A — Foundation Closure & Operating Model
        ↓
2B — Resource Commerce & Facility Operations
        ↓
2C — Multi-Sport Academy Operations
        ↓
2D — Football Intelligence
        ↓
2E — Integration, Pilot & Release Hardening
```

## 8.1 Phase 2A

Includes:

- Phase 1 carryover closure;
- Identity tenant/actor context;
- scoped authorization;
- Organization Core;
- Party & Relationship Kernel;
- HRMS Core;
- Entitlements packs/quotas;
- Compliance extensions;
- entity/reference registry;
- required CustomFields slice;
- required WorkManagement slice;
- analytics event/projection foundation.

## 8.2 Phase 2B

Includes:

- facility topology;
- bookable resources;
- exclusive/shared/partitioned/named/composite/pool resource modes;
- availability;
- calendars;
- blackout/maintenance;
- reservation core;
- atomic conflict engine;
- recurrence/rolling horizon;
- block-booking agreements;
- Catalog/Pricing minimum slice;
- Finance minimum slice;
- check-in/operational closure;
- Venue web portal;
- facility analytics.

## 8.3 Phase 2C

Includes:

- sport/discipline registry;
- athlete profile/sport participation;
- guardian/payer/safeguarding;
- programs/program offerings;
- enrollment;
- training groups/rosters;
- sessions/venue linkage;
- attendance;
- academy fees/Finance linkage;
- generic assessments/development;
- Academy web portal;
- shared mobile foundation;
- academy analytics.

## 8.4 Phase 2D

Includes:

- football profile;
- position taxonomy;
- formations;
- pitch zones;
- Pitch Builder;
- football metric library;
- evaluations;
- Position Trial;
- scoring/confidence/explainability;
- head-coach review;
- fixed-position baseline;
- football development;
- Flutter Coach App;
- offline sync/device security;
- football reports.

## 8.5 Phase 2E

Includes:

- end-to-end integration;
- security remediation;
- tenant isolation;
- permissions;
- migrations;
- seed/demo data;
- performance/concurrency;
- observability;
- localization/RTL;
- pilot;
- release rehearsal;
- rollback rehearsal;
- go/no-go evidence.

---

# 9. Global Goal and Stop Condition

Every long-running execution agent adopts:

```text
GLOBAL GOAL

Bring SCRIPE from the verified current 12-module state through:

1. verified closure of Release-relevant Phase 1 gaps and carryovers;
2. complete execution of revised Phase 2;
3. mandatory Release 1 Facility, Booking, Multi-Sport Academy,
   Football Intelligence, Web, Flutter, Data, Security, Migration,
   Testing, Observability, and Pilot-readiness requirements;
4. identification and detailed planning of the next major step;
5. stop before implementing that next major step.
```

Stop condition:

```text
Phase 1 is complete and verified.
Phase 2 is complete and verified.
The next major step is identified.
A detailed next-step plan is produced.
No next-major-step implementation has started.
```

---

# 10. Mandatory Repository Discovery

Before major implementation or agent takeover inspect:

## Backend

- solution/project files;
- Core;
- every module Domain/Application/Infrastructure project;
- controllers/endpoints;
- commands/queries/handlers;
- validators;
- repositories;
- DbContexts;
- EF configuration;
- migrations;
- seeders;
- permissions;
- features/entitlements;
- quotas;
- jobs;
- events/outbox/inbox;
- cache;
- auth;
- tenant context;
- audit;
- logs;
- health;
- configuration;
- provider adapters;
- tests.

## Frontend

- module registry;
- routes;
- navigation;
- submodule structure;
- domain/data/presentation boundaries;
- DI;
- API endpoint registry;
- permission constants;
- page permissions;
- gates/quotas;
- locales;
- RTL;
- state management;
- Communication/Integrations/Media ownership;
- tests.

## Flutter

Verify whether it exists.

If present inspect:

- project structure;
- auth;
- tenant context;
- device registration;
- encrypted storage;
- local database;
- sync queue;
- idempotency;
- conflict state;
- localization;
- tests.

Never assume Flutter exists.

## CLI

Inspect actual registered commands.

Never quote a CLI command count without verification.

Inspect:

- module generation;
- feature generation;
- migrations;
- permission generation;
- registry updates;
- locale tooling;
- docs tooling;
- architecture checks;
- build/test wrappers.

## Infrastructure

Inspect:

- Docker;
- compose;
- CI/CD;
- deployment config;
- environment templates;
- Cloudflare/R2;
- databases;
- Redis/cache;
- jobs;
- reverse proxy;
- telemetry.

Never print secrets.

---

# 11. Repository Baseline Artifact

Before broad implementation create/update a repository-grounded artifact under `reports/`.

Include:

- branch/worktree;
- dirty/untracked files;
- actual module inventory;
- actual project inventory;
- build state;
- test state;
- migration state;
- provider state;
- architecture deviations;
- permission parity;
- feature/quota state;
- localization;
- known errors;
- security risks;
- Phase 1 state;
- carryover mapping;
- current work package;
- next safe action.

Use honest labels:

- verified;
- partial;
- planned;
- missing;
- broken;
- unverified;
- superseded.

---

# 12. Work Package Protocol

Every major work package needs an implementation artifact before broad implementation.

Required sections:

1. Product outcome.
2. Current code reality.
3. Owning module.
4. Participating modules.
5. Scope.
6. Out of scope.
7. Dependencies.
8. Architecture decisions.
9. Domain model.
10. Aggregate invariants.
11. Commands.
12. Queries.
13. APIs.
14. Permissions.
15. Feature gates.
16. Quotas.
17. Events.
18. Projections.
19. Persistence.
20. Migrations.
21. Backend.
22. Frontend.
23. Flutter.
24. Localization/RTL.
25. Security.
26. Compliance.
27. Observability.
28. Tests.
29. Backfill/import.
30. Rollback/forward-fix.
31. Acceptance.
32. Definition of Ready.
33. Definition of Done.
34. Evidence.
35. Risks.
36. Carryover.

A vertical slice must produce a user/operator outcome.

Do not implement vague “build module” work packages.

---

# 13. Backend Architecture

## 13.1 Module Shape

Expected pattern:

```text
src/Modules/{Module}/
├── {Module}.Domain/
├── {Module}.Application/
└── {Module}.Infrastructure/
```

Responsibilities:

```text
Domain
- entities
- value objects
- enums
- domain events
- domain/repository interfaces
- specifications where used

Application
- commands
- queries
- handlers
- DTOs/contracts
- validators
- mapping
- application policies/interfaces

Infrastructure
- DbContext
- EF configurations
- repository implementations
- provider adapters
- background jobs
- infrastructure DI
```

Dependency direction:

```text
Domain
↑
Application
↑
Infrastructure / Host composition
```

Never make Application depend on another module's Infrastructure.

## 13.2 CQRS / Result / Unit of Work

Follow actual AstraFlow/CQRS signatures discovered in code.

Expected principles:

- commands and queries separated;
- handlers use repository `Result<T>` conventions;
- expected business failure is not exception-driven;
- controllers dispatch and do not own domain logic;
- write paths use the established unit-of-work model;
- validation uses the established pipeline;
- permissions/features are server-side.

Inspect actual interfaces before copying old examples.

## 13.3 Entity Rules

Unless actual code proves a different established rule:

- IDs use `Guid`;
- tenant-owned data carries tenant scope;
- auditable entities use the current base hierarchy;
- persisted status enums use explicit values where compatibility matters;
- concurrency is explicit where conflicting edits matter;
- state machines use explicit transitions;
- collections protect invariants where needed.

Never create cross-module navigation.

Never create cross-module FK.

Never add `virtual` navigation just because an old guide said so.

## 13.4 Persistence Rules

- module owns its DbContext;
- no cross-module table read;
- tenant-aware indexes;
- tenant-aware uniqueness unless intentionally global;
- explicit decimal precision;
- explicit bounded string lengths;
- deliberate delete behavior;
- immutable/corrective financial records;
- immutable/corrective submitted evidence;
- booking conflict integrity below UI;
- projected paginated reads.

## 13.5 Database Providers

Historically SCRIPE targets SQL Server, PostgreSQL, and Oracle.

Do not claim parity merely because folders/config exist.

Verify required provider migration/execution evidence.

Use verified CLI migration tooling when it produces correct architecture.

Inspect generated migrations.

Do not use database reset as proof of production upgrade safety.

## 13.6 Background Jobs

Follow actual `IAutoRegisteredJob` behavior if present.

Jobs must be:

- idempotent when retried;
- observable;
- cancellation-aware;
- provider-neutral;
- correctly registered.

Do not hardcode provider-specific scheduler behavior into Domain/Application.

---

# 14. API Governance

Use actual repository conventions.

Mandatory principles:

- explicit resource/action routes;
- explicit commands for critical transitions;
- stable error codes;
- bounded pagination;
- trusted server tenant context;
- server authorization;
- field masking;
- idempotency for retryable mutations;
- concurrency/version handling;
- sanitized failures;
- no raw domain entities as API responses.

Critical actions may include:

```text
confirm
cancel
reject
check-in
complete
expire
publish
approve
reopen
revoke
extend-trial
fix-position
```

Do not reduce state machines to arbitrary generic PATCH operations.

---

# 15. Booking Integrity

Booking must be server/persistence safe.

States and exact transitions come from the Facility/Booking blueprint and active work-package design.

Conflict handling must account for:

- exclusive;
- shared capacity;
- partitioned parent/child;
- named units;
- group/class capacity;
- composite dependencies;
- alternative pools.

Concurrency tests must attempt simultaneous allocation.

Frontend availability is advisory UX.

It is not the integrity boundary.

---

# 16. Frontend Architecture

## 16.1 Structure

Follow the actual Next.js module/submodule pattern:

```text
src/modules/{module}/
├── di.ts
├── index.ts
└── {sub-module}/
    ├── index.ts
    ├── locales/
    └── src/
        ├── domain/
        ├── data/
        └── presentation/
```

Do not invent root module `src/` or `locales/` structures when submodules are required.

## 16.2 Data Flow

```text
View
→ ViewModel / Hook
→ Repository
→ Service
→ IApiService
→ HTTP
```

Presentation must not:

- call HTTP directly;
- import transport DTOs as entities;
- instantiate services ad hoc;
- bypass DI.

Use the established server-state flow.

Do not move API response state into Zustand to bypass TanStack Query/repositories.

## 16.3 Dependency Rules & Canonical Layer Direction

Follow these rules to prevent circular dependencies and layer violations:

1. **Layer Dependency Flow:**
   - **Domain (Innermost):** Zero external module/layer dependencies. Defines entities, values, and repository/service interfaces.
   - **Data (Middle):** Depends on **Domain** (maps DTOs to entities, implements repository contracts) and relies on core network infrastructure.
   - **Presentation (Outermost):** Depends on **Domain** (consumes entities) and resolved **Domain Interfaces** via DI.
   - **No Circular Imports:** Module A must not depend on Module B if Module B depends on Module A. Within any submodule, presentation layers must not be imported by data or domain layers.
   - **No Layer Bypassing (Pass-Through Compliance):** ViewModels/Hooks must never bypass the repository layer to talk directly to services, and services must never bypass `IApiService`.

2. **Cross-Module Boundaries:**
   - Submodules must interact only through public domain interfaces exported via root barrel files.
   - Core provides shared cross-cutting concerns (UI, state, network, i18n) and must never depend on any business module.

## 16.4 UI Components

Use shared `@core/ui/*` components where an established component exists.

Native form controls are not the default.

Document genuine exceptions.

## 16.5 Required States

Handle where applicable:

- loading;
- initial empty;
- filtered empty;
- permission denied;
- feature unavailable;
- quota reached;
- validation error;
- conflict;
- concurrent update;
- network failure;
- provider failure;
- partial success;
- retrying;
- read-only/locked;
- archived;
- offline/stale.

## 16.6 Permissions

Frontend permissions are UX only.

Backend remains the security boundary.

New permissions require backend and frontend parity plus positive/negative tests.

## 16.7 Localization

Release 1 product surfaces require English and Arabic.

Locale structures stay in parity.

Arabic uses native UTF-8.

RTL support must be verified visually.

Visually verify RTL in:

- forms;
- drawers;
- dialogs;
- tables;
- calendars;
- timelines;
- dashboards;
- charts;
- mobile layouts.

Locale parity is not RTL proof.

---

# 17. Flutter Coach App

The Coach App is offline-first.

Mandatory architecture:

- scoped bootstrap;
- encrypted local storage;
- local database;
- assigned-data scope;
- device registration;
- device revocation;
- outbound sync queue;
- client operation IDs;
- idempotent envelopes;
- version metadata;
- bounded retry;
- pending/failed/conflicted states;
- explicit reconciliation;
- secure logout/revocation cleanup.

Offline write flow:

```text
local command
→ client operation ID
→ optimistic local state
→ queued sync envelope
→ authenticated scoped sync
→ server validates tenant/scope/permission/version/state/idempotency
→ accepted | rejected | conflicted
→ local reconciliation
```

Mandatory mobile tests include:

- cold start offline for cached scope;
- offline attendance;
- offline football evidence;
- duplicate sync;
- expired session/token;
- revoked device;
- server conflict;
- logout cleanup.

---

# 18. Security and Multi-Tenancy

## 18.1 P0 Stop Conditions

Stop dependent implementation for:

- cross-tenant exposure;
- auth bypass;
- permission bypass;
- raw secret storage;
- secret logging;
- required webhook signature/replay failure;
- booking double-allocation;
- financial corruption;
- migration data loss;
- unauthorized youth-data exposure;
- revoked device syncing;
- protected media bypass.

Fix or safely contain before dependent work.

## 18.2 Tenant Scope

Tenant-owned commands/queries use the current tenant-context architecture.

Never trust payload TenantId as authorization.

Tenant scope must survive:

- cache keys;
- projections;
- jobs;
- imports;
- exports.

Negative cross-tenant tests are mandatory for core/sensitive data.

## 18.3 Youth/Athlete Data

Require:

- purpose-limited access;
- masking;
- sensitive-note restrictions;
- audit where required;
- retention readiness;
- consent references where required;
- export controls;
- no automatic parent exposure of internal coach notes.

## 18.4 Integration Security

API keys/provider secrets require:

- secure generation;
- one-time display where applicable;
- appropriate hashing/encryption;
- rotation;
- revocation;
- scope;
- expiry where applicable;
- log redaction.

Incoming webhooks require applicable:

- signature verification;
- timestamp tolerance;
- replay protection;
- idempotency;
- payload limits;
- content-type allow list;
- rate limiting;
- safe CIDR validation;
- dead-letter/failure handling.

Outgoing webhooks require:

- signing;
- retries;
- bounded backoff;
- delivery logs;
- event identity/idempotency;
- dead-letter handling.

## 18.5 Media Security

Protected media requires:

- auth/access decision;
- tenant scope;
- short-lived grants/signed URLs where used;
- MIME/type validation;
- size validation;
- safe object keys;
- quotas/accounting;
- cleanup;
- retention/deletion policy;
- malware scanning hook only if scanning is claimed.

---

# 19. Entitlements

Entitlements owns SCRIPE product packs and limits.

Release 1 pack concepts include:

- Venue;
- Academy;
- Football Intelligence;
- Club commercial composition/bundle.

Entitlements does not own tenant-customer invoice/payment truth.

Feature and quota enforcement is server-side.

UI explanation/hiding is not enforcement.

Do not create direct Identity → Entitlements persistence coupling.

---

# 20. Existing Phase 1 Modules

## 20.1 Communication

Owns human-facing delivery:

- email;
- SMS/adapters;
- templates;
- preferences;
- delivery logs;
- delivery attempts;
- channel config.

Identity may consume neutral communication contracts.

Identity must not own provider implementations.

## 20.2 Integrations

Owns:

- API keys;
- scopes;
- outgoing webhooks;
- incoming endpoints;
- external provider credentials;
- connection state;
- machine-to-machine integration;
- normalized external events.

OpenWA-like infrastructure is a separate adapter/service when used.

Do not embed it in Identity.

## 20.3 Media

Owns raw files/bytes/storage.

Business semantics remain with the consuming domain or future Documents context.

Media must not become a business-document God module.

---

# 21. Testing and Verification

## 21.1 Evidence Rule

A work package is not complete because:

- files exist;
- code compiles;
- generated CRUD exists;
- an agent says complete;
- one happy-path test passes.

## 21.2 Test Layers

Use applicable:

- domain unit;
- application;
- infrastructure integration;
- API integration;
- tenant isolation;
- permissions;
- migrations;
- frontend component;
- Flutter unit/widget;
- end-to-end;
- concurrency/load;
- security.

## 21.3 Mandatory Release-Relevant Suites

As applicable:

- Identity communication regression;
- permission parity;
- feature gates/quotas;
- tenant isolation;
- cross-tenant partner references;
- booking overlap;
- whole/partition conflict;
- shared capacity;
- recurrence;
- block agreement amendment;
- price snapshot immutability;
- invoice/payment separation;
- enrollment lifecycle;
- guardian/payer separation;
- multi-sport participation;
- session/reservation separation;
- attendance correction/lock;
- youth masking;
- football template versioning;
- Position Trial state machine;
- scoring explainability;
- offline idempotency;
- offline conflict;
- device revocation;
- clean migration;
- upgrade migration.

## 21.4 Verification Cadence

After a focused edit:

- run smallest relevant verification.

Before slice completion:

- run affected module/API/client verification.

Before work-package completion:

- run full package gates.

Before wave exit:

- run required architecture, migration, security, localization, E2E, and performance gates.

Do not run the most expensive monorepo gate after every typed line when focused tests are available.

Do not skip full completion gates.

---

# 22. Expected Commands — Verify Before Use

Historically expected commands include:

```bash
scripe dev backend
scripe dev frontend
scripe dev all

scripe build backend
scripe build frontend
scripe build all
scripe build cli

scripe test backend
scripe test frontend --coverage
scripe test all
scripe e2e
scripe e2e --headed

scripe lint
scripe format
scripe validate-locales
scripe check
scripe check --quick
scripe arch-check
scripe arch-check --json

scripe db status --all
scripe db add-migration <Name> -m <Module>
scripe db update -m <Module>
scripe db update --all
scripe db remove-migration -m <Module>
scripe db seed
scripe db seed --dev

scripe info
scripe doctor
scripe doctor --full
scripe list modules
scripe list permissions
scripe list endpoints
scripe list events
scripe list bg-jobs
```

Inspect actual CLI/scripts before claiming a command exists or succeeded.

If missing:

1. record the gap;
2. identify the real equivalent;
3. run the real equivalent;
4. classify tooling debt if appropriate;
5. never invent output.

---

# 23. Migration Governance

For schema work:

1. confirm ownership;
2. review tenant scope;
3. review indexes/uniqueness;
4. generate through verified tooling where possible;
5. inspect generated migrations;
6. validate clean creation;
7. validate upgrade from verified Phase 1 baseline;
8. validate data before/after backfill;
9. document rollback/forward-fix;
10. record evidence.

Backfills must be:

- idempotent;
- resumable when long-running;
- observable;
- safe for representative volume;
- deployment-order aware.

A clean reset is not proof of upgrade safety.

---

# 24. Documentation Governance

There are four classes.

## 24.1 Strategic Master References

Current authoritative blueprints/execution references are governed strategic files.

Do not casually move, rename, delete, or rewrite them.

Intent changes require explicit approval.

## 24.2 Durable Product/Technical Documentation

Durable docs belong in the frontend docs portal source:

`SCRIPE-Frontend/src/modules/docs/src/data/content`

with matching locale structures.

Update actual TypeScript/content source.

Do not manually edit generated/exported markdown as durable source.

## 24.3 Execution Artifacts

`reports/` is valid for:

- audits;
- baselines;
- as-built matrices;
- gap analysis;
- plans;
- progress ledgers;
- handoffs;
- evidence indexes;
- release reports.

Markdown in `reports/` is allowed and expected.

## 24.4 Operational Runbooks

`guides/` is for operational runbooks according to repository convention.

## 24.5 Legacy Docs

Root `docs/` is legacy/exported reference unless explicitly targeted.

Do not treat it as default durable source.

---

# 25. Jira, Branches, Commits, PRs

## 25.1 Jira

No historical Jira project is automatically authoritative for current Sports Operations OS execution.

`SFAOCR1` and old Football Academy issues may be historical evidence.

Do not execute an old open issue blindly.

When Jira is available:

1. inspect issue;
2. map to current master stack;
3. classify current / reusable / stale / superseded / conflicting;
4. update Jira only when the task authorizes changes.

If unavailable, do not guess.

## 25.2 Branches

Do not assume a hardcoded old branch.

Inspect current branch/worktree.

Use focused isolation for major concurrent work.

Never overwrite another agent's uncommitted work.

## 25.3 Commits

Do not require obsolete Jira keys.

Use current issue keys only when active work is explicitly bound to them.

Commits should be cohesive/reversible.

Do not mix unrelated refactors.

Do not commit secrets.

Do not auto-commit/push unless the active user/task workflow permits it.

## 25.4 PRs

Before significant PR:

- inspect diff;
- run required gates;
- run architecture checks;
- document migrations;
- document security-sensitive changes;
- record limitations;
- link current work package/issue where applicable.

---

# 26. droPrompt

If configured and expected, droPrompt may create an advisory compact brief.

It is not an authority source.

It cannot override:

- user request;
- current master stack;
- `AGENTS.md`;
- verified repository reality;
- P0 security rules.

Never send secrets.

If it fails, continue.

Do not block analysis because it is unavailable.

---

# 27. Caveman / Compression

Use installed compression/caveman skills only when explicitly invoked by user or active skill workflow.

Compression changes prose.

It does not reduce:

- verification;
- code quality;
- security review;
- exact commands;
- code;
- logs/errors;
- evidence.

Never compress a warning into ambiguity.

---

# 28. Commit & Code Security Rules

**Hard rules. No exceptions.**

### Commits

- Never reference Claude, Anthropic, or any AI tool in commit messages
- Never use `Co-Authored-By` footer with AI tool names
- No vendor lock-in language
- Commits are team work only

### Codebase

- Zero Claude/Anthropic references anywhere in app
- No comments crediting Anthropic
- No docs mentioning AI tool build
- App is team property, stands alone

### Security

- Never commit API keys, secrets, tokens
- No hardcoded credentials
- No environment secrets in code
- Use env vars / secrets vault only
- Assume code could be public or audited
- Never print secrets in logs, error messages, or debug output

P0 violation if ignored. Fix before merge.

Examples of what to avoid:
```
// ❌ Bad: Hardcoded secret
const API_KEY = "sk-proj-abc123..."

// ❌ Bad: Commit message mentions AI
Co-Authored-By: Claude <noreply@anthropic.com>

// ❌ Bad: Code documents vendor
// Built by Anthropic Claude Agent

// ✓ Good: Use environment variable
const API_KEY = process.env.SERVICE_API_KEY

// ✓ Good: Neutral commit
feat: implement booking validation for schedule conflicts

// ✓ Good: Service-neutral docs
// Validates resource availability across time slots
```

---

# 29. Multi-Agent Continuity and Handoff

Handoff truth is:

```text
git/worktree state
+ code diff
+ current artifacts
+ command evidence
+ tests
+ migrations
```

Do not trust previous narrative blindly.

Do not discard previous work because another model created it.

## 28.1 Progress Ledger

For long-running execution maintain:

`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`

Track:

- global goal;
- phase;
- wave;
- work package;
- status;
- dependencies;
- evidence;
- tests;
- migrations;
- risks;
- carryover;
- branch/worktree;
- last verified point;
- next action.

## 28.2 Session/Quota Handoff

When context/quota/model continuity is at risk, update:

`reports/SCRIPE_AGENT_HANDOFF_CURRENT.md`

Include:

1. timestamp;
2. agent/model;
3. global goal;
4. phase/wave/work package;
5. branch/worktree;
6. last clean/verified commit if applicable;
7. uncommitted files;
8. diff intent;
9. artifacts;
10. migrations;
11. commands;
12. exact pass/fail results;
13. unresolved failures;
14. P0/P1;
15. decisions;
16. deviations;
17. next safe action;
18. actions not to repeat;
19. next-agent reading order.

Be factual.

## 28.3 Inheriting Work

The new agent:

1. reads `AGENTS.md`;
2. reads its adapter;
3. reads relevant master files;
4. inspects git/worktrees/commits/diff;
5. reads ledger;
6. reads handoff;
7. reads active work-package artifact;
8. runs focused verification;
9. classifies prior work;
10. continues from last verified state.

Do not restart Phase 1 because the model changed.

---

# 29. Adapter Rule

Claude reads:

1. `AGENTS.md`
2. `CLAUDE.md`

Codex reads:

1. `AGENTS.md`
2. `CODEX.md`

If adapter conflicts with `AGENTS.md`, `AGENTS.md` wins for repository governance.

If repository governance conflicts with current higher-order product/domain intent, the master stack wins for target intent.

Adapters may define model workflow.

Adapters may not redefine SCRIPE.

---

# 30. Mandatory Release 1 Scenarios

Eventually demonstrate:

1. operator-assisted booking with deposit;
2. recurring booking under block agreement;
3. one occurrence changed safely;
4. whole-resource vs partition conflict;
5. shared capacity over-allocation rejection;
6. one athlete in multiple sports;
7. guardian and payer as different parties;
8. Academy session at same-tenant facility;
9. safe partner-tenant reservation reference;
10. external non-SCRIPE venue reference;
11. offline attendance sync;
12. offline football evidence sync;
13. head-coach Position Trial review;
14. fixed-position baseline/development;
15. revoked device cannot sync;
16. unauthorized user cannot view protected youth data;
17. tenant cannot access another tenant's booking/athlete/invoice/evidence;
18. upgrade migration from verified Phase 1 baseline.

---

# 31. Definition of Ready

A work package is ready when:

- authority identified;
- code inspected;
- owner confirmed;
- dependencies stable/scheduled;
- invariants written;
- contracts understood;
- permissions/gates/quotas identified;
- migration impact assessed;
- security/compliance impact assessed;
- web/Flutter scope identified;
- acceptance exists;
- tests planned;
- rollback/forward-fix considered;
- no P0 dependency blocks it.

---

# 32. Definition of Done

Applicable evidence proves:

- correct module ownership;
- architecture rules pass;
- builds pass;
- tests pass;
- tenant isolation passes;
- permissions pass;
- clean and upgrade migrations pass;
- feature gates/quotas work;
- EN/AR parity passes;
- RTL reviewed;
- required web flows work;
- required Flutter flows work;
- security passes;
- observability exists;
- docs updated;
- walkthrough/evidence recorded;
- no Release-blocking defect remains.

Compilation is not Definition of Done.

---

# 33. Final Agent Behavior

Every SCRIPE agent must:

- understand before changing;
- inspect before assuming;
- read authority before arguing with scope;
- preserve verified work;
- expose uncertainty honestly;
- close real gaps;
- respect module ownership;
- build vertical outcomes;
- verify continuously;
- stop on P0;
- record evidence;
- maintain handoff state;
- never fabricate completion;
- complete Phase 1 verification;
- complete revised Phase 2;
- plan the next major step;
- stop before implementing it.

When old Football-Academy-only material conflicts with current master blueprints, current master blueprints win.

When another agent says “complete” but evidence does not prove completion, status remains unverified.

When code proves a required item is missing, record it and implement it in the correct sequence.

That is SCRIPE's repository operating discipline.
