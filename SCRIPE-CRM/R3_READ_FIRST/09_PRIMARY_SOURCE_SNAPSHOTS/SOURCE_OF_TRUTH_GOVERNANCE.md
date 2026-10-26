# SCRIPE Source of Truth Pack Governance

**Document Role:** Governing Meta-Document  
**Status:** CURRENT  
**Applies To:** All SCRIPE project documentation, architecture, product specifications, implementation plans, delivery artifacts, AI handoffs, and archived material.

---

# 1. Purpose

The SCRIPE Source of Truth Pack exists to ensure that:

- there is one coherent project truth;
- product intent is not confused with current implementation;
- target architecture is not confused with code reality;
- old implementation plans do not override newer decisions;
- AI agents do not invent decisions when sources conflict;
- Jira does not become the product specification;
- historical knowledge is preserved without polluting current authority;
- SCRIPE can move between ChatGPT, Codex, Claude, IDE agents, and human engineers without depending on conversation memory.

The Pack must answer five distinct questions independently:

`	ext
What is SCRIPE?
What should SCRIPE become?
What architecture have we decided?
What actually exists in code today?
What are we currently executing?
`

These must NEVER be collapsed into one concept.

---

# 2. Core Principle: Separate Types of Truth

SCRIPE uses multiple kinds of truth.

They are not interchangeable.

## 2.1 Business / Product Truth

Defines:

`	ext
why the product exists
who it serves
what problems it solves
what capabilities are required
business rules
user journeys
scope
commercial model
`

Primary artifacts:

`	ext
Master PRD
Business Rules
Use Cases
Product Portfolio
Module Product Specifications
`

---

## 2.2 Architectural Truth

Defines:

`	ext
module ownership
bounded contexts
dependencies
data ownership
cross-module communication
security architecture
tenancy
extensibility
integration rules
technical constraints
`

Primary artifacts:

`	ext
Master ARD
Architecture Decision Records
Module Boundary Specification
Event/API contracts
Data ownership rules
`

---

## 2.3 Target Data Truth

Defines the approved intended domain/data model.

Primary artifacts:

`	ext
Master ERD
Module ERDs
Data Dictionary
Relationship Catalog
Constraint Catalog
`

Target ERD does NOT automatically mean the database already implements it.

---

## 2.4 Implementation Truth

Defines what actually exists now.

The repository is authoritative for:

`	ext
actual code
actual database schema
migrations
current APIs
current runtime configuration
actual tests
actual module wiring
currently deployed behavior
`

Documentation must never claim something is implemented merely because it is designed.

---

## 2.5 Execution Truth

Defines what is currently being worked on.

Examples:

`	ext
active refactor
current migration
current sprint
current implementation wave
temporary compatibility strategy
`

Primary artifacts:

`	ext
Active Workstreams
Current Implementation Plans
Jira
Engineering handoffs
`

Execution truth is temporary.

It does NOT redefine product or architecture truth.

---

# 3. Two-Axis Document Classification

Every important SCRIPE document MUST carry two independent classifications.

---

## Axis A — Truth Type

Allowed values:

### GOVERNING

A binding decision or rule.

Examples:

`	ext
Architecture ownership decision
Product scope decision
Security constraint
ADR
`

---

### TARGET

Approved intended future state.

Examples:

`	ext
Target CRM model
Target ERD
Target Academy architecture
`

---

### AS_BUILT

Evidence of current implementation reality.

Examples:

`	ext
Current repository snapshot
Implemented API catalog
Current schema snapshot
`

---

### EXECUTION

Temporary implementation/delivery guidance.

Examples:

`	ext
Refactor plan
Migration wave
Sprint plan
Implementation blueprint
`

---

### REFERENCE

Useful supporting information that is not authoritative.

Examples:

`	ext
research
competitor analysis
market studies
old design explorations
technical experiments
`

---

## Axis B — Lifecycle Status

Allowed values:

### CURRENT

Authoritative/current within its Truth Type.

### DRAFT

Under active review. Not authoritative.

### PROPOSED

A candidate decision awaiting approval.

### DEFERRED

Valid idea intentionally postponed.

### SUPERSEDED

Replaced by a newer source.

### ARCHIVED

Historical material retained for traceability only.

---

# 4. Example Classification

Correct:

`	ext
Master ARD
Truth Type: GOVERNING
Lifecycle: CURRENT
`

`	ext
CRM Target Domain Model
Truth Type: TARGET
Lifecycle: CURRENT
`

