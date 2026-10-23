# Identity — Technical Surface Dossier / Investigation Queue

**Truth state:** `TREE_VERIFIED`; `DETAILED_BEHAVIOR_NOT_YET_AUDITED` except named source references. **Purpose:** Prevent omitted modules from disappearing from the future long-form pack.

## Actual top-level code sources

- GitHub snapshot: [backend module](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Identity/) at SHA `d5fc2468b3393ff35d67cb2724342eb49dd89943`.
- Host controllers: [controller namespace](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Identity/) when present.
- Module tree: **777 files**, **41 `Entities/*.cs` records**, **8 named host controllers**, **62 `.cs` test files under corresponding named test project (approximate)**. The file counts include enums/migration snapshots/scaffolds; do not infer domain completeness.

## Named features requiring deep audit

- Domain source-name inventory: Admin, User, Tenant, TenantMembership, Role, Permission, IdentityProvider, OAuthApplication, OperationalScopeGrant, Workspace, MenuItem.
- Routes/entrypoint inventory summary: Admins, IdentityContext, IdentityProviders, OAuthApplications, Permissions, Roles, UserGroups, Users.
- Structural interpretation: **Auth and tenant membership/system workspaces; exact privileged platform-to-tenant access must be reviewed.**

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
