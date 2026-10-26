# SCRIPE Revised Phase 2 — Sports Operations Business & Product Kernel Super Plan

> **Document Role:** Authoritative execution plan for the next major delivery phase after the completed Phase 1 foundation refactor.
>
> **Status:** Execution-governing reference.
>
> **Replaces:** The former `phase2_business_kernel_plan.md` and any earlier Phase 2 plan that assumed Football Academy OS as the only first vertical or delayed booking, pricing, finance, and multi-sport foundations.
>
> **Depends on:**  
> `SCRIPE_Ultimate_Master_Blueprint.md`  
> `SCRIPE_Sports_Operations_OS_Release_1_Master_Execution_Blueprint.md`  
> `SCRIPE_Facility_Operations_and_Booking_MVP_Execution_Blueprint.md`  
> `SCRIPE_Multi_Sport_Academy_Operations_MVP_Execution_Blueprint.md`  
> `SCRIPE_Football_Intelligence_MVP_Execution_Blueprint.md`  
> `SCRIPE_Phase_1_As_Built_Completion_and_Carryover_Master_Report.md`
>
> **Core Principle:** Phase 2 is not a generic horizontal-module completion exercise. Phase 2 must produce the first production-capable SCRIPE Sports Operations OS release through validated vertical slices, while preserving strict module boundaries and the long-term horizontal platform model.

## 0.0.1 Roadmap and module reconciliation — 2026-07-16

This plan governs the **Sports Operations Release 1 execution track**. It does not cancel the complete horizontal platform roadmap.

Canonical corrections:
- `Party & Relationship Kernel` and `CRM` are separate modules.
- Wave 2A delivered/targets the Party kernel, not the full CRM sales platform.
- CRM remains a decided Horizontal Foundation module with two bounded areas: `CRM.PlatformSales` and `CRM.TenantCRM`.
- Legacy `PlatformLead`, `LeadActivity`, and CRM-semantic `LeadCommunicationLog` concerns migrate from Entitlements to `CRM.PlatformSales` when CRM is implemented.
- Tenant-created customer/commercial plan and price concerns migrate from Entitlements to Catalog & Pricing.
- Entitlements remains the owner of SCRIPE platform editions, packs, quotas, platform subscriptions, and platform-subscription billing state.
- Finance owns tenant-business money, not SCRIPE platform subscription entitlement truth.
- Documents and Workflow have minimum Release 1 slices pulled forward before their first dependent journey; their full horizontal foundations remain on the parallel completion track.

The complete reconciliation is defined in `SCRIPE_Module_Ownership_and_Roadmap_Reconciliation_2026-07-16.md`.

---

# 0. Executive Decision

Phase 2 is redefined as the integrated delivery phase that transforms the existing eight-module SCRIPE platform foundation into a usable, pilot-ready Sports Operations OS.

The old plan was structurally useful but strategically obsolete because it:
- treated Organization, HRMS, CustomFields, WorkManagement, and Analytics as a complete kernel that had to finish before product work;
- postponed Scheduling and Booking;
- postponed Catalog and Finance;
- shaped Sports Core around football terminology;
- assumed Football Academy OS as the first and dominant product boundary;
- lacked a first-class Party and Customer model;
- did not define Facility Operations as a Release 1 product;
- did not define an implementation sequence that joins backend, web, Flutter, data, security, migration, and pilot readiness.

This revised plan supersedes those assumptions.
## 0.1 Phase 2 Mission

Deliver a production-capable first release composed of:

1. **SCRIPE Venue**
   - Facility operations.
   - Resource scheduling.
   - Operator-assisted booking.
   - Recurrence and agreements.
   - Pricing and basic receivables.

2. **SCRIPE Academy**
   - Multi-sport academy operations.
   - Athletes, guardians, programs, enrollments, groups, sessions, attendance, and fees.
   - Internal, rented, and external venue support.

3. **SCRIPE Football Intelligence**
   - Football-specific coach intelligence.
   - Flutter coach workflows.
   - Evaluations, position trials, position fit, development plans, and offline synchronization.

4. **Shared SCRIPE Foundation**
   - Tenant, organization, people, staff, security, communication, integrations, media, entitlements, compliance, workflow, analytics, and extensibility slices needed by the first release.
## 0.2 Phase 2 Completion Definition

- The first release can be piloted by at least one facility operator and one multi-sport academy.
- The same tenant can activate Venue, Academy, and Football Intelligence packs without being forced into a rigid tenant type.
- Booking conflicts are prevented atomically at the server and persistence layers.
- Athletes can participate in more than one sport without duplicated person records.
- Training sessions can link to owned, rented, partner, or external venue reservations without collapsing booking and academy domains.
- Football Intelligence runs as a specialized pack over Academy and Sports Core.
- The web portal and Flutter coach app support the mandatory Release 1 workflows.
- All P0 issues and Release-blocking P1 carryovers from Phase 1 are closed.
- Security, tenant isolation, youth-data controls, migrations, observability, and rollback paths pass their release gates.
- No legacy plan or historical file can override this document or the higher-order blueprints.

# 1. Authority and Source-of-Truth Hierarchy

| Priority | Document | Authority |
| --- | --- | --- |
| 1 | SCRIPE Ultimate Master Blueprint | Long-term product, domain, business, platform, and architecture constitution. |
| 2 | Sports Operations OS Release 1 Master Execution Blueprint | Release 1 scope, launch outcomes, mandatory journeys, and release acceptance. |
| 3 | Specialized MVP Blueprints | Facility, Academy, and Football domain-level implementation truth. |
| 4 | Phase 1 As-Built Completion and Carryover Report | Evidence framework for implemented foundation status and remaining debt. |
| 5 | This Phase 2 Super Plan | Execution order, waves, work packages, gates, dependencies, and next-step sequencing. |
| 6 | Ultimate Implementation Master Plan | Engineering operating system and whole-program execution governance. |
| 7 | Historical plans | Context only; cannot override current decisions. |

## 1.1 Conflict Resolution Rules

- Higher-authority documents override lower-authority documents.
- As-built code evidence may reveal implementation reality but does not automatically redefine product intent.
- Any deliberate deviation from this plan requires a documented Architecture Decision Record or Product Decision Record.
- Legacy terms such as Football-only Sports Core, delayed booking, or public marketplace as a Release 1 requirement are superseded.
- No agent may interpret silence in an old file as permission to ignore an explicit rule in the current blueprint set.

# 2. Confirmed Current State

| Layer | Module | Known State | Phase 2 Interpretation |
| --- | --- | --- | --- |
| Core | Identity | Existing | Extend tenant context, scoped access, membership semantics, and actor references only where needed. |
| Core | Entitlements | Existing | Preserve platform subscriptions and add product-pack gates and quotas. |
| Core | Compliance | Existing | Extend classification, consent, retention, and youth-data controls. |
| Core | Plugins | Existing foundation | Do not make Release 1 dependent on plugin infrastructure. |
| Core | Marketplace | Existing foundation | Keep out of Release 1 product dependency. |
| Foundation | Communication | Implemented in Phase 1 | Audit, harden, and extend only for required Release 1 workflows. |
| Foundation | Integrations | Implemented in Phase 1 | Audit, harden, and extend for incoming webhooks, providers, and partner references. |
| Foundation | Media | Implemented in Phase 1 | Audit, harden, and extend for protected operational media. |
| Planned | Organization | Not yet production-ready | Build as a generalized enterprise structure, not only branches. |
| Planned | Party & Relationship Kernel | Missing | Introduce early because Booking and Academy require customers, guardians, payers, and partner organizations. |
| Planned | CRM | Separate horizontal module; not a 2A Party synonym | Preserve PlatformSales + TenantCRM ownership. Full sales pipeline is not an R1 launch blocker; extraction remains mandatory on the horizontal completion track. |
| Planned | HRMS | Missing | Build the staff business-profile slice required for operations. |
| Planned | Resource Scheduling & Booking | Missing | Move into the core of Phase 2. |
| Planned | Catalog & Pricing | Missing | Build Release 1 operational slice early. |
| Planned | Finance | Missing | Build receivables, payment, and receipt slice early. |
| Planned | Documents | Minimal R1 slice not yet explicit in the old wave table | Pull forward before the first R1 workflow requiring governed contract/receipt/verification document lifecycle. |
| Planned | Workflow | Minimal R1 slice not yet explicit in the old wave table | Pull forward before the first reusable approval/override workflow dependency. |
| Planned | Academy Operations | Missing | Build multi-sport from day one. |
| Planned | Football Intelligence | Missing | Build as specialized pack after academy and session foundations. |

## 2.1 Phase 1 Closure Rule

Phase 1 is administratively complete, but Phase 2 cannot assume every planned Phase 1 capability is verified complete.

Before Wave 2A implementation begins, the agent must:
1. inspect the codebase;
2. execute the evidence protocol from the Phase 1 As-Built report;
3. produce the actual findings and carryover backlog;
4. close all P0 findings;
5. schedule Release-blocking P1 work before the first dependent consumer;
6. avoid rebuilding completed Phase 1 work.
# 3. Revised Phase 2 Structure

| Wave | Name | Primary Outcome | Blocks |
| --- | --- | --- | --- |
| 2A | Foundation Closure & Operating Model | Verified foundation and stable tenant/organization/party/access contracts. | Everything. |
| 2B | Resource Commerce & Facility Operations | Usable facility, resources, availability, booking, pricing, and basic finance. | Venue pilot and Academy venue linkage. |
| 2C | Multi-Sport Academy Operations | Usable athlete, program, enrollment, group, session, attendance, and academy-fee workflows. | Academy pilot and Football Intelligence. |
| 2D | Football Intelligence | Usable football coach intelligence and offline Flutter workflows. | Football pilot. |
| 2E | Integration, Migration, Pilot & Release Hardening | Security, performance, migration, observability, pilots, and Release 1 go-live readiness. | Release. |

```text
Phase 1 As-Built Audit
        ↓
Phase 2A — Foundation Closure & Operating Model
        ↓
Phase 2B — Facility Resource Commerce & Booking
        ↓
Phase 2C — Multi-Sport Academy Operations
        ↓
Phase 2D — Football Intelligence
        ↓
Phase 2E — Pilot, Hardening & Release
```

# 4. Universal Engineering Rules

