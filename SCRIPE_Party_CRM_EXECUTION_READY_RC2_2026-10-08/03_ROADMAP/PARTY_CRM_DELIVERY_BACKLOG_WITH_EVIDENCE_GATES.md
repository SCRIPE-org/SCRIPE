# Party → CRM Execution Backlog with Evidence-Based Gates

> **Snapshot:** 2026-10-08. **Status:** DRAFT / discussion-ready, not executable specification until approved. **Truth tags:** `AS_BUILT_CODE`, `TARGET_APPROVED`, `TARGET_PROPOSED`, `VALIDATION_REQUIRED`. No tests, SQL migrations, live data or production runtime were executed for this Phase 1 documentation update. **Security:** sensitive party data never belongs in examples, public logs or uncontrolled indexes.

**This is a proposed implementation order**, not permission to modify production and not a replacement for an approved sprint. Work in the long-term source pack continues across every horizontal/vertical independently of the first implementation path. W0 is an evidence/decision stage, W1 Party remediation, W2 shared CRM core, W3 SCRIPE HQ migration and fulfillment, W4 HRMS and Venue/Finance follow-up. **W0/W1 decisions may be completed in parallel with CRM product specification.**

## Prioritized tickets (draft planning IDs, not actual Jira issue IDs)

| Wave | Work ID | Concrete deliverable | Dependency | Acceptance evidence | Priority |
|---|---|---|---|---|---|
| W0 | P-AUD-01 | Count Party root/profile orphan/type mismatch per tenant, including inactive and soft-deleted | Party DB clone | SQL per provider + redacted counts + mapping | P0 |
| W0 | P-AUD-02 | Audit cross-module PartyId and historical invoice/booking references | Party, Venue, Finance, Catalog | Orphan/dangling scalar-reference report | P0 |
| W0 | P-AUD-03 | Capture Party API routes, permission mapping, caller map and actual tests | Backend Host/Party | Route+permission matrix, test status | P0 |
| W0 | P-AUD-04 | Inspect live supported DB provider versions/collations and migration graph | DB configuration | 3-provider migration baseline | P0 |
| W0 | P-DEC-01 | Approve minimal Person/Organization payload and name semantics | ADR-002 | Approved field contract | P0 |
| W0 | P-DEC-02 | Approve contact normalization, purpose, verification and privacy | P-DEC-01 | Approved ADR/contact matrix | P0 |
| W0 | P-DEC-03 | Approve identifiers, uniqueness and protected search | Compliance, P-DEC-02 | Jurisdiction/test matrix and ADR | P0 |
| W0 | P-DEC-04 | Approve safe deletion/merge historical reference policy | Finance, Compliance | Reference retention and merger decisions | P0 |
| W1 | P-IMP-01 | Add atomic Person+Party and Organization+Party create commands | P-DEC-01 | Transaction rollback + 3-provider tests | P0 |
| W1 | P-IMP-02 | Forbid Party.Type and subtype PartyId mutation | P-IMP-01 | Negative API and domain tests | P0 |
| W1 | P-IMP-03 | Add canonical FullName without fabricating names; plan legacy backfill | P-DEC-01 | Arabic/English names roundtrip + migration | P0 |
| W1 | P-IMP-04 | Add typed contact values/normalization and preferred constraints | P-DEC-02 | Phone/email unit + index/provider tests | P0 |
| W1 | P-IMP-05 | Create permission-limited Party directory/search/read contracts | P-IMP-03,P-IMP-04 | Tenant escape negative + masked lookup tests | P0 |
| W1 | P-IMP-06 | Implement deterministic source link + early duplicate suggestions | P-DEC-03 | Concurrent import/idempotency tests | P0 |
| W1 | P-IMP-07 | Add reusable contact-facts reader for contextual readiness | P-IMP-04 | CRM/venue consumer contract tests | P0 |
| W1 | P-IMP-08 | Protect Party purge before historical finance reference semantics resolved | P-DEC-04 | Deletion after retained invoice test | P0 |
| W1 | P-UX-01 | Replace generic Party create flow with integrated Person/Organization creation | P-IMP-01 | RTL accessible E2E; no GUID forms | P0 |
| W1 | P-UX-02 | Provide name+phone Party reuse UI for later Venue integration | P-IMP-04,P-IMP-05 | No duplicate Party created during QuickCreate | P0 |
| W2 | C-DEC-01 | Approve Lead/Inquiry vs Opportunity vs Account/Contact definitions | Party contract | Founder-approved CRM PRD decision | P0 |
| W2 | C-DEC-02 | Approve pipeline stage semantics and multi-motion outcomes | C-DEC-01 | Stage+outcome ADR | P0 |
| W2 | C-DEC-03 | Approve CRM ownership/team/record sharing model and billing boundary | Identity,Party | Threat model + RBAC matrix | P0 |
| W2 | C-IMP-01 | Create CRM module projects, DI, DbContext and migrations | C-DEC-01 | Provider migration + architecture rule tests | P0 |
| W2 | C-IMP-02 | Implement lead/inquiry ingestion, qualification, activity, assignment | C-IMP-01 | API scenario, audit, idempotency | P0 |
| W2 | C-IMP-03 | Implement Party-backed account/contact lookup and linkage | P-IMP-05,C-IMP-01 | No identity duplication + tenant isolation | P0 |
| W2 | C-IMP-04 | Implement Opportunity/Pipeline transition engine and audit | C-DEC-02,C-IMP-01 | Concurrent stage guard + transition tests | P0 |
| W2 | C-UX-01 | Deliver lead+account+opportunity business workbench EN/AR/RTL | C-IMP-02,C-IMP-03,C-IMP-04 | E2E lead→opportunity→won/lost | P0 |
| W3 | C-LEG-01 | Inventory legacy PlatformLead/Activity/CommunicationLog and conversions | DB clone + legacy code | Redacted counts, status maps, anomalies | P0 |
| W3 | C-LEG-02 | Build idempotent historical HQ-tenant CRM backfill and mapping | C-IMP-02,C-LEG-01 | Checksum/reconcile no lost records | P0 |
| W3 | C-LEG-03 | Cut over Contact Sales to trusted SCRIPE HQ CRM intake | C-LEG-02 | Public ingress E2E, existing tenant upsell | P0 |
| W3 | C-PROV-01 | Implement durable provisioning request (separate from Won) | C-DEC-02,C-IMP-04 | Persist intent + correlation + outbox | P0 |
| W3 | C-PROV-02 | Build privileged Control Plane adapter and replay-safe results | C-PROV-01 | No duplicate tenants under error injection | P0 |
| W3 | C-PROV-03 | Support existing-tenant expansion vs new SaaS tenant create | C-PROV-02 | Existing TenantId never replaced | P0 |
| W3 | C-CUSTOM-01 | Support custom services / web apps / partnerships Won handoff | C-DEC-02 | No SaaS provisioning on non-SaaS outcomes | P0 |
| W3 | C-QA-01 | Run integration security, tenancy, concurrency, migration/rollback suite | All W1-W3 | All supported provider/role journeys passed | P0 |
| W4 | H-DEC-01 | Approve PartyPerson ↔ HRMS StaffMember link and employment semantics | CRM W2 gate | HRMS ARD/ERD decision | P1 |
| W4 | H-IMP-01 | Link StaffMember to Party without copying canonical identities | H-DEC-01 | Backfill and multiple employment/test coverage | P1 |
| W4 | D-ALL-01 | Deepen module evidence dossiers by dependency order | Docs Phase1 | Module-by-module source-backed feature sheets | P1 |
| W4 | VF-DEC-01 | Sequence Venue/Finance closure based on booking/payment dependencies | Current Venue active refactor | Approved Venue/Finance wave plan | P1 |

