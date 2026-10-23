# Module-by-Module Long-Term Documentation Coverage

**Scope:** SCRIPE technology company, shared enterprise foundation, current sports verticals, client-specific solutions. `NOT_YET_DEEP_AUDITED` means **no claim of absence**; module names come from existing project reference/audit and selected GitHub checks, not a full execution certification.

| Module / product | Responsibility | Initial evidence posture | Current documentation priority |
|---|---|---|---|
| SCRIPE company/business model | Platform products, standalone tailored systems, services and partnerships | Company Identity CURRENT reference, founder direction | Foundation context — NOW |
| Identity | Authentication, actors/membership, permissions, platform-vs-tenant context | Existing inspected architecture and project audits; not freshly deep audited | Required boundary validation |
| Entitlements | SCRIPE SaaS editions, tenant subscriptions, feature access, quota, provisioning | Existing `PlatformLead` is incorrectly located here for future CRM | CRM migration P0 |
| PartyKernel | Canonical people/organizations, contact channels, relationships, safe merge | GitHub code reviewed; many gaps tracked | **FIRST build/design critical path** |
| CRM (shared business foundation) | Leads, inquiries, accounts/contacts via Party, opportunities, pipelines, sales lifecycle | No standalone CRM module found in earlier reviewed main; Entitlements has legacy leads | **NEXT; PRD/ARD in parallel** |
| HRMS | Staff employment/assignments, workforce policies | `StaffMember` code has own name/email, no Party link | **AFTER CRM critical path** |
| OrganizationCore | Operating hierarchy, branches, departments, sites | Project blueprint + prior audit; not reverified | Interface for CRM/HRMS |
| CustomFields | Typed and governed custom business attributes | Project audit and previous integration refs | Reuse; prevent redefining canonical identity |
| Venue | Facility/resource operations and booking, including financial consequences | Active parallel refactor, reviewed CustomerPicker | Follow-up after CRM/HRMS; do not interfere now |
| Finance | Tenant operational money, billing details and receipts | Existing code/report; not end-to-end revalidated in this workbench | Venue/Finance ordering open |
| CatalogPricing | Tenant business offerings, price books, quote calculation | Existing code and ownership reference; details require audit | Integration dependencies across CRM and Venue |
| Communication | Human-facing delivery, templates, delivery logs | Existing partial module, not deep audited here | Contact/CRM handoff contract |
| Integrations | Machine connections, webhooks, import/exports | Existing module, not deep audited here | CRM intake/event handoffs |
| Compliance | Audit, privacy, retention and controls | Existing module, not deep audited here | Party sensitive-data gate |
| Media | Storage primitives | Existing module, not deep audited here | Cross-module reference |
| Documents | Document lifecycle and compliance semantics | Planned/separate foundation; current code status re-check needed | Track, not current build priority |
| Workflow | Reusable approvals and orchestration | Planned foundation; current runtime status re-check needed | Controlled CRM provisioning dependency |
| WorkManagement | Generic operational tasks/checklists | Source modules exist but maturity from past audit low | CRM activities should not be duplicated blindly |
| Analytics | Metrics/projections/reporting | Existing basic events/metrics; partial | CRM reports as read models, not truth |
| Inventory | Cross-industry inventory/equipment | Future target; present implementation not inspected | Roadmap |
| ServiceManagement | Service tickets/operational support | Future target; present implementation not inspected | Roadmap |
| Marketplace and Plugins | Ecosystem/extensions | Existing partial systems; not deep audited | Roadmap, no production-complete claims |
| Academy Operations | Program/enrollment/group/sessions/attendance | Specialized master blueprints; as-built recency unknown | Roadmap, Party guardian dependency |
| Sports Core | Sports/athlete/coach domain primitives | Specialized target docs; as-built recency unknown | Roadmap |
| Football Intelligence | Football-specific evaluations/trials/development | Specialized target docs; as-built recency unknown | Roadmap |
| Future verticals | Beyond sports, justified by customer/product fit | Company direction, not feature implementation | Prospect discovery only |
| Custom client deployments | Dedicated systems, reused platform parts when suitable | Company positioning approved as strategy | CRM business offering + fulfillment design |

## Per-module completion checklist

A module dossier is **not complete** until each applicable feature has:

- stable business definition, users and end-to-end operator journeys;
- documented current source paths and runtime/test confidence;
- data owner and ERD/data-dictionary lineage;
- state machine and invariant catalog;
- APIs, permissions, feature gates, tenant/security scope and field policies;
- frontend screens, accessible localized workflows and error behaviors;
- events, integrations, retries, operational monitoring and cost profile;
- migrations, forward/rollback, compatibility and data-quality handling;
- feature-level status, dependency, acceptance tests and release gate;
- explicit conflict disposition for existing docs.zip/July blueprints.

Missing modules are marked `NOT_AUDITED` rather than populated with invented entity/API names. A large master source pack is generated from audited module dossiers and approved cross-module decision registers, not by copying conflicting old source blocks together.