| Rule | Requirement |
| --- | --- |
| Module ownership | Every aggregate has exactly one authoritative owning module. |
| Cross-module data | Use IDs, neutral contracts, events, and read models. No cross-module EF navigation. |
| Database | Each module has its own DbContext and migrations. Single database now, multi-database ready. |
| Tenant isolation | Tenant scope is mandatory on every tenant-owned aggregate and query path. |
| Concurrency | Business-critical reservations and financial state transitions require explicit concurrency controls. |
| Identity separation | Identity actors, Party persons, StaffMember, Athlete, Guardian, Booker, and Payer are distinct concepts. |
| Feature gating | Every paid or packaged capability is gated through Entitlements. |
| Permissions | Every privileged endpoint and screen has backend and frontend permission parity. |
| Audit | Sensitive reads and writes emit compliance-grade audit events where required. |
| Localization | Arabic and English are mandatory; RTL must be verified, not assumed. |
| Offline | Flutter write flows require idempotent envelopes and visible sync/conflict state. |
| APIs | Commands are explicit; critical transitions are not generic CRUD patches. |
| Testing | Unit, integration, tenant isolation, permission, migration, and end-to-end coverage are required. |
| Observability | Every critical command, job, integration, and conflict path is traceable. |
| Documentation | Code-facing docs and decision records are updated in the same delivery slice. |

# 5. Phase 2A — Foundation Closure & Operating Model

## 5.1 Objectives

Phase 2A establishes the shared model required by all product tracks. It closes foundation debt, defines the operating structure, and prevents later modules from inventing incompatible meanings for people, organizations, sites, customers, staff, permissions, and tenant boundaries.
## 5.2 Workstreams

| ID | Workstream | Outcome |
| --- | --- | --- |
| 2A-01 | Phase 1 Evidence Audit | Verified as-built state and approved carryover backlog. |
| 2A-02 | Identity Context Extensions | Stable multi-tenant actor context and scoped authorization contracts. |
| 2A-03 | Organization Core | Enterprise hierarchy, legal entities, business units, branches, sites, departments, and teams. |
| 2A-04 | Party & Relationship Kernel | Individual and organization parties, contacts, guardians, payers, customers, and partner roles. |
| 2A-05 | HRMS Core | Staff business profiles, employment, assignment, competency, and availability references. |
| 2A-06 | Entitlements Packs | Venue, Academy, Football Intelligence pack gates and quotas. |
| 2A-07 | Compliance Extensions | Youth data, sensitive notes, cross-tenant sharing, retention, and consent controls. |
| 2A-08 | Reference & Entity-Type Registry | Stable cross-module entity keys and validation contracts. |
| 2A-09 | CustomFields Minimum Slice | Secure tenant-configurable extensions required by Release 1. |
| 2A-10 | WorkManagement Minimum Slice | Tasks, notes, comments, assignments, and activity streams required by Release 1. |
| 2A-11 | Analytics Event Foundation | Metric-event contracts and initial operational projections. |

### 2A-01 — Phase 1 Evidence Audit and Carryover Closure

**Goal:** Convert the administrative statement that Phase 1 is complete into verified engineering evidence and an approved carryover backlog.
#### Scope

- Audit Communication, Integrations, Media, Identity extraction, Entitlements fences, frontend migration, migrations, permissions, feature gates, quotas, CLI generators, tests, docs, and observability.
- Classify every item using the evidence and completion statuses defined in the Phase 1 report.
- Create one carryover work package for every incomplete Release-relevant capability.
- Close P0 defects before any new module implementation.
- Order P1 work before the first dependent Phase 2 consumer.

#### Out of Scope

- Rebuilding verified-complete Phase 1 capabilities.
- Treating future product extensions as Phase 1 defects.
- Changing product scope without a decision record.

#### Primary Aggregates / Contracts

- Phase1Finding
- CarryoverWorkPackage
- EvidenceRecord
- ArchitectureDeviationRecord

#### Mandatory Commands

- RecordFinding
- ApproveCarryover
- CloseFinding
- SupersedeHistoricalItem

#### Mandatory Queries

- GetPhase1AuditSummary
- GetFindingsByPriority
- GetCarryoverDependencyMap

#### Integration Events

- Phase1FindingRecorded
- CarryoverApproved
- CarryoverClosed

#### Permissions

- architecture.audit.view
- architecture.audit.manage
- architecture.carryover.approve

#### Verification

- Run backend and frontend builds.
- Run module and architecture checks.
- Run identity communication regression tests.
- Validate provider migrations on clean and upgrade paths.
- Verify permission parity and secret handling.

#### Exit Criteria

- No unresolved P0 findings.
- All Release-blocking P1 items have owners and sequence positions.
- The current eight-module inventory is verified.
- The approved carryover backlog is attached to the implementation plan.

### 2A-02 — Identity Context and Scoped Authorization Extensions

**Goal:** Provide a stable actor and tenant context for facility, academy, staff, and mobile operations.
#### Scope

- Multi-tenant memberships and active tenant context.
- Branch, site, business-unit, resource, and roster scope claims or policy resolution.
- Stable actor references for Admin/User without coupling business profiles to Identity.
- Device and session controls for Flutter coach use.
- Permission evaluation contracts consumable by business modules.

#### Out of Scope

- Storing customer, athlete, guardian, or staff business data in Identity.
- Hardcoding Venue or Academy as tenant types.
- Embedding business-specific roles into core authentication entities.

#### Primary Aggregates / Contracts

- TenantMembership
- ActiveTenantContext
- ActorRef
- ScopeGrant
- DeviceRegistration

#### Mandatory Commands

- SwitchTenantContext
- GrantScopedAccess
- RevokeScopedAccess
- RegisterDevice
- RevokeDevice

#### Mandatory Queries

- GetActorContext
- GetEffectiveScopes
- GetTenantMemberships
- GetRegisteredDevices

#### Integration Events

- TenantContextSwitched
- ScopedAccessGranted
- ScopedAccessRevoked
- DeviceRevoked

#### Permissions

- identity.context.switch
- identity.scopes.view
- identity.scopes.manage
- identity.devices.manage

#### Verification

- Cross-tenant authorization tests.
- Branch/site/resource scope tests.
- Revoked-device access tests.
- Role/permission regression tests.

#### Exit Criteria

- No business-profile duplication in Identity.
- Every Phase 2 API can resolve tenant and actor context.
- Scoped access rules are testable and auditable.

### 2A-03 — Organization Core

**Goal:** Model enterprise operating structure without overloading Branch or Tenant.
#### Scope

- Legal entities, business units, branches, sites, departments, teams, and reporting relationships.
- Hierarchy and effective-dating rules.
- Organization-level branding and operating context references.
- Location/timezone references consumable by Facility and Academy.
- Branch and site scope resolution.

#### Out of Scope

- Facility resources and booking calendars.
- Sports groups or squads.
- Customer organizations.
- Tenant billing.

#### Primary Aggregates / Contracts

- LegalEntity
- BusinessUnit
- Branch
- Site
- Department
- Team
- OrganizationHierarchyNode
- OrganizationScopeRef

#### Mandatory Commands

- CreateLegalEntity
- CreateBusinessUnit
- CreateBranch
- CreateSite
- MoveHierarchyNode
- ArchiveOrganizationNode

#### Mandatory Queries

- GetOrganizationTree
- GetBranches
- GetSites
- ResolveOrganizationScope

#### Integration Events

- OrganizationNodeCreated
- OrganizationNodeMoved
- SiteCreated
- OrganizationNodeArchived

#### Permissions

- organization.view
- organization.manage
- organization.hierarchy.manage
- organization.sites.manage

#### Verification

- Hierarchy-cycle prevention.
- Tenant isolation.
- Effective-date overlap rules.
- Scope-resolution tests.

#### Exit Criteria

- Facility can reference valid Site and organization scope.
- Academy can reference Branch/Site without creating duplicate organization data.
- Branch is not used as a substitute for every organizational concept.

### 2A-04 — Party and Relationship Kernel

**Goal:** Provide the shared people and organization model required by customers, bookers, payers, guardians, athletes, and partners.
#### Scope

- PartyPerson and PartyOrganization.
- Addresses, contact points, communication preferences, and relationship roles.
- Customer, Booker, Payer, Guardian, Emergency Contact, Partner, Vendor, and Academy/Club organization roles.
- Duplicate detection and merge-review architecture.
- Identity linkage as optional references only.

#### Out of Scope

- Sales pipelines and opportunities.
- Athlete sport participation.
- Employment and staff records.
- Authentication.

#### Primary Aggregates / Contracts

- Party
- PartyPerson
- PartyOrganization
- PartyRole
- PartyRelationship
- ContactPoint
- Address
- MergeCandidate

#### Mandatory Commands

- CreatePartyPerson
- CreatePartyOrganization
- AssignPartyRole
- CreateRelationship
- MergeParties
- LinkIdentity

#### Mandatory Queries

- SearchParties
- GetPartyProfile
- GetPartyRelationships
- FindDuplicateCandidates

#### Integration Events

- PartyCreated
- PartyRoleAssigned
- PartyRelationshipCreated
- PartiesMerged

#### Permissions

- party.view
- party.create
- party.update
- party.merge
- party.sensitive.view

#### Verification

- Duplicate matching tests.
- Relationship-cycle and date tests.
- Minor/guardian security tests.
- Identity linkage separation tests.

#### Exit Criteria

- Facility Booking can identify customer, booker, and payer independently.
- Academy can identify athlete-related guardians and payers without creating login accounts.
- Partner organizations can be represented without cross-tenant ownership confusion.

### 2A-05 — HRMS Core

**Goal:** Represent staff and employment separately from login identities and sports profiles.
#### Scope

- StaffMember, employment records, assignments, competencies, qualifications, certifications, availability references, and staff documents.
- Link to Identity Admin/User through IDs only.
- Effective-dated branch/site/department assignments.
- Operational availability contract for Scheduling.
- Coach specialization references consumed by Sports Core.

#### Out of Scope

- Payroll.
- Recruitment.
- Full performance management.
- Football-specific coaching profile.

#### Primary Aggregates / Contracts

- StaffMember
- EmploymentRecord
- StaffAssignment
- StaffCompetency
- Qualification
- Certification
- StaffAvailability

#### Mandatory Commands

- CreateStaffMember
- LinkStaffIdentity
- AssignStaff
- RecordQualification
- UpdateAvailability
- TerminateEmployment

#### Mandatory Queries

- GetStaffProfile
- SearchStaff
- GetStaffAssignments
- GetStaffAvailability

#### Integration Events

- StaffCreated
- StaffAssigned
- StaffAvailabilityChanged
- EmploymentTerminated

#### Permissions

- hrms.staff.view
- hrms.staff.manage
- hrms.assignments.manage
- hrms.sensitive.view

#### Verification

- No cross-module foreign keys to Identity or Organization.
- Effective assignment overlap tests.
- Availability contract tests.
- Sensitive-field masking tests.

#### Exit Criteria

- Facility can reference operational staff.
- Academy can create CoachSportProfile using StaffMemberId.
- Scheduling can consume availability without HRMS owning bookings.

## 5.3 Phase 2A Entry Criteria

- All required blueprint files are available to the agent.
- The Phase 1 As-Built audit process is approved.
- The codebase builds sufficiently to begin evidence collection.
- No known unresolved data-loss or tenant-leakage incident is ignored.

## 5.4 Phase 2A Exit Gate