`	ext
Repository Snapshot 2026-10-06
Truth Type: AS_BUILT
Lifecycle: CURRENT
`

`	ext
Venue Reservation Refactor Plan
Truth Type: EXECUTION
Lifecycle: CURRENT
`

`	ext
Old Phase 2 Super Plan
Truth Type: EXECUTION
Lifecycle: SUPERSEDED
`

This prevents a historic implementation plan from overriding the Master ARD.

---

# 5. Authority Hierarchy

When sources disagree, use the following hierarchy.

But first determine WHAT KIND of question is being asked.

---

## 5.1 Product / Business Question

Authority order:

`	ext
1. Explicit approved Product Decision
2. Master PRD
3. Current Module Product Specification
4. Business Rules / Use Cases
5. Current Roadmap
6. Research / Reference material
7. Archived plans
`

---

## 5.2 Architecture Question

Authority order:

`	ext
1. Explicit current ADR / Architecture Decision
2. Master ARD
3. Module Ownership & Boundary Specification
4. Current Module Architecture Specification
5. API/Event/Data contracts
6. Active implementation plan
7. Historic architecture documents
`

---

## 5.3 Current Implementation Question

Authority order:

`	ext
1. Running code / repository
2. Current database migrations/schema
3. Tests
4. Runtime configuration
5. AS_BUILT documentation
6. Implementation handoff
7. Target architecture
`

Important:

`	ext
Code may prove what exists.
Code does NOT automatically redefine what should exist.
`

If code contradicts approved architecture:

`	ext
Code = current implementation truth
Architecture document = target/governing truth
Difference = architectural debt
`

Do NOT silently rewrite architecture to match accidental code.

---

## 5.4 Delivery / Progress Question

Authority order:

`	ext
1. Current active workstream state
2. Repository changes / PR status
3. Jira
4. Current execution plan
5. Roadmap
`

Jira does not define product requirements.

---

# 6. Conflict Resolution Rule

Whenever two current sources conflict:

DO NOT choose silently.

Create an entry in:

`	ext
OPEN_DECISIONS.md
`

or:

`	ext
SOURCE_CONFLICT_REGISTER.md
`

Each conflict must record:

`	ext
Conflict ID
Topic
Source A
Source B
Type of conflict
Current code reality
Existing governing decision
Risk
Recommended resolution
Final decision
Date resolved
`

Once resolved:

1. update the correct canonical source;
2. record the decision;
3. mark obsolete documents SUPERSEDED;
4. do not leave contradictory CURRENT documents.

---

# 7. Decision Register

SCRIPE must maintain:

`	ext
00_START_HERE/DECISION_REGISTER.md
`

Every material decision should include:

`	ext
Decision ID
Title
Date
Status
Context
Decision
Reason
Alternatives considered
Affected modules
Affected documents
Consequences
Revisit trigger
`

Example:

`	ext
DEC-CRM-001

Decision:
PartyKernel remains independent from CRM.

Reason:
Party represents canonical business identity.
CRM represents commercial lifecycle.

Affected:
Party
CRM
Venue
Finance
Academy
`

A decision must be explicit.

Do not infer a major architectural decision from an implementation accident.

---

# 8. Open Decisions

Maintain:

`	ext
OPEN_DECISIONS.md
`

Allowed states:

`	ext
OPEN
INVESTIGATING
READY_FOR_DECISION
BLOCKED
RESOLVED
`

AI agents MUST NOT silently resolve OPEN items unless explicitly asked to perform that decision exercise.

If implementation requires an unresolved decision:

`	ext
STOP that implementation branch
or
use an explicitly documented temporary assumption
`

Temporary assumptions must be clearly labeled.

---

# 9. Canonical Document Rule

For every major concern there should be ONE canonical location.

Examples:

`	ext
Party ownership
→ Architecture / Module Boundaries

CRM requirements
→ CRM Module Product Spec

CRM target domain
→ CRM Module Architecture/Data Spec

Current CRM implementation
→ AS_BUILT snapshot

CRM current migration
→ Active Workstream
`

Do not duplicate the same canonical explanation across five files.

Other documents should link/reference it.

---

# 10. No Parallel Universes

The Pack must avoid structures where the same truth exists independently in:

`	ext
Master Blueprint
Ultimate Blueprint
Super Plan
Vertical Blueprint
Module Plan
Implementation Plan
AI Context
README
`

A concept may appear in summaries, but one source must own the detailed truth.

Example:

Bad:

`	ext
Venue pricing rules copied into:
Master Blueprint
Venue Blueprint
Finance Plan
Pricing Plan
AI Context
Implementation Plan
`

Good:

`	ext
Canonical:
04_MODULES/Venue/BUSINESS_RULES.md

Referenced by:
Master PRD
Finance integration spec
Implementation plan
`

---

# 11. Relationship Between Master Documents and Module Documents

Master documents define cross-cutting truth.

Module documents define module-specific depth.

Example:

Master ARD:

`	ext
Party owns canonical people and organizations.
CRM references Party by ID.
Cross-module DB FKs are forbidden.
`

CRM Architecture:

`	ext
Lead qualification
Party resolution
Account/Contact representation
Opportunity lifecycle
`

Party Architecture:

`	ext
Person
Organization
Relationship
Merge
ContactPoint
`

Do not repeat all Party details inside CRM.

---

# 12. Source Pack vs Repository

The Source Pack defines:

`	ext
intent
decisions
requirements
architecture
target models
contracts
`

The repository defines:

`	ext
implementation
`

Both must remain traceable.

Important requirements should use stable IDs.

Examples:

`	ext
CRM-FR-001
CRM-BR-004
VENUE-BR-017
FIN-NFR-003
ARCH-MOD-009
`

Implementation/tests/Jira may reference those IDs.

---

# 13. AS_BUILT Documentation

AS_BUILT documentation must be generated from repository evidence wherever possible.

It must never be manually treated as eternal truth.

Recommended current files:

`	ext
13_IMPLEMENTATION_STATUS/
    AS_BUILT_SNAPSHOT.md
    MODULE_IMPLEMENTATION_MATRIX.md
    CURRENT_GAPS.md
    ACTIVE_WORKSTREAMS.md
`

AS_BUILT should state:

`	ext
Implemented
Partial
Stub
Not Found
Active Refactor
Deprecated
`

Never:

`	ext
"Complete"
`

without explicit evidence criteria.

---

# 14. Active Workstreams

Each active workstream gets one temporary home:

`	ext
13_IMPLEMENTATION_STATUS/ACTIVE_WORKSTREAMS/
`

Example:

`	ext
VENUE_R1_REFACTOR.md
`

It includes:

`	ext
Goal
Scope
Approved decisions
Current status
Dependencies
Temporary compatibility
Outstanding risks
Exit criteria
Handoff
`

When finished:

`	ext
Update AS_BUILT
Update canonical docs if approved architecture changed
Archive the workstream
`

Do NOT leave completed implementation plans as CURRENT project truth.

---

# 15. Implementation Plan Policy

Implementation Plans are EXECUTION artifacts.

They may contain:

`	ext
migration sequence
code touchpoints
testing order
temporary architecture
compatibility steps
rollback
`

They must NOT become permanent architectural authority.

Lifecycle:

`	ext
Draft
→ Current while executing
→ Completed
→ Archived
`

If implementation discovers a required architecture change:

`	ext
Implementation Plan
→ raises ADR / decision
→ architecture decision approved
→ canonical ARD updated
`

Never silently change architecture inside an implementation plan.

---

# 16. Jira Policy

Jira is a delivery system.

It is NOT the Source of Truth for:

`	ext
product architecture
business rules
domain semantics
module ownership
`

Jira should derive work from canonical requirements.

Recommended traceability:

`	ext
Product Requirement
    ↓
Capability
    ↓
Epic
    ↓
Story
    ↓
Acceptance Criteria
    ↓
Tests
`

Tickets should reference IDs such as:

`	ext
ACA-FR-012
VENUE-BR-004
CRM-UC-006
`

Do not duplicate entire specifications into Jira descriptions unless operationally useful.

---

# 17. UX / Design Policy

UX artifacts must distinguish:

`	ext
UX requirement
Information architecture
Approved interaction design
Visual concept
Exploration
Implemented UI
`

A generated concept image is NOT automatically an approved design.

Recommended states:

`	ext
EXPLORATION
CANDIDATE
APPROVED
IMPLEMENTED
`

The Pack should own:

`	ext
screen inventory
user journeys
information architecture
states
business interaction rules
design tokens
approved patterns
`

Figma/image artifacts can live externally with references.

---

# 18. ERD Governance

ERDs must distinguish:

`	ext
TARGET ERD
AS_BUILT ERD
`

Never mix them.

Target ERD describes approved domain/data architecture.

AS_BUILT ERD describes actual schema.

Differences become:

`	ext
migration/debt entries
`

Cross-module relationships must distinguish:

`	ext
logical ID reference
database FK
event relationship
API relationship
`

These are not equivalent.

---

# 19. API and Event Governance

Every cross-module API/event contract must identify:

`	ext
Owner
Producer
Consumer
Version
Semantics
Idempotency expectations where relevant
Compatibility expectations
`

No event should exist merely because "it may be useful later".

Every event should have either:

`	ext
a real consumer
or
a documented near-term architectural reason
`

---

# 20. Module Ownership Rule

Every business truth must have exactly one authoritative owner.

Examples:

`	ext
Canonical real-world person
→ Party

Authentication credential
→ Identity

Staff employment
→ HRMS

Commercial opportunity
→ CRM

SCRIPE platform subscription
→ Entitlements

Tenant customer offering/price
→ Catalog & Pricing

Tenant invoice/payment
→ Finance

Reservation truth
→ Venue / Booking
`

Other modules reference; they do not duplicate authoritative truth.

---

# 21. Cross-Module Persistence Rule

Forbidden unless explicitly approved by an ADR:

`	ext
cross-module database foreign keys
cross-module EF navigation properties
direct foreign DbContext usage
foreign repositories
cross-module table writes
hidden SQL joins that create ownership coupling
`

Allowed:

`	ext
stable ID references
module contracts
application services
events
read models/projections
`

---

# 22. Archive Policy

Old material is not deleted immediately.

First classify it.

Possible outcomes:

### KEEP CURRENT

Still authoritative.

### MERGE

Contains unique valid information that should be moved into canonical docs.

### SUPERSEDE

Replaced by newer canonical truth.

### ARCHIVE

Historically useful but no longer active.

### DELETE

Only when proven to be:

`	ext
true duplicate
generated noise
obsolete temporary output
contains no unique requirement/decision/history
`

---

# 23. Safe Cleanup Process

Never:

`	ext
select all old MD files
delete
`

Use:

`	ext
1. Inventory
2. Classify
3. Extract unique knowledge
4. Create canonical source
5. Validate coverage
6. Mark old source SUPERSEDED
7. Archive
8. Observe one cleanup cycle
9. Delete only proven noise/duplicates
`

This prevents accidental knowledge loss.

---

# 24. Vertical Documentation Policy

SCRIPE should no longer maintain separate "Vertical universes" that duplicate shared platform truth.

Venue, Academy, Football Intelligence, etc. remain valid product/domain concerns.

But they should reference shared foundations.

Example:

`	ext
Academy
→ Party for people
→ HRMS for staff
→ Finance for invoices/payments
→ Catalog for offerings/pricing
→ Booking for reservation truth
`

Academy documentation must not redefine those modules.

If an old Vertical/ folder contains unique product knowledge:

`	ext
extract
normalize
move to correct canonical module/product location
archive old folder
`

---

# 25. AI Context Policy

Do NOT maintain giant AI context files that independently duplicate the whole project.

Instead create:

`	ext
PROJECT_CONTEXT_BOOTSTRAP.md
`

Its job is to tell an AI:

`	ext
what SCRIPE is
where authoritative sources are
what precedence rules apply
current active workstreams
important non-negotiable architecture
open decisions
how to navigate the Pack
`

The AI bootstrap should link to canonical sources rather than reproduce everything.

---

# 26. AI Agent Rules

Any AI working on SCRIPE must:

1. read  0_START_HERE/README.md;
2. read Source of Truth & Precedence;
3. identify relevant canonical module sources;
4. inspect code when implementation truth matters;
5. distinguish AS_BUILT from TARGET;
6. never silently resolve source conflicts;
7. never revive SUPERSEDED decisions;
8. never treat an implementation plan as permanent architecture;
9. never claim functionality exists without code/test evidence;
10. update or recommend updates to traceability when implementation changes reality.

---

# 27. Universal Handoff Rule

Any new AI or engineering session should need only:

`	ext
PROJECT_CONTEXT_BOOTSTRAP.md
+
relevant Source Pack files
+
current repository
+
active workstream handoff if applicable
`

Conversation history should be optional context, never required project infrastructure.

---

# 28. Naming Convention

Avoid names such as:

`	ext
Ultimate
Super Ultimate
Final Final
Master Final V7
New Current
Really Current
`

Use stable canonical names.

Examples:

