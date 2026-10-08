# Entitlements — Technical Surface Dossier / Investigation Queue

**Truth state:** `TREE_VERIFIED`; `DETAILED_BEHAVIOR_NOT_YET_AUDITED` except named source references. **Purpose:** Prevent omitted modules from disappearing from the future long-form pack.

## Actual top-level code sources

- GitHub snapshot: [backend module](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Entitlements/) at SHA `d5fc2468b3393ff35d67cb2724342eb49dd89943`.
- Host controllers: [controller namespace](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Entitlements/) when present.
- Module tree: **999 files**, **67 `Entities/*.cs` records**, **34 named host controllers**, **61 `.cs` test files under corresponding named test project (approximate)**. The file counts include enums/migration snapshots/scaffolds; do not infer domain completeness.

## Named features requiring deep audit

- Domain source-name inventory: Edition, EditionPrice, Feature, TenantSubscription, TenantPlan, TenantPlanPrice, Invoice, CommissionInvoice, PlatformLead, LeadActivity, LeadCommunicationLog, PendingSignupSession.
- Routes/entrypoint inventory summary: 34 controllers, including Leads, SignupCheckout, Subscriptions, Editions, Onboarding.
- Structural interpretation: **Platform licensing and commercial control; legacy sales and tenant-created price semantics require extraction classification.**

## Required dossier completion checklist / no implied implementation

| Feature dimension | Evidence required | Status |
|---|---|---|
| Business outcomes, personas, UX journeys | Source approved spec + interviewed roles | NEEDS_RECONCILIATION |
| Entire backend entrypoints | Controller/Minimal API/queue/import paths and actions | NOT_FULLY_AUDITED |
| Commands and queries | Handler class and request/response + side effects | NOT_FULLY_AUDITED |
| Domain / aggregate invariants | Entities/value objects/state transitions | NOT_FULLY_AUDITED |
| EF and DB providers | Configuration/index/check constraints/migrations | NOT_FULLY_AUDITED |
| Tenant/security/field permissions | Context/filter/guard+negative tests | NOT_FULLY_AUDITED |
| Events/outbox/inbox integrations | Correlation, idempotency, retries and failure semantics | NOT_FULLY_AUDITED |
| Frontend UX parity | View, data service, roles, EN/AR/RTL, errors | NOT_FULLY_AUDITED |
| Cross-module dependencies | Readers/events/projections; no illicit FK | NOT_FULLY_AUDITED |
| Operational and data quality | Observability, audit, PII, retention, migrations | NOT_FULLY_AUDITED |
| Automated verification | Unit, integration, three-provider DB, UI E2E | NOT_EXECUTED |
| Target feature decomposition | Requirement IDs linked to owner/decision | WORK IN PROGRESS |

## Workstream disposition

- **Current build priority:** Refer to `03_ROADMAP/EXECUTION_DEPENDENCY_ROADMAP.md`; named entity ≠ ready feature.
- **Source conflicts:** Cross-check `docs.zip`, master PRD/ARD and specialized resources with code before copying functionality into target docs.
- **Completion policy:** Replace `NOT_FULLY_AUDITED` only after recording exact code path, class/member, observed evidence and date; no bulk status promotions.