- Phase 1 P0 findings are closed.
- The Organization, Party, HRMS, actor-context, and entitlement contracts are stable.
- Every future aggregate can reference a stable tenant, organization scope, party, actor, and staff model.
- Required migrations build and upgrade successfully.
- Permission and feature-gate catalogs are registered.
- The agent produces an architecture walkthrough and evidence report before entering Phase 2B.


## 5.5 Horizontal Foundation Completion Track

The Sports Operations waves are not the complete SCRIPE platform roadmap. The following horizontal track remains active:

| ID | Horizontal Completion Package | Outcome | Release 1 blocker? |
| --- | --- | --- | --- |
| H1 | CRM Foundation | `CRM.PlatformSales` migration from Entitlements plus `CRM.TenantCRM` leads/opportunities/pipeline/activity foundation over Party references | No for initial Venue/Academy launch; mandatory platform roadmap commitment |
| H2 | Documents Full Foundation | Full document lifecycle, requirements, verification, expiry, signatures/approval references over Media | Only the minimal R1 slice is a blocker where a concrete journey depends on it |
| H3 | Workflow Full Foundation | Reusable workflow definitions/versions/executions beyond the minimal R1 approval slice | Only minimal required approvals are R1 blockers |
| H4 | Inventory & Equipment | Stock/assets/equipment/maintenance/consumables | Deferred from R1 unless validated |
| H5 | ServiceManagement | Cases/requests/queues/SLA/resolution | Deferred from R1 unless validated |

Recommended sequencing for a single execution stream: complete 2B and 2C product workflows, then execute H1 CRM before final platform-foundation closure; H1 may run in parallel after 2B if separate engineering capacity exists. Documents/Workflow minimum slices are pulled forward just-in-time before their first dependent R1 workflow.

### H1 CRM migration lock

When H1 executes:
- move `PlatformLead` and `LeadActivity` from Entitlements to `CRM.PlatformSales`;
- move CRM-semantic lead communication timeline ownership to CRM while preserving Communication as delivery truth;
- implement TenantCRM leads/opportunities/pipelines/activities without duplicating Party people/organizations;
- do not migrate platform subscriptions, editions, feature gates, or quotas out of Entitlements.


# 6. Phase 2B — Resource Commerce and Facility Operations

## 6.1 Objectives

Build the complete operator-assisted venue workflow from resource setup through availability, booking, price calculation, invoice/payment capture, check-in, completion, cancellation, and utilization reporting.

The release must not depend on public discovery or a consumer marketplace.
| ID | Work Package | Outcome |
| --- | --- | --- |
| 2B-00A | Documents Minimum R1 Slice | Governed business-document metadata/version/requirement/verification lifecycle over Media, implemented before the first dependent R1 journey. |
| 2B-00B | Workflow Core Minimum R1 Slice | Reusable approval/override execution only for concrete Release 1 needs; no visual builder. |
| 2B-01 | Facility Topology | Sites, facilities, resource profiles, amenities, operational policies, and status. |
| 2B-02 | Resource Composition | Exclusive, shared-capacity, partitioned, named-unit, composite, and pooled resources. |
| 2B-03 | Availability and Calendars | Working windows, exceptions, blackouts, maintenance, holidays, and timezone handling. |
| 2B-04 | Reservation Core | Holds, requests, reservations, occurrences, state transitions, and audit. |
| 2B-05 | Atomic Conflict Engine | Server-side and persistence-backed prevention of overlapping or over-capacity allocations. |
| 2B-06 | Recurrence and Series | Reservation series, rolling horizon, exceptions, rescheduling, and regeneration. |
| 2B-07 | Block Booking Agreements | Commercial agreement terms separated from generated reservations. |
| 2B-08 | Catalog and Pricing Slice | Offerings, price books, pricing rules, customer rates, discounts, taxes, and immutable price snapshots. |
| 2B-09 | Finance Slice | Invoices, deposits, payments, receipts, refunds/credits readiness, and receivable status. |
| 2B-10 | Check-In and Operations | Check-in, completion, no-show, incident, damage, and closure impact handling. |
| 2B-11 | Facility Web Portal | Resource administration, booking calendar, customer booking, payments, operations, and reports. |
| 2B-12 | Facility Analytics | Utilization, occupancy, revenue, cancellation, no-show, and agreement performance. |

### 2B-01 — Facility Topology

**Required Outcome:** Sites, facilities, resource profiles, amenities, operational policies, and status.
#### Mandatory Delivery

- Venue/Site and Facility management.
- Facility status and operating policies.
- Resource profile linkage.
- Amenities and operational metadata.
- Archive and restoration rules.

#### Acceptance Rules

- Every write is tenant-scoped and permission-checked.
- Every critical state transition has explicit validation and audit.
- Cross-module references are IDs/contracts only.
- Frontend behavior matches backend state and permission rules.
- Migration, concurrency, and tenant-isolation tests pass.
- Release 1 mandatory journeys are demonstrable end to end.

### 2B-02 — Resource Composition

**Required Outcome:** Exclusive, shared-capacity, partitioned, named-unit, composite, and pooled resources.
#### Mandatory Delivery

- Parent/child resource graph.
- Whole-resource versus partition exclusivity.
- Shared-capacity ledgers.
- Named lanes/courts/rooms.
- Composite dependencies and alternative pools.

#### Acceptance Rules

- Every write is tenant-scoped and permission-checked.
- Every critical state transition has explicit validation and audit.
- Cross-module references are IDs/contracts only.
- Frontend behavior matches backend state and permission rules.
- Migration, concurrency, and tenant-isolation tests pass.
- Release 1 mandatory journeys are demonstrable end to end.

### 2B-03 — Availability and Calendars

**Required Outcome:** Working windows, exceptions, blackouts, maintenance, holidays, and timezone handling.
#### Mandatory Delivery

- Recurring availability windows.
- Date-specific exceptions.
- Maintenance and blackout periods.
- Timezone and DST-safe boundaries.
- Effective-dated calendars.

#### Acceptance Rules

- Every write is tenant-scoped and permission-checked.
- Every critical state transition has explicit validation and audit.
- Cross-module references are IDs/contracts only.
- Frontend behavior matches backend state and permission rules.
- Migration, concurrency, and tenant-isolation tests pass.
- Release 1 mandatory journeys are demonstrable end to end.

### 2B-04 — Reservation Core

**Required Outcome:** Holds, requests, reservations, occurrences, state transitions, and audit.
#### Mandatory Delivery

- Draft, Requested, Held, PendingApproval, Confirmed, CheckedIn, Completed, Cancelled, Rejected, Expired, NoShow.
- Status history.
- Booker, customer, payer, resource, time, and price references.
- Idempotent creation.
- Explicit cancellation and reschedule policies.

#### Acceptance Rules

- Every write is tenant-scoped and permission-checked.
- Every critical state transition has explicit validation and audit.
- Cross-module references are IDs/contracts only.
- Frontend behavior matches backend state and permission rules.
- Migration, concurrency, and tenant-isolation tests pass.
- Release 1 mandatory journeys are demonstrable end to end.

### 2B-05 — Atomic Conflict Engine

**Required Outcome:** Server-side and persistence-backed prevention of overlapping or over-capacity allocations.
#### Mandatory Delivery

- Serializable or equivalent safe allocation path.
- Database-backed overlap/capacity constraints.
- Whole/partition conflict validation.
- Retry handling.
- Load and race-condition tests.

#### Acceptance Rules

- Every write is tenant-scoped and permission-checked.
- Every critical state transition has explicit validation and audit.
- Cross-module references are IDs/contracts only.
- Frontend behavior matches backend state and permission rules.
- Migration, concurrency, and tenant-isolation tests pass.
- Release 1 mandatory journeys are demonstrable end to end.

### 2B-06 — Recurrence and Series

**Required Outcome:** Reservation series, rolling horizon, exceptions, rescheduling, and regeneration.
#### Mandatory Delivery

- RRULE or equivalent recurrence contract.
- Rolling occurrence horizon.
- Exception dates.
- Single occurrence versus future-series edits.
- Deterministic regeneration.

#### Acceptance Rules

- Every write is tenant-scoped and permission-checked.
- Every critical state transition has explicit validation and audit.
- Cross-module references are IDs/contracts only.
- Frontend behavior matches backend state and permission rules.
- Migration, concurrency, and tenant-isolation tests pass.
- Release 1 mandatory journeys are demonstrable end to end.

### 2B-07 — Block Booking Agreements

**Required Outcome:** Commercial agreement terms separated from generated reservations.
#### Mandatory Delivery

- Commercial agreement header and versions.
- Rate and entitlement references.
- Effective dates.
- Renewal and termination.
- Separation from ReservationSeries.

#### Acceptance Rules

- Every write is tenant-scoped and permission-checked.
- Every critical state transition has explicit validation and audit.
- Cross-module references are IDs/contracts only.
- Frontend behavior matches backend state and permission rules.
- Migration, concurrency, and tenant-isolation tests pass.
- Release 1 mandatory journeys are demonstrable end to end.

### 2B-08 — Catalog and Pricing Slice

**Required Outcome:** Offerings, price books, pricing rules, customer rates, discounts, taxes, and immutable price snapshots.
#### Mandatory Delivery

- Catalog items and rental offerings.
- PriceBook and PricingRule.
- CustomerAgreementRate.
- Tax and discount rules.
- Immutable PriceSnapshot attached to booking.

#### Acceptance Rules

- Every write is tenant-scoped and permission-checked.
- Every critical state transition has explicit validation and audit.
- Cross-module references are IDs/contracts only.
- Frontend behavior matches backend state and permission rules.
- Migration, concurrency, and tenant-isolation tests pass.
- Release 1 mandatory journeys are demonstrable end to end.

### 2B-09 — Finance Slice

**Required Outcome:** Invoices, deposits, payments, receipts, refunds/credits readiness, and receivable status.
#### Mandatory Delivery

- CustomerInvoice and lines.
- Payment and receipt.
- Deposit and balance.
- Manual payment first.
- Refund and credit-note readiness.
- No silent coupling between booking and payment states.

#### Acceptance Rules

- Every write is tenant-scoped and permission-checked.
- Every critical state transition has explicit validation and audit.
- Cross-module references are IDs/contracts only.
- Frontend behavior matches backend state and permission rules.
- Migration, concurrency, and tenant-isolation tests pass.
- Release 1 mandatory journeys are demonstrable end to end.

### 2B-10 — Check-In and Operations

**Required Outcome:** Check-in, completion, no-show, incident, damage, and closure impact handling.
#### Mandatory Delivery

- Check-in record.
- No-show decision.
- Completion.
- Incident/damage record.
- Closure impact workflow.
- Operational notes and attachments.

#### Acceptance Rules

- Every write is tenant-scoped and permission-checked.
- Every critical state transition has explicit validation and audit.
- Cross-module references are IDs/contracts only.
- Frontend behavior matches backend state and permission rules.
- Migration, concurrency, and tenant-isolation tests pass.
- Release 1 mandatory journeys are demonstrable end to end.