`	ext
MASTER_PRD.md
MASTER_ARD.md
MASTER_ERD.md
CRM_SPEC.md
VENUE_SPEC.md
DECISION_REGISTER.md
CURRENT_STATE_SUMMARY.md
`

Versioning belongs in Git/history, not filenames, except dated snapshots.

For snapshots:

`	ext
AS_BUILT_2026-10-06.md
`

---

# 29. Document Header Standard

Every canonical document should contain:

`	ext
Title
Truth Type
Lifecycle Status
Owner
Last Reviewed
Related Decisions
Supersedes
Superseded By
Relevant Modules
`

Example:

`	ext
Title: CRM Architecture
Truth Type: TARGET
Lifecycle Status: CURRENT
Owner: CRM
Last Reviewed: 2026-10-06
Related Decisions:
- DEC-CRM-001
- DEC-PARTY-002
`

---

# 30. Change Governance

A change should update only the necessary truth layer.

Example:

A developer adds an API endpoint.

Update:

`	ext
AS_BUILT/API catalog
`

Do NOT modify PRD unless product behavior changed.

A product decision adds refunds.

Update:

`	ext
PRD
Finance module spec
business rules
possibly architecture/data
`

Implementation follows afterward.

---

# 31. Definition of Canonical

A document is canonical only when:

`	ext
it has a defined owner
its truth type is clear
its lifecycle is CURRENT
its scope is unique
it does not conflict with higher authority
it is referenced by the Source Map
`

Simply being inside the project directory does NOT make a document canonical.

---

# 32. Source Map

Maintain:

`	ext
00_START_HERE/DOCUMENT_MAP.md
`

For each concern:

| Concern | Canonical Source | Truth Type | Status |
|---|---|---|---|
| Company strategy | Company Strategy | GOVERNING | CURRENT |
| Product requirements | Master PRD | GOVERNING | CURRENT |
| Architecture | Master ARD | GOVERNING | CURRENT |
| CRM target | CRM Architecture | TARGET | CURRENT |
| Current implementation | AS_BUILT Snapshot | AS_BUILT | CURRENT |
| Venue refactor | Venue Active Workstream | EXECUTION | CURRENT |

This becomes the navigation layer for humans and AI.

---

# 33. What Must Never Happen Again

The new documentation system must prevent:

`	ext
multiple "master" plans disagreeing
AI selecting an old plan because its filename sounds authoritative
implementation plans redefining architecture
current code being assumed from future plans
target architecture being assumed implemented
business rules copied across modules
duplicate Person/Customer concepts appearing because ownership is unclear
Jira becoming the only place requirements live
conversation memory becoming required project context
`

---

# 34. Migration Principle for Current SCRIPE Documents

Existing SCRIPE material is considered:

`	ext
UNCLASSIFIED LEGACY KNOWLEDGE
`

until reviewed.

Do not assume old documentation is wrong.

Do not assume it is current.

For each existing source determine:

`	ext
Unique knowledge?
Still valid?
Superseded?
Implementation-only?
Historical?
Conflicts with current decision?
`

Then migrate its useful knowledge into the new Pack.

---

# 35. Initial Current Workstream Exception

At the time this governance is introduced:

`	ext
Venue / Booking R1 Refactor
`

is already active.

It should continue.

Its implementation plan remains an active EXECUTION source until the workstream closes.

The canonicalization initiative must not block it unless a critical architecture conflict is discovered.

New major implementation workstreams such as:

`	ext
CRM extraction
Sports Core
Academy
`

should preferably begin after their relevant canonical target documents are established.

---

# 36. Final Governing Principle

SCRIPE documentation should operate under this model:

`	ext
WHY / WHAT
Product Truth
        ↓
HOW IT SHOULD BE BUILT
Architecture Truth
        ↓
WHAT DATA / CONTRACTS MEAN
Domain + Data + API Truth
        ↓
WHAT EXISTS TODAY
AS_BUILT Truth
        ↓
WHAT WE ARE CHANGING NOW
Execution Truth
        ↓
WHAT ENGINEERS DO
Jira / Code / Tests
`

No layer should silently redefine the layer above it.

---

# 37. Desired End State

When the canonicalization effort is complete:

- there is one obvious place to start;
- every major business rule has one owner;
- every module has one canonical specification;
- target and current state are separate;
- active execution is clearly visible;
- archived plans cannot override current truth;
- any AI can onboard from the Pack;
- old conversations are not required;
- Jira is traceable to requirements;
- code is traceable to architecture;
- tests are traceable to business behavior;
- SCRIPE can evolve without documentation chaos.