## Definition of Done (engineering / documentation)

`Spec`: exact product story, actor, authorized context, accepted business state, prerequisites, failure matrix, implementation owner and test plan approved. `Code`: owning module only, no cross-module FK or navigation, security and concurrency proven with negative tests, migration version tracked. `Test`: provider-aware build/test output and runtime E2E for all affected user journeys. `Evidence`: source commit, database revision, test logs, screening/quality defects, accepted rollout and rollback. A Jira Done status alone is insufficient.

## Dependency graph

```mermaid
flowchart TD
 ADR1[ADR-001 Shared CRM and HQ Tenant] --> Models[Party and CRM domain ownership]
 ADR2[ADR-002 Atomic Party] --> Pcreate[Atomic Party creation]
 ADR3[ADR-003 Contextual readiness] --> Pfacts[Party contact fact contracts]
 Audit[Current code and DB baseline] --> Pcreate
 Models --> Psearch[Party resolution + safe search]
 Pcreate --> Psearch
 Pfacts --> Psearch
 Psearch --> CRM[Shared CRM Lead + Opportunity]
 CRM --> Legacy[Legacy Entitlements migration]
 Legacy --> HQ[HQ Public Contact Sales cutover]
 CRM --> Fulfillment[Won ≠ Provisioned + durable requests]
 HQ --> Fulfillment
 Fulfillment --> SaaS[Authorized new/expansion SaaS paths]
 CRM --> HRMS[HRMS Party link and staff profile]
```

## What blocks CRM W2, and what does not

**Must block production CRM workflows:** orphan/type-corrupt Party creation, cross-tenant Party disclosure, missing authorized Party resolution for customer assignment, loss-prone public intake, repeated tenant provisioning, untested schema migrations. **Need not block an initial CRM slice:** full phonetic worldwide fuzzy models, automated Party merge, complete financial general ledger, generic workflow engine, full HRMS payroll, Venue deposits configuration, universal service project delivery engine. Build extension-safe contracts now and mature broader capabilities in later approved slices.

## Measurement and signoff artifacts

Every ticket requires `EvidenceRef`, `Actor`, `SourceCommit`, `DatabaseProvider`, `RiskClass`, `TestRunId`, `Result`, `Rollback`, and `SignoffOwner`. Current state of **all tickets is PROPOSED/NOT EXECUTED**. An agent may prepare implementation PR only when target decisions are approved. Use architectural decision records for semantic changes, not comments in the ticket description.