### 2B-11 — Facility Web Portal

**Required Outcome:** Resource administration, booking calendar, customer booking, payments, operations, and reports.
#### Mandatory Delivery

- Facility setup.
- Resource tree.
- Calendar and timeline.
- Booking creation and detail.
- Agreement management.
- Payment capture.
- Check-in desk.
- Responsive EN/AR RTL.

#### Acceptance Rules

- Every write is tenant-scoped and permission-checked.
- Every critical state transition has explicit validation and audit.
- Cross-module references are IDs/contracts only.
- Frontend behavior matches backend state and permission rules.
- Migration, concurrency, and tenant-isolation tests pass.
- Release 1 mandatory journeys are demonstrable end to end.

### 2B-12 — Facility Analytics

**Required Outcome:** Utilization, occupancy, revenue, cancellation, no-show, and agreement performance.
#### Mandatory Delivery

- Utilization projection.
- Capacity usage.
- Revenue and receivable projections.
- Cancellation/no-show metrics.
- Agreement utilization.
- Permission-aware exports.

#### Acceptance Rules

- Every write is tenant-scoped and permission-checked.
- Every critical state transition has explicit validation and audit.
- Cross-module references are IDs/contracts only.
- Frontend behavior matches backend state and permission rules.
- Migration, concurrency, and tenant-isolation tests pass.
- Release 1 mandatory journeys are demonstrable end to end.

## 6.2 Phase 2B Exit Gate

- A facility operator can configure sites, facilities, and resources.
- A staff member can create one-off and recurring bookings for individuals and organizations.
- Whole-resource and partition conflicts are prevented atomically.
- Price calculation and immutable booking price snapshots work.
- Invoices, deposits, manual payments, and receipts work.
- Check-in, completion, cancellation, no-show, and closure impact workflows work.
- Operational dashboards and audit trails are available.
- Load and concurrency tests pass at the defined Release 1 target.

# 7. Phase 2C — Multi-Sport Academy Operations

## 7.1 Objectives

Build a sport-neutral academy operating system that can manage athletes, guardians, payers, programs, offerings, enrollments, groups, sessions, attendance, fees, and venue linkage before Football Intelligence is introduced.
| ID | Work Package | Outcome |
| --- | --- | --- |
| 2C-01 | Sports and Discipline Registry | Sport-neutral taxonomy and discipline support. |
| 2C-02 | Athlete Profile and Participation | One athlete profile with multiple sport participations. |
| 2C-03 | Guardian, Payer, and Safeguarding Relationships | Effective-dated minor and financial relationships. |
| 2C-04 | Programs and Program Offerings | Reusable programs and concrete seasonal/site offerings. |
| 2C-05 | Enrollment Lifecycle | Eligibility, trial, payment, activation, pause, transfer, withdrawal, and completion. |
| 2C-06 | Training Groups and Rosters | Operational cohorts, membership history, coaches, and capacity. |
| 2C-07 | Sessions and Venue Linkage | Training sessions with owned, partner, rented, or external locations. |
| 2C-08 | Attendance | Bulk, corrected, locked, mobile-capable attendance. |
| 2C-09 | Academy Fees | Program fees, installments, discounts, waivers, and receivable linkage. |
| 2C-10 | Generic Assessments and Development | Sport-neutral metrics, templates, observations, and plans. |
| 2C-11 | Academy Web Portal | All mandatory academy administration workflows. |
| 2C-12 | Shared Mobile Foundation | Today, sessions, rosters, attendance, notes, and sync foundation. |
| 2C-13 | Academy Analytics | Enrollment, capacity, retention, attendance, coach workload, and fees. |

### 2C-01 — Sports and Discipline Registry

**Required Outcome:** Sport-neutral taxonomy and discipline support.
#### Mandatory Rules

- Sport Core is not football-specific.
- Disciplines are versioned and tenant-configurable where permitted.
- Football-specific positions remain outside this package.

#### Acceptance

- Tenant isolation and role scope are verified.
- Business state transitions are covered by tests.
- Required web or mobile screens are complete.
- Events and analytics projections are emitted.
- Migration and rollback paths exist.
- The workflow is demonstrated in at least one mandatory Release 1 scenario.

### 2C-02 — Athlete Profile and Participation

**Required Outcome:** One athlete profile with multiple sport participations.
#### Mandatory Rules

- Athlete is not Identity User.
- One athlete may participate in multiple sports.
- Participation status and sport-specific profile are separate from the person record.

#### Acceptance

- Tenant isolation and role scope are verified.
- Business state transitions are covered by tests.
- Required web or mobile screens are complete.
- Events and analytics projections are emitted.
- Migration and rollback paths exist.
- The workflow is demonstrated in at least one mandatory Release 1 scenario.

### 2C-03 — Guardian, Payer, and Safeguarding Relationships

**Required Outcome:** Effective-dated minor and financial relationships.
#### Mandatory Rules

- Guardian, payer, emergency contact, and authorized pickup are distinct roles.
- No automatic login account is created.
- Sensitive/legal restrictions are field-masked and audited.

#### Acceptance

- Tenant isolation and role scope are verified.
- Business state transitions are covered by tests.
- Required web or mobile screens are complete.
- Events and analytics projections are emitted.
- Migration and rollback paths exist.
- The workflow is demonstrated in at least one mandatory Release 1 scenario.

### 2C-04 — Programs and Program Offerings

**Required Outcome:** Reusable programs and concrete seasonal/site offerings.
#### Mandatory Rules

- Program is reusable.
- ProgramOffering is a concrete intake.
- Capacity, season, branch, site, eligibility, and fee references are explicit.

#### Acceptance

- Tenant isolation and role scope are verified.
- Business state transitions are covered by tests.
- Required web or mobile screens are complete.
- Events and analytics projections are emitted.
- Migration and rollback paths exist.
- The workflow is demonstrated in at least one mandatory Release 1 scenario.

### 2C-05 — Enrollment Lifecycle

**Required Outcome:** Eligibility, trial, payment, activation, pause, transfer, withdrawal, and completion.
#### Mandatory Rules

- Enrollment state is distinct from payment state.
- Eligibility and capacity checks are explicit.
- Status history and reason codes are immutable.

#### Acceptance

- Tenant isolation and role scope are verified.
- Business state transitions are covered by tests.
- Required web or mobile screens are complete.
- Events and analytics projections are emitted.
- Migration and rollback paths exist.
- The workflow is demonstrated in at least one mandatory Release 1 scenario.

### 2C-06 — Training Groups and Rosters

**Required Outcome:** Operational cohorts, membership history, coaches, and capacity.
#### Mandatory Rules

- TrainingGroup is generic.
- Roster membership is effective-dated.
- Coach assignments reference Staff/Coach profiles without cross-module foreign keys.

#### Acceptance

- Tenant isolation and role scope are verified.
- Business state transitions are covered by tests.
- Required web or mobile screens are complete.
- Events and analytics projections are emitted.
- Migration and rollback paths exist.
- The workflow is demonstrated in at least one mandatory Release 1 scenario.

### 2C-07 — Sessions and Venue Linkage

**Required Outcome:** Training sessions with owned, partner, rented, or external locations.
#### Mandatory Rules

- TrainingSession is not ReservationOccurrence.
- Links to reservations are references.
- External venues never claim live availability.

#### Acceptance

- Tenant isolation and role scope are verified.
- Business state transitions are covered by tests.
- Required web or mobile screens are complete.
- Events and analytics projections are emitted.
- Migration and rollback paths exist.
- The workflow is demonstrated in at least one mandatory Release 1 scenario.

### 2C-08 — Attendance

**Required Outcome:** Bulk, corrected, locked, mobile-capable attendance.
#### Mandatory Rules

- Attendance writes are idempotent.
- Corrections are auditable.
- Locked sessions require explicit reopen permission.
- Offline conflicts are visible.

#### Acceptance

- Tenant isolation and role scope are verified.
- Business state transitions are covered by tests.
- Required web or mobile screens are complete.
- Events and analytics projections are emitted.
- Migration and rollback paths exist.
- The workflow is demonstrated in at least one mandatory Release 1 scenario.

### 2C-09 — Academy Fees

**Required Outcome:** Program fees, installments, discounts, waivers, and receivable linkage.
#### Mandatory Rules

- Finance owns invoices and payments.
- Academy owns enrollment eligibility and operational holds.
- Scholarships and waivers are auditable pricing decisions.

#### Acceptance

- Tenant isolation and role scope are verified.
- Business state transitions are covered by tests.
- Required web or mobile screens are complete.
- Events and analytics projections are emitted.
- Migration and rollback paths exist.
- The workflow is demonstrated in at least one mandatory Release 1 scenario.

### 2C-10 — Generic Assessments and Development

**Required Outcome:** Sport-neutral metrics, templates, observations, and plans.
#### Mandatory Rules

- Generic metrics work for all sports.
- Football-specific fit and position trial remain in Football Intelligence.
- Template versions are immutable after publication.

#### Acceptance

- Tenant isolation and role scope are verified.
- Business state transitions are covered by tests.
- Required web or mobile screens are complete.
- Events and analytics projections are emitted.
- Migration and rollback paths exist.
- The workflow is demonstrated in at least one mandatory Release 1 scenario.

### 2C-11 — Academy Web Portal

**Required Outcome:** All mandatory academy administration workflows.
#### Mandatory Rules

- EN/AR and RTL are mandatory.
- Sensitive minor data is hidden unless explicitly permitted.
- Empty, loading, conflict, and failure states are designed.

#### Acceptance

- Tenant isolation and role scope are verified.
- Business state transitions are covered by tests.
- Required web or mobile screens are complete.
- Events and analytics projections are emitted.
- Migration and rollback paths exist.
- The workflow is demonstrated in at least one mandatory Release 1 scenario.

### 2C-12 — Shared Mobile Foundation

**Required Outcome:** Today, sessions, rosters, attendance, notes, and sync foundation.
#### Mandatory Rules

- Encrypted local storage.
- Device registration.
- Bootstrap by assigned scope.
- Idempotent sync queue.
- Visible conflict handling.

#### Acceptance

- Tenant isolation and role scope are verified.
- Business state transitions are covered by tests.
- Required web or mobile screens are complete.
- Events and analytics projections are emitted.
- Migration and rollback paths exist.
- The workflow is demonstrated in at least one mandatory Release 1 scenario.

### 2C-13 — Academy Analytics

**Required Outcome:** Enrollment, capacity, retention, attendance, coach workload, and fees.
#### Mandatory Rules

- Permission-aware aggregates.
- Branch/site/sport/program filters.
- No unrestricted sensitive export.
- Operational metrics come from projections/events.

#### Acceptance

- Tenant isolation and role scope are verified.
- Business state transitions are covered by tests.
- Required web or mobile screens are complete.
- Events and analytics projections are emitted.
- Migration and rollback paths exist.
- The workflow is demonstrated in at least one mandatory Release 1 scenario.

## 7.2 Phase 2C Exit Gate

- An academy can operate more than one sport.
- A single athlete can be enrolled in multiple sports without duplicate person data.
- Programs, offerings, enrollments, groups, sessions, and attendance work end to end.
- Guardians, payers, and safeguarding relationships are secure and auditable.
- Owned, partner, and external venue scenarios work.
- Academy fees and receivables are visible without duplicating Finance truth.
- Shared mobile attendance and sync foundation works.
- The platform is ready for Football Intelligence to consume academy and session data.

# 8. Phase 2D — Football Intelligence

## 8.1 Objectives

Deliver the specialized football intelligence pack and Flutter coach workflows without contaminating the sport-neutral academy core.
| ID | Work Package |
| --- | --- |
| 2D-01 | Football Profile and Position Taxonomy |
| 2D-02 | Formations, Pitch Zones, and Pitch Builder |
| 2D-03 | Football Metric Library and Template Versions |
| 2D-04 | Quick and Detailed Evaluations |
| 2D-05 | Position Trial Evidence Model |
| 2D-06 | Scoring, Confidence, and Explainability |
| 2D-07 | Head Coach Review and Overrides |
| 2D-08 | Fixed Position Baseline and Development |
| 2D-09 | Flutter Coach App |
| 2D-10 | Offline Sync and Device Security |
| 2D-11 | Football Reports and Analytics |
| 2D-12 | Football Pilot Acceptance |

### 2D-01 — Football Profile and Position Taxonomy

#### Required Delivery

- Implement only the scope defined in the Football Intelligence MVP Blueprint.
- Preserve Athlete, Session, Attendance, Staff, Media, and WorkManagement ownership boundaries.
- Use versioned templates and immutable submitted evidence.
- Make every score explainable and retain input, algorithm version, confidence, and reviewer decision.
- Provide complete permission, feature-gate, audit, localization, migration, and test coverage.
- Support mobile offline behavior where the workflow is coach-facing.

#### Exit Evidence

- Automated domain tests.
- API and permission tests.
- Offline and conflict tests where applicable.
- Web/Flutter walkthrough.
- Analytics/report verification.
- Mandatory football acceptance scenario demonstration.

### 2D-02 — Formations, Pitch Zones, and Pitch Builder

#### Required Delivery

- Implement only the scope defined in the Football Intelligence MVP Blueprint.
- Preserve Athlete, Session, Attendance, Staff, Media, and WorkManagement ownership boundaries.
- Use versioned templates and immutable submitted evidence.
- Make every score explainable and retain input, algorithm version, confidence, and reviewer decision.
- Provide complete permission, feature-gate, audit, localization, migration, and test coverage.
- Support mobile offline behavior where the workflow is coach-facing.

#### Exit Evidence

- Automated domain tests.
- API and permission tests.
- Offline and conflict tests where applicable.
- Web/Flutter walkthrough.
- Analytics/report verification.
- Mandatory football acceptance scenario demonstration.

### 2D-03 — Football Metric Library and Template Versions

#### Required Delivery

- Implement only the scope defined in the Football Intelligence MVP Blueprint.
- Preserve Athlete, Session, Attendance, Staff, Media, and WorkManagement ownership boundaries.
- Use versioned templates and immutable submitted evidence.
- Make every score explainable and retain input, algorithm version, confidence, and reviewer decision.
- Provide complete permission, feature-gate, audit, localization, migration, and test coverage.
- Support mobile offline behavior where the workflow is coach-facing.

#### Exit Evidence

- Automated domain tests.
- API and permission tests.
- Offline and conflict tests where applicable.
- Web/Flutter walkthrough.
- Analytics/report verification.
- Mandatory football acceptance scenario demonstration.

### 2D-04 — Quick and Detailed Evaluations

#### Required Delivery

- Implement only the scope defined in the Football Intelligence MVP Blueprint.
- Preserve Athlete, Session, Attendance, Staff, Media, and WorkManagement ownership boundaries.
- Use versioned templates and immutable submitted evidence.
- Make every score explainable and retain input, algorithm version, confidence, and reviewer decision.
- Provide complete permission, feature-gate, audit, localization, migration, and test coverage.
- Support mobile offline behavior where the workflow is coach-facing.

#### Exit Evidence

- Automated domain tests.
- API and permission tests.
- Offline and conflict tests where applicable.
- Web/Flutter walkthrough.
- Analytics/report verification.
- Mandatory football acceptance scenario demonstration.

### 2D-05 — Position Trial Evidence Model

#### Required Delivery

- Implement only the scope defined in the Football Intelligence MVP Blueprint.
- Preserve Athlete, Session, Attendance, Staff, Media, and WorkManagement ownership boundaries.
- Use versioned templates and immutable submitted evidence.
- Make every score explainable and retain input, algorithm version, confidence, and reviewer decision.
- Provide complete permission, feature-gate, audit, localization, migration, and test coverage.
- Support mobile offline behavior where the workflow is coach-facing.

#### Exit Evidence

- Automated domain tests.
- API and permission tests.
- Offline and conflict tests where applicable.
- Web/Flutter walkthrough.
- Analytics/report verification.
- Mandatory football acceptance scenario demonstration.

### 2D-06 — Scoring, Confidence, and Explainability

#### Required Delivery

- Implement only the scope defined in the Football Intelligence MVP Blueprint.
- Preserve Athlete, Session, Attendance, Staff, Media, and WorkManagement ownership boundaries.
- Use versioned templates and immutable submitted evidence.
- Make every score explainable and retain input, algorithm version, confidence, and reviewer decision.
- Provide complete permission, feature-gate, audit, localization, migration, and test coverage.
- Support mobile offline behavior where the workflow is coach-facing.

#### Exit Evidence

- Automated domain tests.
- API and permission tests.
- Offline and conflict tests where applicable.
- Web/Flutter walkthrough.
- Analytics/report verification.
- Mandatory football acceptance scenario demonstration.

### 2D-07 — Head Coach Review and Overrides

#### Required Delivery

- Implement only the scope defined in the Football Intelligence MVP Blueprint.
- Preserve Athlete, Session, Attendance, Staff, Media, and WorkManagement ownership boundaries.
- Use versioned templates and immutable submitted evidence.
- Make every score explainable and retain input, algorithm version, confidence, and reviewer decision.
- Provide complete permission, feature-gate, audit, localization, migration, and test coverage.
- Support mobile offline behavior where the workflow is coach-facing.

#### Exit Evidence

- Automated domain tests.
- API and permission tests.
- Offline and conflict tests where applicable.
- Web/Flutter walkthrough.
- Analytics/report verification.
- Mandatory football acceptance scenario demonstration.

### 2D-08 — Fixed Position Baseline and Development

#### Required Delivery

- Implement only the scope defined in the Football Intelligence MVP Blueprint.
- Preserve Athlete, Session, Attendance, Staff, Media, and WorkManagement ownership boundaries.
- Use versioned templates and immutable submitted evidence.
- Make every score explainable and retain input, algorithm version, confidence, and reviewer decision.
- Provide complete permission, feature-gate, audit, localization, migration, and test coverage.
- Support mobile offline behavior where the workflow is coach-facing.

#### Exit Evidence

- Automated domain tests.
- API and permission tests.
- Offline and conflict tests where applicable.
- Web/Flutter walkthrough.
- Analytics/report verification.
- Mandatory football acceptance scenario demonstration.

### 2D-09 — Flutter Coach App

#### Required Delivery

- Implement only the scope defined in the Football Intelligence MVP Blueprint.
- Preserve Athlete, Session, Attendance, Staff, Media, and WorkManagement ownership boundaries.
- Use versioned templates and immutable submitted evidence.
- Make every score explainable and retain input, algorithm version, confidence, and reviewer decision.
- Provide complete permission, feature-gate, audit, localization, migration, and test coverage.
- Support mobile offline behavior where the workflow is coach-facing.

#### Exit Evidence

- Automated domain tests.
- API and permission tests.
- Offline and conflict tests where applicable.
- Web/Flutter walkthrough.
- Analytics/report verification.
- Mandatory football acceptance scenario demonstration.

### 2D-10 — Offline Sync and Device Security

#### Required Delivery

- Implement only the scope defined in the Football Intelligence MVP Blueprint.
- Preserve Athlete, Session, Attendance, Staff, Media, and WorkManagement ownership boundaries.
- Use versioned templates and immutable submitted evidence.
- Make every score explainable and retain input, algorithm version, confidence, and reviewer decision.
- Provide complete permission, feature-gate, audit, localization, migration, and test coverage.
- Support mobile offline behavior where the workflow is coach-facing.

#### Exit Evidence

- Automated domain tests.
- API and permission tests.
- Offline and conflict tests where applicable.
- Web/Flutter walkthrough.
- Analytics/report verification.
- Mandatory football acceptance scenario demonstration.

### 2D-11 — Football Reports and Analytics

#### Required Delivery

- Implement only the scope defined in the Football Intelligence MVP Blueprint.
- Preserve Athlete, Session, Attendance, Staff, Media, and WorkManagement ownership boundaries.
- Use versioned templates and immutable submitted evidence.
- Make every score explainable and retain input, algorithm version, confidence, and reviewer decision.
- Provide complete permission, feature-gate, audit, localization, migration, and test coverage.
- Support mobile offline behavior where the workflow is coach-facing.

#### Exit Evidence

- Automated domain tests.
- API and permission tests.
- Offline and conflict tests where applicable.
- Web/Flutter walkthrough.
- Analytics/report verification.
- Mandatory football acceptance scenario demonstration.

### 2D-12 — Football Pilot Acceptance

#### Required Delivery

- Implement only the scope defined in the Football Intelligence MVP Blueprint.
- Preserve Athlete, Session, Attendance, Staff, Media, and WorkManagement ownership boundaries.
- Use versioned templates and immutable submitted evidence.
- Make every score explainable and retain input, algorithm version, confidence, and reviewer decision.
- Provide complete permission, feature-gate, audit, localization, migration, and test coverage.
- Support mobile offline behavior where the workflow is coach-facing.

#### Exit Evidence

- Automated domain tests.
- API and permission tests.
- Offline and conflict tests where applicable.
- Web/Flutter walkthrough.
- Analytics/report verification.
- Mandatory football acceptance scenario demonstration.

## 8.2 Phase 2D Exit Gate

- Coaches can use the Flutter app for assigned sessions and players.
- Pitch Builder and formation workflows work.
- Quick and detailed evaluations are versioned and auditable.
- Position Trial progresses through valid states.
- Position Fit is explainable and confidence-aware.
- Head coaches can review without mutating original computed evidence.
- Fixed-position development plans and reports work.
- Offline sync and device revocation pass release tests.

# 9. Phase 2E — Integration, Migration, Pilot and Release Hardening

| ID | Work Package |
| --- | --- |
| 2E-01 | End-to-End Workflow Integration |
| 2E-02 | Security and Threat Remediation |
| 2E-03 | Tenant Isolation and Permission Audit |
| 2E-04 | Migration and Upgrade Validation |
| 2E-05 | Seed and Demo Data |
| 2E-06 | Performance and Concurrency |
| 2E-07 | Observability and Operations |
| 2E-08 | Localization and RTL |
| 2E-09 | Pilot Onboarding and Support |
| 2E-10 | Release Readiness and Rollback |

### 2E-01 — End-to-End Workflow Integration

- Define exact inputs, outputs, owners, dependencies, and evidence.
- Run the applicable automated and manual verification suites.
- Record every defect with severity, owner, and release disposition.
- Close all P0 and Release-blocking P1 findings.
- Publish the final walkthrough and release decision evidence.

### 2E-02 — Security and Threat Remediation

- Define exact inputs, outputs, owners, dependencies, and evidence.
- Run the applicable automated and manual verification suites.
- Record every defect with severity, owner, and release disposition.
- Close all P0 and Release-blocking P1 findings.
- Publish the final walkthrough and release decision evidence.

### 2E-03 — Tenant Isolation and Permission Audit

- Define exact inputs, outputs, owners, dependencies, and evidence.
- Run the applicable automated and manual verification suites.
- Record every defect with severity, owner, and release disposition.
- Close all P0 and Release-blocking P1 findings.
- Publish the final walkthrough and release decision evidence.

### 2E-04 — Migration and Upgrade Validation

- Define exact inputs, outputs, owners, dependencies, and evidence.
- Run the applicable automated and manual verification suites.
- Record every defect with severity, owner, and release disposition.
- Close all P0 and Release-blocking P1 findings.
- Publish the final walkthrough and release decision evidence.

### 2E-05 — Seed and Demo Data

- Define exact inputs, outputs, owners, dependencies, and evidence.
- Run the applicable automated and manual verification suites.
- Record every defect with severity, owner, and release disposition.
- Close all P0 and Release-blocking P1 findings.
- Publish the final walkthrough and release decision evidence.

### 2E-06 — Performance and Concurrency

- Define exact inputs, outputs, owners, dependencies, and evidence.
- Run the applicable automated and manual verification suites.
- Record every defect with severity, owner, and release disposition.
- Close all P0 and Release-blocking P1 findings.
- Publish the final walkthrough and release decision evidence.

### 2E-07 — Observability and Operations

- Define exact inputs, outputs, owners, dependencies, and evidence.
- Run the applicable automated and manual verification suites.
- Record every defect with severity, owner, and release disposition.
- Close all P0 and Release-blocking P1 findings.
- Publish the final walkthrough and release decision evidence.

### 2E-08 — Localization and RTL

- Define exact inputs, outputs, owners, dependencies, and evidence.
- Run the applicable automated and manual verification suites.
- Record every defect with severity, owner, and release disposition.
- Close all P0 and Release-blocking P1 findings.
- Publish the final walkthrough and release decision evidence.

### 2E-09 — Pilot Onboarding and Support

- Define exact inputs, outputs, owners, dependencies, and evidence.
- Run the applicable automated and manual verification suites.
- Record every defect with severity, owner, and release disposition.
- Close all P0 and Release-blocking P1 findings.
- Publish the final walkthrough and release decision evidence.

### 2E-10 — Release Readiness and Rollback

- Define exact inputs, outputs, owners, dependencies, and evidence.
- Run the applicable automated and manual verification suites.
- Record every defect with severity, owner, and release disposition.
- Close all P0 and Release-blocking P1 findings.
- Publish the final walkthrough and release decision evidence.

## 9.1 Mandatory End-to-End Scenarios

1. Facility staff creates a walk-in booking, collects a deposit, checks in the customer, and completes the booking.
2. Facility staff creates a recurring booking under a block agreement and modifies one occurrence.
3. Whole-pitch booking conflicts correctly with half-pitch bookings.
4. Shared-capacity resource rejects an allocation beyond capacity.
5. Academy creates a multi-sport athlete and enrolls them in two sports.
6. Guardian and payer are different people.
7. Academy runs a session in a facility owned by the same tenant.
8. Academy runs a session linked to a reservation owned by a separate venue tenant.
9. Academy records an external venue without claiming live availability.
10. Coach captures offline attendance and syncs it safely.
11. Coach records football evaluation evidence offline.
12. Head coach reviews a position trial and fixes a position baseline.
13. A revoked device cannot sync.
14. A user without minor-sensitive permission cannot view protected data.
15. A tenant cannot access another tenant's bookings, athletes, invoices, or evidence.
16. Upgrade migration succeeds from the Phase 1 production schema to the Release 1 schema.

# 10. Delivery Sequence and Critical Path

```text
Critical Path:
Phase 1 Evidence Audit
→ Identity Context + Organization + Party Kernel
→ Facility Resource Model + Booking Conflict Engine
→ Pricing + Finance Slice
→ Academy Programs + Enrollment + Sessions + Attendance
→ Shared Mobile Foundation
→ Football Evaluations + Position Trial
→ End-to-End Hardening
→ Pilot
→ Release

Parallelizable Work:
- CustomFields minimum slice can run alongside Organization.
- Communication/Integrations/Media carryovers can run alongside early 2A, but must finish before dependent features.
- Web shell and design-system preparation can run alongside backend contracts.
- Analytics projections may begin once event contracts stabilize.
- Flutter shell may begin after actor/device and session assignment contracts stabilize.
```

## 10.1 Prohibited Sequencing

- Do not build Football Intelligence before Academy session and athlete contracts stabilize.
- Do not build Academy venue integration before Booking contracts stabilize.
- Do not build public marketplace flows in Release 1.
- Do not build full CRM sales pipelines before Party Kernel and product workflows.
- Do not build full ERP finance before the operational receivables slice.
- Do not finish generic dashboard builders before mandatory operational dashboards.
- Do not delay booking until after every horizontal module is complete.

# 11. Suggested Sprint Map

| Sprint | Theme | Primary Outcome |
| --- | --- | --- |
| Sprint 0 | Audit and Rebaseline | Phase 1 evidence, carryover, architecture and migration baseline. |
| Sprint 1 | Actor, Organization, Party | Tenant context, organization structure, party kernel. |
| Sprint 2 | HRMS and Foundation Slices | Staff, entitlements packs, compliance, custom fields, work management. |
| Sprint 3 | Facility and Resources | Facility topology, resources, availability. |
| Sprint 4 | Booking Core | Reservation states, holds, conflicts, recurrence. |
| Sprint 5 | Pricing and Finance | Price books, snapshots, invoices, payments, receipts. |
| Sprint 6 | Facility Operations UX | Calendar, booking desk, agreements, check-in, dashboards. |
| Sprint 7 | Academy People and Programs | Athletes, guardians, programs, offerings. |
| Sprint 8 | Enrollment and Groups | Enrollment lifecycle, groups, rosters, coach assignment. |
| Sprint 9 | Sessions and Attendance | Session planning, venue links, attendance, mobile foundation. |
| Sprint 10 | Academy Finance and Analytics | Fees, receivables, dashboards, reports. |
| Sprint 11 | Football Foundation | Profiles, positions, formations, pitch builder, metrics. |
| Sprint 12 | Evaluations and Trials | Evaluation, evidence, trial lifecycle, scoring. |
| Sprint 13 | Flutter Football and Offline | Coach workflows, sync, device security. |
| Sprint 14 | Integration Hardening | E2E, permissions, security, performance, migrations. |
| Sprint 15 | Pilot and Release | Pilot onboarding, defects, go/no-go, rollback. |

# 12. Cross-Track Definition of Done

1. Domain invariants implemented and unit-tested.
2. Application commands and queries have validation and authorization.
3. Infrastructure persistence has indexes, constraints, and concurrency rules.
4. Migrations exist for every supported provider in active scope.
5. API contracts are documented and versioned.
6. Backend and frontend permissions match.
7. Feature gates and quotas are registered.
8. EN and AR localization is complete.
9. RTL layout is visually verified.
10. Sensitive fields are masked appropriately.
11. Tenant isolation tests pass.
12. Integration events and projections are verified.
13. Background jobs are idempotent and observable.
14. Web screens include loading, empty, error, permission-denied, conflict, and retry states.
15. Flutter flows include offline, sync-pending, failed, conflicted, and revoked-device states.
16. Logs, traces, metrics, and audit records exist.
17. Documentation and decision records are updated.
18. Rollback or forward-fix strategy is documented.
19. The slice has a walkthrough and evidence bundle.

# 13. Verification Commands and Evidence

```text
# Baseline
scripe list modules
scripe build backend
scripe build frontend
scripe build cli

# Quality
scripe test backend
scripe test frontend
scripe check
scripe arch-check
scripe validate-locales
scripe validate-locales --docs

# Database
scripe db validate
scripe db add-migration <Name> -m <Module>
scripe db update -m <Module>

# Security and contracts
scripe permissions validate
scripe features validate
scripe quotas validate
scripe api validate

# Release-specific suites
scripe test tenant-isolation
scripe test permissions
scripe test migrations
scripe test booking-concurrency
scripe test offline-sync
```

> Exact commands must be reconciled against the actual CLI. If a listed command does not exist, the agent must document the gap and use the closest verified alternative without pretending the command ran.
# 14. Risks and Mitigations

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| R1 | Phase 1 assumed complete without evidence | Critical | Run mandatory as-built audit; close P0 and order P1 carryovers. |
| R2 | Booking race conditions | Critical | Database-backed allocation strategy, concurrency tests, idempotency. |
| R3 | Tenant data leakage | Critical | Global tenant filters, explicit scope tests, permission review, no cross-tenant FK. |
| R4 | Party/Identity confusion | High | Strict semantic separation and ID-only links. |
| R5 | Branch used as universal organization model | High | Legal entity/business unit/branch/site distinctions. |
| R6 | Finance truth duplicated in booking or academy | High | Finance owns receivables and payments; operational modules store references/status projections only. |
| R7 | Football concepts leak into Sports Core | High | Football stays in specialized pack. |
| R8 | Offline data conflicts silently overwrite | High | Versioning, idempotency, conflict queue, user-visible resolution. |
| R9 | Youth-sensitive data overexposed | Critical | Field masking, purpose-based access, audit, retention and consent controls. |
| R10 | Generic framework work delays product proof | High | Vertical-slice sequencing and mandatory journey gates. |
| R11 | Migration failure on existing production schema | Critical | Clean and upgrade migration tests, backups, rollback. |
| R12 | Public marketplace scope creep | Medium | Keep outside Release 1; design extension points only. |

# 15. Agent Execution Protocol

The executing agent must follow this sequence exactly:

1. Read the authoritative files in hierarchy order.
2. Inspect repository structure, current branches, modules, migrations, tests, and docs.
3. Run the Phase 1 As-Built evidence audit.
4. Produce a repository-grounded Current State and Carryover artifact.
5. Map carryovers into this Phase 2 sequence.
6. Produce the detailed execution artifact for the next work package only.
7. Obtain user approval when the user’s workflow requires review gates.
8. Implement the approved work package.
9. Run builds, tests, architecture checks, localization checks, migrations, and scenario verification.
10. Produce a walkthrough with changed files, commands, results, deviations, and remaining risks.
11. Do not mark a work package complete without evidence.
12. Move to the next work package only when the exit gate passes.
## 15.1 Agent Prohibitions

- Do not restart the project from zero.
- Do not re-create Phase 1 modules without evidence that they are missing or unusable.
- Do not use historical plans as the current source of truth.
- Do not invent completion results.
- Do not silently broaden Release 1 scope.
- Do not collapse modules for speed.
- Do not create cross-module database navigation.
- Do not make Flutter dependent on permanent connectivity.
- Do not ignore Arabic, RTL, permissions, migrations, tests, or docs.
- Do not begin a later wave while an unresolved critical dependency remains.

# 16. Phase 2 Final Exit Criteria

1. All Release 1 mandatory workflows pass.
2. All P0 and Release-blocking P1 findings are closed.
3. Facility, Booking, Pricing, Finance, Academy, and Football domains pass their specialized blueprint acceptance gates.
4. The web portal and Flutter app pass functional, security, localization, and performance verification.
5. Tenant isolation and youth-data protections are independently reviewed.
6. Clean and upgrade migrations pass.
7. Observability dashboards, alerts, logs, and runbooks are ready.
8. Pilot data and onboarding flows are ready.
9. Rollback and support procedures are documented.
10. The release decision is backed by evidence, not assertions.

# 17. Master Work-Package Registry

| ID | Work Package | Wave | Status | Owner | Dependencies | Completion Standard |
| --- | --- | --- | --- | --- | --- | --- |
| 2A-01 | Phase 1 Evidence Audit | 2A | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2A-02 | Identity Context | 2A | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2A-03 | Organization Core | 2A | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2A-04 | Party Kernel | 2A | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2A-05 | HRMS Core | 2A | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2A-06 | Entitlements Packs | 2A | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2A-07 | Compliance Extensions | 2A | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2A-08 | Entity Registry | 2A | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2A-09 | CustomFields Slice | 2A | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2A-10 | WorkManagement Slice | 2A | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2A-11 | Analytics Event Foundation | 2A | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2B-01 | Facility Topology | 2B | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2B-02 | Resource Composition | 2B | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2B-03 | Availability and Calendars | 2B | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2B-04 | Reservation Core | 2B | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2B-05 | Atomic Conflict Engine | 2B | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2B-06 | Recurrence and Series | 2B | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2B-07 | Block Booking Agreements | 2B | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2B-08 | Catalog and Pricing Slice | 2B | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2B-09 | Finance Slice | 2B | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2B-10 | Check-In and Operations | 2B | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2B-11 | Facility Web Portal | 2B | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2B-12 | Facility Analytics | 2B | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2C-01 | Sports and Discipline Registry | 2C | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2C-02 | Athlete Profile and Participation | 2C | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2C-03 | Guardian, Payer, and Safeguarding Relationships | 2C | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2C-04 | Programs and Program Offerings | 2C | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2C-05 | Enrollment Lifecycle | 2C | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2C-06 | Training Groups and Rosters | 2C | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2C-07 | Sessions and Venue Linkage | 2C | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2C-08 | Attendance | 2C | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2C-09 | Academy Fees | 2C | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2C-10 | Generic Assessments and Development | 2C | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2C-11 | Academy Web Portal | 2C | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2C-12 | Shared Mobile Foundation | 2C | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2C-13 | Academy Analytics | 2C | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2D-01 | Football Profile and Position Taxonomy | 2D | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2D-02 | Formations, Pitch Zones, and Pitch Builder | 2D | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2D-03 | Football Metric Library and Template Versions | 2D | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2D-04 | Quick and Detailed Evaluations | 2D | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2D-05 | Position Trial Evidence Model | 2D | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2D-06 | Scoring, Confidence, and Explainability | 2D | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2D-07 | Head Coach Review and Overrides | 2D | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2D-08 | Fixed Position Baseline and Development | 2D | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2D-09 | Flutter Coach App | 2D | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2D-10 | Offline Sync and Device Security | 2D | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2D-11 | Football Reports and Analytics | 2D | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2D-12 | Football Pilot Acceptance | 2D | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2E-01 | End-to-End Workflow Integration | 2E | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2E-02 | Security and Threat Remediation | 2E | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2E-03 | Tenant Isolation and Permission Audit | 2E | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2E-04 | Migration and Upgrade Validation | 2E | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2E-05 | Seed and Demo Data | 2E | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2E-06 | Performance and Concurrency | 2E | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2E-07 | Observability and Operations | 2E | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2E-08 | Localization and RTL | 2E | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2E-09 | Pilot Onboarding and Support | 2E | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |
| 2E-10 | Release Readiness and Rollback | 2E | Planned | Owner TBD | Dependencies defined in this plan | Evidence required |

# 18. Per-Work-Package Planning Template

Every work package must be expanded into a dedicated implementation artifact using the template below before execution.
1. Purpose and Product Outcome
2. Current Code Reality
3. Scope
4. Out of Scope
5. Dependencies
6. Architecture Decisions
7. Domain Model
8. Aggregate Invariants
9. Commands
10. Queries
11. APIs
12. Permissions
13. Feature Gates
14. Quotas
15. Events
16. Persistence and Migrations
17. Frontend
18. Flutter
19. Localization
20. Security and Compliance
21. Observability
22. Testing
23. Migration and Backfill
24. Rollback
25. Acceptance Scenarios
26. Definition of Done
27. Verification Evidence
28. Open Risks
29. Walkthrough Requirements

# 19. Superseded Phase 2 Assumptions

| Old Assumption | Current Decision |
| --- | --- |
| Phase 2 equals five horizontal modules. | Phase 2 is the integrated Release 1 delivery program. |
| Booking is Phase 5.5. | Booking is central to Phase 2B. |
| Catalog is Phase 7. | Operational pricing slice is in Phase 2B. |
| Finance is Phase 8. | Operational receivables/payment slice is in Phase 2B. |
| Sports starts only after all kernel modules finish. | Product slices begin as soon as stable dependencies exist. |
| Football Academy is the entire first vertical. | Facility + Multi-Sport Academy + Football Intelligence form the first product family. |
| Broad multi-sport is deferred. | Academy Core is multi-sport from day one. |
| Public booking is required for booking value. | Operator-assisted booking is sufficient for Release 1. |
| Guardian can be treated as login identity. | Guardian is a Party relationship; login is optional. |
| Branch is the main answer to all organizational structure. | Organization includes legal entities, business units, branches, sites, departments, and teams. |

# 20. Final Directive

This document is the authoritative Phase 2 execution sequence.

The next document to produce is the **SCRIPE Ultimate Implementation Master Plan**, which will convert this Phase 2 sequence and all authoritative blueprints into the full engineering operating model: repository workflow, branching, worktree strategy, planning artifacts, testing protocol, release governance, documentation updates, review gates, and agent operating instructions.

After the Ultimate Implementation Master Plan is complete, the blocking documentation set required for the Agent Execution Master Prompt will be complete.
# Appendix A — Wave Readiness Checklists

## 2A — Foundation Closure & Operating Model

- [ ] 2A-READY-01: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 1 is confirmed for this wave.
- [ ] 2A-READY-02: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 2 is confirmed for this wave.
- [ ] 2A-READY-03: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 3 is confirmed for this wave.
- [ ] 2A-READY-04: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 4 is confirmed for this wave.
- [ ] 2A-READY-05: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 5 is confirmed for this wave.
- [ ] 2A-READY-06: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 6 is confirmed for this wave.
- [ ] 2A-READY-07: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 7 is confirmed for this wave.
- [ ] 2A-READY-08: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 8 is confirmed for this wave.
- [ ] 2A-READY-09: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 9 is confirmed for this wave.
- [ ] 2A-READY-10: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 10 is confirmed for this wave.
- [ ] 2A-READY-11: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 11 is confirmed for this wave.
- [ ] 2A-READY-12: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 12 is confirmed for this wave.
- [ ] 2A-READY-13: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 13 is confirmed for this wave.
- [ ] 2A-READY-14: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 14 is confirmed for this wave.
- [ ] 2A-READY-15: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 15 is confirmed for this wave.
- [ ] 2A-READY-16: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 16 is confirmed for this wave.
- [ ] 2A-READY-17: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 17 is confirmed for this wave.
- [ ] 2A-READY-18: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 18 is confirmed for this wave.
- [ ] 2A-READY-19: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 19 is confirmed for this wave.
- [ ] 2A-READY-20: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 20 is confirmed for this wave.
- [ ] 2A-READY-21: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 21 is confirmed for this wave.
- [ ] 2A-READY-22: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 22 is confirmed for this wave.
- [ ] 2A-READY-23: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 23 is confirmed for this wave.
- [ ] 2A-READY-24: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 24 is confirmed for this wave.
- [ ] 2A-READY-25: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 25 is confirmed for this wave.

## 2B — Resource Commerce & Facility Operations

- [ ] 2B-READY-01: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 1 is confirmed for this wave.
- [ ] 2B-READY-02: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 2 is confirmed for this wave.
- [ ] 2B-READY-03: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 3 is confirmed for this wave.
- [ ] 2B-READY-04: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 4 is confirmed for this wave.
- [ ] 2B-READY-05: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 5 is confirmed for this wave.
- [ ] 2B-READY-06: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 6 is confirmed for this wave.
- [ ] 2B-READY-07: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 7 is confirmed for this wave.
- [ ] 2B-READY-08: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 8 is confirmed for this wave.
- [ ] 2B-READY-09: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 9 is confirmed for this wave.
- [ ] 2B-READY-10: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 10 is confirmed for this wave.
- [ ] 2B-READY-11: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 11 is confirmed for this wave.
- [ ] 2B-READY-12: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 12 is confirmed for this wave.
- [ ] 2B-READY-13: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 13 is confirmed for this wave.
- [ ] 2B-READY-14: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 14 is confirmed for this wave.
- [ ] 2B-READY-15: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 15 is confirmed for this wave.
- [ ] 2B-READY-16: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 16 is confirmed for this wave.
- [ ] 2B-READY-17: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 17 is confirmed for this wave.
- [ ] 2B-READY-18: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 18 is confirmed for this wave.
- [ ] 2B-READY-19: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 19 is confirmed for this wave.
- [ ] 2B-READY-20: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 20 is confirmed for this wave.
- [ ] 2B-READY-21: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 21 is confirmed for this wave.
- [ ] 2B-READY-22: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 22 is confirmed for this wave.
- [ ] 2B-READY-23: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 23 is confirmed for this wave.
- [ ] 2B-READY-24: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 24 is confirmed for this wave.
- [ ] 2B-READY-25: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 25 is confirmed for this wave.

## 2C — Multi-Sport Academy Operations

- [ ] 2C-READY-01: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 1 is confirmed for this wave.
- [ ] 2C-READY-02: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 2 is confirmed for this wave.
- [ ] 2C-READY-03: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 3 is confirmed for this wave.
- [ ] 2C-READY-04: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 4 is confirmed for this wave.
- [ ] 2C-READY-05: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 5 is confirmed for this wave.
- [ ] 2C-READY-06: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 6 is confirmed for this wave.
- [ ] 2C-READY-07: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 7 is confirmed for this wave.
- [ ] 2C-READY-08: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 8 is confirmed for this wave.
- [ ] 2C-READY-09: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 9 is confirmed for this wave.
- [ ] 2C-READY-10: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 10 is confirmed for this wave.
- [ ] 2C-READY-11: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 11 is confirmed for this wave.
- [ ] 2C-READY-12: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 12 is confirmed for this wave.
- [ ] 2C-READY-13: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 13 is confirmed for this wave.
- [ ] 2C-READY-14: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 14 is confirmed for this wave.
- [ ] 2C-READY-15: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 15 is confirmed for this wave.
- [ ] 2C-READY-16: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 16 is confirmed for this wave.
- [ ] 2C-READY-17: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 17 is confirmed for this wave.
- [ ] 2C-READY-18: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 18 is confirmed for this wave.
- [ ] 2C-READY-19: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 19 is confirmed for this wave.
- [ ] 2C-READY-20: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 20 is confirmed for this wave.
- [ ] 2C-READY-21: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 21 is confirmed for this wave.
- [ ] 2C-READY-22: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 22 is confirmed for this wave.
- [ ] 2C-READY-23: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 23 is confirmed for this wave.
- [ ] 2C-READY-24: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 24 is confirmed for this wave.
- [ ] 2C-READY-25: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 25 is confirmed for this wave.

## 2D — Football Intelligence

- [ ] 2D-READY-01: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 1 is confirmed for this wave.
- [ ] 2D-READY-02: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 2 is confirmed for this wave.
- [ ] 2D-READY-03: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 3 is confirmed for this wave.
- [ ] 2D-READY-04: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 4 is confirmed for this wave.
- [ ] 2D-READY-05: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 5 is confirmed for this wave.
- [ ] 2D-READY-06: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 6 is confirmed for this wave.
- [ ] 2D-READY-07: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 7 is confirmed for this wave.
- [ ] 2D-READY-08: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 8 is confirmed for this wave.
- [ ] 2D-READY-09: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 9 is confirmed for this wave.
- [ ] 2D-READY-10: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 10 is confirmed for this wave.
- [ ] 2D-READY-11: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 11 is confirmed for this wave.
- [ ] 2D-READY-12: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 12 is confirmed for this wave.
- [ ] 2D-READY-13: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 13 is confirmed for this wave.
- [ ] 2D-READY-14: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 14 is confirmed for this wave.
- [ ] 2D-READY-15: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 15 is confirmed for this wave.
- [ ] 2D-READY-16: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 16 is confirmed for this wave.
- [ ] 2D-READY-17: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 17 is confirmed for this wave.
- [ ] 2D-READY-18: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 18 is confirmed for this wave.
- [ ] 2D-READY-19: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 19 is confirmed for this wave.
- [ ] 2D-READY-20: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 20 is confirmed for this wave.
- [ ] 2D-READY-21: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 21 is confirmed for this wave.
- [ ] 2D-READY-22: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 22 is confirmed for this wave.
- [ ] 2D-READY-23: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 23 is confirmed for this wave.
- [ ] 2D-READY-24: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 24 is confirmed for this wave.
- [ ] 2D-READY-25: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 25 is confirmed for this wave.

## 2E — Pilot & Release Hardening

- [ ] 2E-READY-01: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 1 is confirmed for this wave.
- [ ] 2E-READY-02: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 2 is confirmed for this wave.
- [ ] 2E-READY-03: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 3 is confirmed for this wave.
- [ ] 2E-READY-04: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 4 is confirmed for this wave.
- [ ] 2E-READY-05: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 5 is confirmed for this wave.
- [ ] 2E-READY-06: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 6 is confirmed for this wave.
- [ ] 2E-READY-07: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 7 is confirmed for this wave.
- [ ] 2E-READY-08: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 8 is confirmed for this wave.
- [ ] 2E-READY-09: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 9 is confirmed for this wave.
- [ ] 2E-READY-10: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 10 is confirmed for this wave.
- [ ] 2E-READY-11: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 11 is confirmed for this wave.
- [ ] 2E-READY-12: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 12 is confirmed for this wave.
- [ ] 2E-READY-13: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 13 is confirmed for this wave.
- [ ] 2E-READY-14: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 14 is confirmed for this wave.
- [ ] 2E-READY-15: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 15 is confirmed for this wave.
- [ ] 2E-READY-16: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 16 is confirmed for this wave.
- [ ] 2E-READY-17: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 17 is confirmed for this wave.
- [ ] 2E-READY-18: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 18 is confirmed for this wave.
- [ ] 2E-READY-19: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 19 is confirmed for this wave.
- [ ] 2E-READY-20: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 20 is confirmed for this wave.
- [ ] 2E-READY-21: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 21 is confirmed for this wave.
- [ ] 2E-READY-22: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 22 is confirmed for this wave.
- [ ] 2E-READY-23: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 23 is confirmed for this wave.
- [ ] 2E-READY-24: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 24 is confirmed for this wave.
- [ ] 2E-READY-25: Evidence, dependency, security, migration, testing, documentation, ownership, and rollback condition 25 is confirmed for this wave.

# Appendix B — Architecture Review Checklist

- [ ] ARCH-01: Aggregate ownership is explicit.
- [ ] ARCH-02: No cross-module EF navigation exists.
- [ ] ARCH-03: No module reads another module's tables.
- [ ] ARCH-04: All cross-module references use stable IDs/contracts.
- [ ] ARCH-05: TenantId is present and indexed where required.
- [ ] ARCH-06: Soft delete and retention policies are explicit.
- [ ] ARCH-07: Optimistic or pessimistic concurrency is defined.
- [ ] ARCH-08: Critical business invariants are enforced server-side.
- [ ] ARCH-09: State transitions are explicit commands.
- [ ] ARCH-10: Outbox/integration event delivery strategy is defined.
- [ ] ARCH-11: Idempotency is defined for retryable writes.
- [ ] ARCH-12: Permission checks exist in backend and frontend.
- [ ] ARCH-13: Feature gates and quotas are enforced server-side.
- [ ] ARCH-14: Sensitive fields have masking and audit rules.
- [ ] ARCH-15: Migrations are provider-compatible.
- [ ] ARCH-16: Clean and upgrade migration paths exist.
- [ ] ARCH-17: Background jobs are idempotent.
- [ ] ARCH-18: Secrets are encrypted and rotatable.
- [ ] ARCH-19: Observability covers failures and retries.
- [ ] ARCH-20: Localization keys exist for user-visible states.
- [ ] ARCH-21: RTL layout is verified.
- [ ] ARCH-22: Error states are designed.
- [ ] ARCH-23: Rollback or forward-fix is documented.
- [ ] ARCH-24: Tests prove tenant isolation.
- [ ] ARCH-25: Tests prove permission boundaries.
- [ ] ARCH-26: Tests prove critical concurrency behavior.

# Appendix C — Release Evidence Index

- `EVIDENCE-001` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-002` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-003` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-004` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-005` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-006` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-007` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-008` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-009` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-010` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-011` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-012` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-013` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-014` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-015` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-016` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-017` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-018` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-019` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-020` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-021` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-022` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-023` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-024` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-025` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-026` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-027` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-028` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-029` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-030` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-031` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-032` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-033` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-034` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-035` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-036` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-037` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-038` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-039` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-040` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-041` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-042` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-043` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-044` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-045` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-046` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-047` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-048` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-049` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-050` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-051` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-052` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-053` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-054` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-055` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-056` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-057` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-058` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-059` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-060` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-061` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-062` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-063` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-064` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-065` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-066` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-067` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-068` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-069` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-070` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-071` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-072` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-073` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-074` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-075` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-076` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-077` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-078` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-079` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-080` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-081` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-082` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-083` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-084` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-085` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-086` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-087` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-088` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-089` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-090` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-091` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-092` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-093` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-094` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-095` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-096` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-097` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-098` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-099` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-100` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-101` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-102` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-103` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-104` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-105` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-106` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-107` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-108` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-109` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-110` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-111` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-112` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-113` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-114` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-115` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-116` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-117` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-118` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-119` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-120` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-121` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-122` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-123` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-124` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-125` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-126` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-127` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-128` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-129` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-130` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-131` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-132` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-133` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-134` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-135` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-136` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-137` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-138` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-139` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-140` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-141` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-142` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-143` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-144` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-145` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-146` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-147` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-148` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-149` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.
- `EVIDENCE-150` — Reserved for command output, test report, screenshot, migration result, architecture decision, security review, or pilot acceptance record.

# Appendix D — Decision Record Index

- `ADR-P2-001` — Tenant is an independent commercial/security/admin boundary.
- `ADR-P2-002` — Tenant has no rigid Academy/Venue/Club type.
- `ADR-P2-003` — Capability packs determine product activation.
- `ADR-P2-004` — Facility Operations owns operational facility metadata.
- `ADR-P2-005` — Scheduling & Booking owns time allocation and conflict truth.
- `ADR-P2-006` — Catalog & Pricing owns sellable definitions and price calculation.
- `ADR-P2-007` — Finance owns invoices, payments, receipts, credits, and refunds.
- `ADR-P2-008` — Party Kernel owns customer/guardian/payer/partner identity.
- `ADR-P2-009` — Identity owns authentication and actor authorization only.
- `ADR-P2-010` — HRMS owns staff business profiles.
- `ADR-P2-011` — Academy owns sport-neutral programs, enrollments, groups, sessions, and attendance.
- `ADR-P2-012` — Football Intelligence owns football-specific performance intelligence.
- `ADR-P2-013` — TrainingSession and ReservationOccurrence are separate aggregates.
- `ADR-P2-014` — BlockBookingAgreement and ReservationSeries are separate aggregates.
- `ADR-P2-015` — Public marketplace is outside Release 1.
- `ADR-P2-016` — Operator-assisted booking is mandatory in Release 1.
- `ADR-P2-017` — Flutter is offline-first.
- `ADR-P2-018` — Single database now; multi-database ready.
- `ADR-P2-019` — No cross-module foreign keys.
- `ADR-P2-020` — Youth-sensitive access is purpose-based, masked, and audited.

