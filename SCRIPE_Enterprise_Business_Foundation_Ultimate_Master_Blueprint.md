# SCRIPE Enterprise Business Foundation — Ultimate Master Blueprint

> **Document type:** Ultimate Master Decision Record / Product Architecture Bible / Release 1 Operating Model / Agile Execution Blueprint  
> **Project:** SCRIPE  
> **Release:** Release 1 — Enterprise Business Foundation  
> **Version:** v2 Ultimate  
> **Date:** 2026-07-02  
> **Language:** Arabic operational commentary + English technical taxonomy  
> **Purpose:** This is the strongest single-source reference created from the SCRIPE Phase 0 → Release 1 strategy conversation. It captures the **result of the discussion**, not a transcript of the questions.

---

# 0. Non-Negotiable Intent

This file exists because SCRIPE must not drift, hallucinate, or forget what was decided. It is not a prompt, not a brainstorm, not a thin PRD, and not a generic SaaS checklist. It is the authoritative operating reference for the first enterprise business foundation release.

The central decision is:

```text
SCRIPE Release 1 must transform the platform from a strong infrastructure/control-plane foundation
into an enterprise-grade horizontal business foundation.
```

This does **not** mean building a weak MVP. The rule is:

```text
Every module may start with foundational functional depth,
but its boundaries, data model, security, permissions, auditability, extensibility,
analytics, UI/UX, testing, and documentation must be production-grade from day one.
```

The founder's governing constraint is accepted:

```text
We are not rushing.
We are building correctly.
Refactor comes before new business implementation.
Architecture must support enterprise scale and future microservices from day one.
```

---

# 1. Source-of-Truth Protocol

## 1.1 What this document controls

This document controls product and architecture decisions for Release 1:

- Business operating model.
- Tenant/SubTenant/Branch rules.
- Platform/Tenant/Customer actor model.
- Admin/User/Staff/Contact semantics.
- PlatformEdition, TenantOffering, CustomerPlan, SubTenantPackage naming.
- Billing and commission boundaries.
- Module ownership and module boundaries.
- Refactor order.
- Release phases and agile hierarchy.
- Definition of Done and implementation gates.
- Anti-hallucination constraints for agents.

## 1.2 What this document does not override

This document does not magically prove implementation exists. Code and tests remain implementation truth. Therefore:

```text
Product decision truth = this MD.
Implementation truth = current code + tests + runtime behavior.
Operational readiness truth = smoke tests + deployment verification.
```

If an AI agent, developer, or document claims a feature exists, it must be checked against code/tests. If code contradicts this MD, that code may be legacy or out of date; do not change the decision silently. Create an ADR or update this MD deliberately.

## 1.3 Anti-hallucination rule

No one may claim that CRM, HRMS, Finance, Inventory, Documents, Workflow, Analytics Builder, or ServiceManagement are production-ready business modules until they are implemented, tested, documented, permission-gated, feature-gated, audited, localized, and accepted under the DoD in this document.

---

# 2. Input Evidence and Resource Map

The following files and project resources informed the blueprint. This table does not make every claim inside those files automatically true; it defines how each should be used.

| Input | Role | How to use |
| --- | --- | --- |
| book.md | Current living documentation with Identity/Admin/User, tenant hierarchy, PBAC/RBAC/ABAC/GBAC, permissions, deployment, domain model and technical docs. | Use as current project documentation, but validate against code/tests before implementation. |
| SCRIPE_Backend_Business_Reality_Audit.md | Audit identifying business reality gaps, Entitlements God-module risk, phantom modules and missing business modules. | Use to avoid repeating old mistakes. |
| SCRIPE_Backend_PostFix_Delta_Audit.md | Post-fix delta report showing improvements and remaining gaps. | Use to know Phase 0 stabilization state. |
| SCRIPE_Phase0_Runtime_Tests_And_Architecture_Stabilization.md | Runtime test and architecture stabilization findings. | Use to confirm Phase 0 closure baseline. |
| SCRIPE_Entitlements_Boundary_And_Decomposition_Map.md | Boundary plan for Entitlements extraction/fencing. | Use for PlatformEdition vs CustomerPlan/Finance separation. |
| SCRIPE_Microservices_Proof_Pack.md | Microservices readiness proof pack and limitations. | Use for deployment readiness classification, not as product module guide. |
| scripe_business_model.md | Business model and revenue streams. | Use for monetization/commission context; verify any market claims externally before sales material. |
| scripe_product_knowledge_base.md | Product positioning and capability context. | Use for narrative and product category framing, with verified/current flags. |
| AGENTS.md | Agent rules and code contribution workflow. | Use for future agent execution constraints. |


---

# 3. Executive Summary — Locked Direction

SCRIPE has a strong platform/control-plane base, but the founder correctly identified that the project must not remain only Identity + Entitlements + Compliance + Marketplace + Plugins. Release 1 must add real business-operational primitives.

The locked direction:

```text
Direction C: Vertical-ready horizontal business foundation.
```

This means SCRIPE will not choose Healthcare, Real Estate, Education, ERP, or any other deep vertical first. It will build the horizontal foundation every serious vertical will need:

- Organization and branch hierarchy.
- HRMS core/staff profiles.
- CRM.
- Documents.
- Service requests/cases.
- Workflow and approvals.
- Catalog.
- Finance.
- Inventory.
- Communication.
- Integrations.
- Custom fields.
- Work management.
- Analytics and report builder.

---

# 4. Current Reality vs Release 1 Target

## 4.1 Current known reality

Current SCRIPE is treated as a strong core platform with these existing core modules:

| Module | Current role | Release 1 posture |
| --- | --- | --- |
| Identity | Current core module | Keep auth, admin/user identities, roles, permissions, tenant identity context. Do not keep Communication or business HR/CRM inside it. |
| Entitlements | Current core module | Keep PlatformEdition, PlatformSubscription, platform feature gates, platform quotas, platform invoices/payments. Do not own tenant business invoices/customer plans long-term. |
| Compliance | Current core module | Keep consent, DSR, retention, data governance hooks. Must integrate with all new modules. |
| Plugins | Current core module | Keep foundation, but do not make it Release 1 focus. Future extensibility depends on Integration/API contracts. |
| Marketplace | Current core module | Keep foundation, but do not confuse marketplace commission with tenant business commission until boundaries are clean. |


## 4.2 Release 1 target state

Release 1 adds/refactors these horizontal modules:

| # | Module | Phase | Type | Mission |
| --- | --- | --- | --- | --- |
| 1 | Communication | Phase 1 — Foundation Refactor | Refactored horizontal capability | Own every human-facing message capability: email, notifications, message templates, delivery logs, preferences, SMS/WhatsApp provider adapters, and communication timelines. It must not remain hidden inside Identity. |
| 2 | Integrations | Phase 1 — Foundation Refactor | Refactored horizontal capability | Own system-to-system connectivity: outgoing webhooks, incoming webhooks, API keys, connector credentials, external provider callbacks, event delivery, replay protection, connector logs, and integration health. |
| 3 | Media | Phase 1 — Foundation Refactor | Refactored horizontal foundation | Own binary/blob/file infrastructure only: upload, download, storage provider abstraction, virus scan hooks, file metadata, access URLs, and storage quotas. Business document semantics belong to Documents, not Media. |
| 4 | Organization | Phase 2 — Business Foundation Kernel | New horizontal business module | Own the internal operational structure of a tenant or the platform organization: branches, departments, teams, locations, regions, org units, branch hierarchy, and allocation boundaries. |
| 5 | HRMS | Phase 2 — Business Foundation Kernel | New horizontal business module | Own employee/staff business profiles for tenant and platform organizations. Release 1 implements HRMS core, not payroll/attendance/recruitment depth, while keeping the full HRMS name and enterprise extensibility. |
| 6 | CustomFields | Phase 2 — Business Foundation Kernel | New horizontal engine | Own tenant-configurable metadata safely across all business modules. It must be a real enterprise engine, not random MetadataJson hidden in each module. |
| 7 | WorkManagement | Phase 2 — Business Foundation Kernel | New horizontal business module | Own reusable work primitives: tasks, assignments, notes, comments, mentions, tags, entity timelines, follow-ups, and operational ownership used by CRM, Documents, ServiceManagement, Finance, HRMS, and Inventory. |
| 8 | Analytics | Phase 2 + Phase 10 | New horizontal engine | Own dashboards, metrics, widgets, saved reports, report builder foundation, exports, snapshots, and permission-aware analytics across every module. Analytics starts from day one; it does not wait until the end. |
| 9 | CRM | Phase 3 — CRM | New horizontal business module | Own commercial relationship management for both platform sales and tenant business sales with separated bounded areas/tables: PlatformSales and TenantCRM. It is the engine for leads, accounts, contacts, opportunities, activities, and conversion flows. |
| 10 | Documents | Phase 4 — Documents | New horizontal business module | Own business documents: versioning, requirements, visibility, approval, expiry, access grants, related entities, and document lifecycle. It uses Media for binary storage but owns business semantics. |
| 11 | ServiceManagement | Phase 5 — Service Management | New horizontal business module | Own service requests/cases across industries: support tickets, operational requests, customer cases, internal cases, service lifecycle, SLA fields, escalation hooks, requester/assignee relationships, and public/internal comments. |
| 12 | Workflow | Phase 6 — Workflow / Approvals | New horizontal engine | Own business process definitions, transitions, approval requests, approver policies, status transitions, sequential/parallel foundations, delegation, escalation, and decision audit. Release 1 starts as a builder-capable foundation without overbuilding a visual monster. |
| 13 | Catalog | Phase 7 — Catalog | New horizontal business module | Own what can be sold, packaged, priced, subscribed to, or stocked: products, services, packages, offerings, price books, prices, tax categories, discount rules, and tenant/customer/subtenant plan definitions. |
| 14 | Finance | Phase 8 — Finance | New horizontal business module | Own tenant-to-customer/subtenant business billing: customer invoices, payments, receipts, refunds, credit notes, commissions, settlements, payment gateway connections, tax basics, and future ledger readiness. |
| 15 | Inventory | Phase 9 — Inventory | New horizontal business module | Own physical/digital stock operations: warehouses, stock locations, inventory items, balances, movements, transfers, adjustments, reservations, expiry support, and batch/serial foundations. Catalog defines sellable items; Inventory manages quantity and movement. |


---

# 5. Locked Decisions Register

This is the decision register. It is intentionally explicit. Future agents must not reopen these decisions casually.

| ID | Area | Decision | Status | Affected areas | Reason |
| --- | --- | --- | --- | --- | --- |
| D001 | Release direction | SCRIPE Release 1 becomes Enterprise Business Foundation, not just infrastructure starter. | Locked | All modules | Prevents building verticals before horizontal core. |
| D002 | Refactor first | Foundation refactor happens before any new business module implementation. | Locked | Communication, Integrations, Media, Identity, Entitlements | Prevents new features depending on wrong boundaries. |
| D003 | Module names | Use full business names CRM, HRMS, Finance, Inventory; never append Lite to product/module names. | Locked | All product surfaces | The scope may be foundational, but brand/architecture stays enterprise. |
| D004 | Tenant vs branch | Tenant/SubTenant is business/workspace/commercial boundary; Branch is operational/access/reporting boundary. | Locked | Tenancy, Organization | Avoids catastrophic hierarchy misuse. |
| D005 | SubTenant access | Parent sees child metadata by default; business data requires delegated/audited drill-down. | Locked | Tenancy, Security | Protects child tenant trust and privacy. |
| D006 | Platform support | Support access is tenant-configurable: disabled, reason+audit, tenant approval, emergency break-glass. | Locked | Identity, Tenancy, Security | Enterprise customers need control. |
| D007 | Identity semantics | Admin is backoffice/operator login. User is portal/end-user login. StaffMember and Contact are business profiles linked optionally. | Locked | Identity, HRMS, CRM | Prevents table/name confusion. |
| D008 | Do not rename now | Do not rename Admin/User tables immediately; document semantics and plan future refactor only if needed. | Locked | Identity | Avoids breaking current system prematurely. |
| D009 | Email uniqueness | Email remains unique per tenant/context; same person may be Admin in one tenant and User in another. | Locked | Identity | Supports B2B/B2C/B2B2B realities. |
| D010 | Staff login | StaffMember may exist without Admin login; link to Admin only when backoffice access is needed. | Locked | HRMS, Identity | Avoids unnecessary identities. |
| D011 | Contact login | Contact may exist without User login; link to User only when portal access is enabled. | Locked | CRM, Identity | Avoids over-provisioning portal users. |
| D012 | PlatformEdition | PlatformEdition is SCRIPE-to-tenant plan; it controls modules, quotas, feature gates, commission, subtenant rights. | Locked | Entitlements | Keeps platform monetization clear. |
| D013 | Tenant offerings | Tenants create CustomerPlans/ServicePackages/SubTenantPackages, not Editions. | Locked | Catalog, Finance | Avoids Edition naming conflict. |
| D014 | Billing models | Architecture supports pure SaaS subscription, tenant direct collection + commission, and platform-facilitated collection/transfer. | Locked | Entitlements, Finance | Supports B2B, B2B2C, B2B2B. |
| D015 | Default billing | Default model: Tenant pays SCRIPE. Optional next: tenant direct collection + SCRIPE commission. | Locked | Finance, Entitlements | Minimizes legal/finance complexity early. |
| D016 | Customer invoices | PlatformInvoice stays in Entitlements; CustomerInvoice belongs to Finance. | Locked | Entitlements, Finance | Prevents billing God module. |
| D017 | TenantPlan extraction | Fence existing TenantPlan/UserSubscription; build clean Catalog/Finance future model. | Locked | Entitlements, Catalog, Finance | Avoids hard break while stopping future misuse. |
| D018 | Branch quotas | Tenant quota is ceiling; branch quota is allocation; sum branch allocations cannot exceed tenant quota. | Locked | Entitlements, Organization | Provides local control under tenant limits. |
| D019 | SubTenant quotas | Child tenant allocation cannot exceed parent rights unless platform explicitly overrides. | Locked | Entitlements, Tenancy | Prevents hierarchy abuse. |
| D020 | Branch admin | Branch creation supports optional admin/manager creation/invite; not always forced. | Locked | Organization, Identity | Balances enterprise flexibility. |
| D021 | Multi-branch staff | Staff can belong to multiple branches through StaffBranchAssignment. | Locked | HRMS, Organization | Supports regional managers and shared employees. |
| D022 | Multi-branch accounts | Account can relate to multiple branches through AccountBranchRelationship. | Locked | CRM, Organization | Supports enterprise customer relationships. |
| D023 | Role inheritance | Role inheritance is allowed only inside tenant context; no platform-to-tenant or tenant-to-child automatic role inheritance. | Locked | Identity, Security | Prevents privilege escalation. |
| D024 | Separation of duties | Sensitive actions must support separation-of-duties policies and cannot approve own action where applicable. | Locked | Workflow, Finance, Documents, Security | Enterprise governance baseline. |
| D025 | Field security | Field-level restrictions are tenant-configurable inside platform-defined safe boundaries. | Locked | Identity, CustomFields, Analytics | Supports enterprise data visibility. |
| D026 | Export permissions | Export/download permissions are separate from view permissions. | Locked | All modules | Prevents data exfiltration by view-only users. |
| D027 | Communication extraction | Communication must be extracted from Identity/System boundaries. | Locked | Communication, Identity | Messages are horizontal capability, not identity. |
| D028 | Integrations extraction | Webhooks/API keys/connectors belong to Integrations, not Communication. | Locked | Integrations | Separates machine-to-machine from human messaging. |
| D029 | OpenWA | OpenWA is assessed and planned from Release 1 as a configurable/disabled Communication provider adapter, likely isolated service. | Locked | Communication | Important future messaging channel without core coupling. |
| D030 | API keys | API key foundation in Release 1; public UI/usage may remain hidden/feature-flagged. | Locked | Integrations | Builds future API platform safely. |
| D031 | CRM storage | CRM is one module with separate PlatformSales and TenantCRM bounded areas/tables. | Locked | CRM | Reuse concepts while preserving data boundary. |
| D032 | Lead conversion | PlatformLead may convert to Tenant; TenantLead may convert to Account/Contact/Opportunity or SubTenant if enabled. | Locked | CRM, Tenancy, Catalog | Supports platform sales and tenant B2B2B. |
| D033 | Organization first | Organization + HRMS Core come before CRM because CRM needs branch/staff/team assignment. | Locked | Organization, HRMS, CRM | Prevents orphan ownership. |
| D034 | CustomFields engine | CustomFields is a global engine for all modules; first integrations with CRM/Documents/ServiceManagement. | Locked | CustomFields | Avoids per-module metadata chaos. |
| D035 | WorkManagement module | Tasks, assignments, notes, comments, mentions, tags, timeline live in WorkManagement. | Locked | WorkManagement | Avoids duplicate comments/notes per module. |
| D036 | Analytics first | Analytics is built from day one with builder-capable foundation; every module emits metrics/contracts. | Locked | Analytics, All modules | Business users need dashboards. |
| D037 | Workflow parallel | Workflow/Approvals foundation starts in parallel and expands after Documents/ServiceManagement. | Locked | Workflow | Avoids rebuilding approval logic everywhere. |
| D038 | Catalog before Finance | Catalog defines what is sold; Finance invoices/pays it. | Locked | Catalog, Finance | Correct enterprise ordering. |
| D039 | Catalog before Inventory | Catalog defines item/product/service; Inventory manages quantity/location/movement. | Locked | Catalog, Inventory | Correct enterprise ownership. |
| D040 | Inventory foundation | Inventory includes warehouse, stock location, movement, reservation, transfer, adjustment, expiry and batch/serial foundation. | Locked | Inventory | Builds enterprise-ready base. |
| D041 | Finance foundation | Finance includes invoices/payments/receipts/refunds/credit notes/commissions/settlements/tax basics; ledger-ready but not full ledger first. | Locked | Finance | Avoids overbuilding accounting while preserving architecture. |
| D042 | Agile hierarchy | Official hierarchy: Release → Initiative → Epic → Feature → Story → Subtasks. | Locked | Jira/Agile | Supports big release governance. |
| D043 | Full-stack stories | Every story includes backend, frontend, tests, docs, localization, permissions, feature gates, audit, analytics, UI/UX. | Locked | Delivery | Prevents half-built backend-only features. |
| D044 | Sprint 0 | Sprint 0 is mandatory and produces master architecture, backlog, DoD, risk register, refactor plan. | Locked | Delivery | Planning is foundation. |
| D045 | Plugins/Marketplace | Existing Plugins/Marketplace remain but are not Release 1 focus. | Locked | Plugins, Marketplace | Avoids distraction before business foundation. |
| D046 | No vertical now | Do not build Healthcare/RealEstate/etc. deep vertical before horizontal foundation. | Locked | Product strategy | Avoids premature specialization. |
| D047 | Cross-module rules | Modules communicate through IDs, contracts, events, read models/proxies, not direct EF navigation or Infrastructure imports. | Locked | Architecture | Microservices-friendly from day one. |
| D048 | No cross-db FK assumption | When modules can become separate DBs/services, do not rely on cross-module FK enforcement. Use IDs/indexes/contracts/events. | Locked | Architecture, Data | Supports future microservices. |
| D049 | Audit everywhere | All sensitive changes and all security/business lifecycle transitions must audit who/what/when/where/context. | Locked | Compliance, Security | Enterprise trust baseline. |
| D050 | Docs and agents | The final MD is source for future prompts/agents; no implementation prompt should contradict it. | Locked | Operations | Prevents hallucinated rework. |


---

# 6. Decision Dependency Graph

```mermaid
flowchart TB
    D002[Refactor first] --> C[Communication extraction]
    D002 --> I[Integrations extraction]
    D002 --> M[Media boundary]
    D002 --> E[Entitlements fence]
    D004[Tenant vs Branch] --> O[Organization]
    D007[Admin/User/Staff/Contact semantics] --> H[HRMS]
    D007 --> CRM[CRM]
    D012[PlatformEdition] --> ENT[Entitlements]
    D013[Tenant Offerings] --> CAT[Catalog]
    D016[CustomerInvoice in Finance] --> FIN[Finance]
    D034[CustomFields engine] --> CRM
    D035[WorkManagement] --> CRM
    D035 --> DOC[Documents]
    D036[Analytics first] --> ALL[All business modules]
    D038[Catalog before Finance] --> FIN
    D039[Catalog before Inventory] --> INV[Inventory]
    O --> H
    H --> CRM
    CRM --> DOC
    DOC --> SM[ServiceManagement]
    WF[Workflow] --> DOC
    WF --> FIN
    CAT --> FIN
    CAT --> INV
```

---

# 7. Release 1 Phase Model

| Phase | Name | Primary rule | Outputs |
| --- | --- | --- | --- |
| Sprint 0 | Architecture & Planning | No implementation unless needed for discovery | Ultimate MD, backlog taxonomy, ADR templates, DoD/DoR, risk register, boundary maps |
| Phase 1 | Foundation Refactor | Communication, Integrations, Media, Entitlements fence, Identity semantics | Clean boundaries before business modules |
| Phase 2 | Business Foundation Kernel | Organization, HRMS Core, CustomFields, WorkManagement, Analytics foundation | Branch/staff/custom fields/tasks/metrics primitives |
| Phase 3 | CRM | PlatformSales + TenantCRM | Leads/accounts/contacts/opportunities/conversions |
| Phase 4 | Documents | Document Vault | Versioning, requirements, approvals, expiry, visibility |
| Phase 5 | ServiceManagement | Cases/Requests | SLA-ready reusable service engine |
| Phase 6 | Workflow / Approvals | Workflow engine expansion | Approval policies, transitions, decision audit |
| Phase 7 | Catalog | Items, offerings, price books, plans/packages | Defines what is sold/packaged |
| Phase 8 | Finance | Customer billing/payments/commission | Tenant business finance separated from Entitlements |
| Phase 9 | Inventory | Stock/warehouse/movement foundation | Catalog-linked inventory control |
| Phase 10 | Advanced Analytics | Builder/report expansion | Dashboards, report builder, exports, scheduling |


```mermaid
flowchart LR
    S0[Sprint 0
Architecture & Planning] --> P1[Phase 1
Foundation Refactor]
    P1 --> P2[Phase 2
Business Foundation Kernel]
    P2 --> P3[Phase 3
CRM]
    P3 --> P4[Phase 4
Documents]
    P4 --> P5[Phase 5
ServiceManagement]
    P5 --> P6[Phase 6
Workflow Expansion]
    P6 --> P7[Phase 7
Catalog]
    P7 --> P8[Phase 8
Finance]
    P8 --> P9[Phase 9
Inventory]
    P9 --> P10[Phase 10
Advanced Analytics]
```

## 7.1 Hard sequencing rule

```text
No new business module implementation starts before the Foundation Refactor plan is complete.
No CRM implementation starts before Organization + HRMS Core + CustomFields + WorkManagement + Analytics foundations are usable enough.
No Finance implementation starts before Catalog exists.
No Inventory implementation starts before Catalog exists.
```

---

# 8. Operating Model Glossary

| Term | Meaning | Must not be confused with |
|---|---|---|
| PlatformOwner | The company/person operating SCRIPE itself. | Tenant |
| PlatformStaff | Staff working for SCRIPE/platform operator. | Tenant staff |
| PlatformAdmin | Backoffice admin/operator for platform-level operations. | Tenant admin |
| Tenant | A subscribed company/workspace/customer organization. | Branch |
| SubTenant | Child workspace/business entity under a parent tenant. | Branch |
| Branch | Operational location/unit inside a tenant. | SubTenant |
| Department | Internal organizational unit. | Branch or Tenant |
| Team | Work group inside org/branch/department. | Role |
| Admin | Backoffice/operator login identity. | StaffMember |
| User | Portal/end-user login identity. | Contact |
| StaffMember | HRMS employee/staff business profile. | Admin login |
| Account | CRM customer/company/individual. | Tenant |
| Contact | Person under account or individual contact. | User login |
| PortalUser | User login linked to Contact/customer portal. | Admin |
| PlatformEdition | SCRIPE plan sold to Tenant. | CustomerPlan |
| CustomerPlan | Tenant offering sold to customer/end-user. | PlatformEdition |
| SubTenantPackage | Tenant package/plan for child workspace. | PlatformEdition |
| PlatformInvoice | Invoice from SCRIPE to Tenant. | CustomerInvoice |
| CustomerInvoice | Invoice from Tenant to Account/Customer. | PlatformInvoice |

---

# 9. Tenant / SubTenant / Branch Model

## 9.1 Governing rule

```text
Tenant/SubTenant = business, commercial, workspace, governance, or billing boundary.
Branch = operational, access, quota allocation, and reporting boundary inside a tenant.
```

## 9.2 Correct usage

### Tenant/SubTenant is correct when the entity may have:

- Its own workspace.
- Its own admins.
- Its own branding/domain.
- Its own subscription/commercial relationship.
- Its own child tenants.
- Stronger data boundary than branch.
- Reseller/franchise/agency/client structure.

### Branch is correct when the entity is:

- A physical location.
- Region/city/office/clinic/store/warehouse/campus.
- Operationally scoped under the same tenant.
- Consuming the tenant quota.
- Managed by branch manager/admin.
- Part of reports and access scope.

## 9.3 Tenant/SubTenant/Branch diagram

```mermaid
flowchart TB
    Platform[SCRIPE Platform]
    Platform --> T1[Tenant: Company A]
    Platform --> T2[Tenant: Company B]
    T1 --> ST1[SubTenant: Franchisee / Client Workspace]
    T1 --> ORG[Organization Module]
    ORG --> HQ[HQ Branch]
    ORG --> R1[Region]
    R1 --> B1[Cairo Branch]
    R1 --> B2[Alex Branch]
    B1 --> D1[Sales Department]
    D1 --> Team1[Team]
    ST1 --> STORG[Child Tenant Organization]
    STORG --> STB1[Child Branch]
```

## 9.4 Parent to child tenant access modes

| Mode | Name | Parent sees | Default? | Use case |
|---|---|---|---|---|
| L0 | No Access | Nothing beyond relationship existence | No | Strict independent tenant |
| L1 | Metadata Only | status, usage, quotas, billing state, health | Yes | Normal parent governance |
| L2 | Audited Drill-down | child context via permission + reason + audit | Optional | Support/franchise oversight |
| L3 | Delegated Admin | broad access based on contract | Optional | Managed service / reseller |

Locked default:

```text
Parent tenant gets metadata/usage/quotas/billing state by default.
Business data requires delegated/audited drill-down.
```

## 9.5 Branch scope modes

| Scope | Meaning |
|---|---|
| branch_only | Records assigned directly to the branch. |
| branch_tree | Branch + child branches. |
| department_only | Department-specific visibility. |
| team_only | Team-specific visibility. |
| assigned | Records assigned to current actor. |
| own | Records created/owned by current actor. |
| tenant_only | Entire tenant excluding child tenants. |
| tenant_tree | Tenant + child tenants where permission allows. |

## 9.6 Branch quota model

```mermaid
flowchart TD
    TQ[Tenant quota ceiling] --> BQA[Branch quota allocation]
    BQA --> B1[Cairo Branch quota]
    BQA --> B2[Alex Branch quota]
    BQA --> B3[HQ quota]
    B1 --> U1[Usage counters]
    B2 --> U2[Usage counters]
    B3 --> U3[Usage counters]
    U1 --> Check{Sum usage <= tenant ceiling?}
    U2 --> Check
    U3 --> Check
```

Rules:

- Tenant quota is always the upper ceiling.
- Branch allocation cannot exceed tenant quota.
- Sum of allocated branch quotas must not exceed tenant quota unless allocation mode allows overcommit and enforcement still checks actual usage.
- Branches consume tenant quota; branches do not own PlatformEdition.
- SubTenants have separate tenant quota allocations/inheritance.

---

# 10. Actor / Identity / Profile Model

## 10.1 Core decision

```text
Admin = backoffice/operator identity.
User = portal/end-user identity.
StaffMember = HRMS business profile.
Contact = CRM business person.
```

## 10.2 Identity-profile relationships

```mermaid
erDiagram
    ADMIN ||--o| STAFF_MEMBER : "optional link"
    USER ||--o| CONTACT : "optional link"
    STAFF_MEMBER }o--o{ BRANCH : "StaffBranchAssignment"
    ACCOUNT }o--o{ BRANCH : "AccountBranchRelationship"
    ACCOUNT ||--o{ ACCOUNT_CONTACT : has
    CONTACT ||--o{ ACCOUNT_CONTACT : belongs_to
```

## 10.3 Admin/User table naming decision

Do not rename Admin/User tables immediately. The current separation is valuable and likely tied to auth flows, permissions, controllers, and tests. Instead:

- Keep Admin as backoffice/operator identity.
- Keep User as portal/end-user identity.
- Add glossary in docs/UI copy.
- Avoid the term Client for identity tables because Client can mean OAuth client, API client, CRM customer, or legal client.

Future possible names, if a controlled refactor is approved:

| Current | Possible future semantic name | Risk |
|---|---|---|
| Admin | OperatorAccount / BackofficeUser | Medium/high migration risk |
| User | PortalUser / EndUserAccount | Medium migration risk |
| StaffMember | StaffMember / Employee | Safe new module |
| Contact | Contact | Safe new module |

## 10.4 Login rules

- StaffMember does not require Admin login.
- Contact does not require User login.
- A person may be Admin in tenant A and User in tenant B.
- Email remains unique per tenant/context.
- Workspace discovery must account for multiple memberships.
- Platform staff/admin access must not imply free visibility into tenant business data.

---

# 11. Billing / Commission / Plans Model

## 11.1 Two clean billing domains

| Domain | Owner module | Who bills whom | Main entities |
|---|---|---|---|
| Platform billing | Entitlements | SCRIPE → Tenant | PlatformEdition, PlatformSubscription, PlatformInvoice, PlatformPayment, PlatformQuota |
| Tenant business billing | Catalog + Finance | Tenant → Customer/SubTenant | CustomerPlan, SubTenantPackage, CustomerInvoice, CustomerPayment, CommissionEntry, SettlementRecord |

## 11.2 Naming model

```mermaid
flowchart LR
    SCRIPE[SCRIPE Platform] -->|sells| PE[PlatformEdition]
    PE --> Tenant[Tenant]
    Tenant -->|creates if allowed| CP[CustomerPlan / ServicePackage]
    Tenant -->|creates if allowed| STP[SubTenantPackage]
    CP --> Customer[Account / Customer / User]
    STP --> SubTenant[Child Tenant]
```

## 11.3 Payment models

| Model | Flow | Default? | Notes |
|---|---|---|---|
| Pure SaaS Subscription | Tenant pays SCRIPE. Tenant handles its customers outside SCRIPE. | Default | Simplest legal/finance model. |
| Tenant direct collection + SCRIPE commission | Customer pays tenant connected account; SCRIPE takes fee. | Next optional | Good for B2B2C/B2B2B where tenant is merchant. |
| Platform-facilitated collection/transfer | Customer pays through SCRIPE; SCRIPE transfers tenant share. | Advanced | Strong marketplace model, higher compliance complexity. |

## 11.4 Commission model

Commission applies only when:

- Tenant uses SCRIPE-managed payment rails.
- Tenant sells CustomerPlans/SubTenantPackages through platform commerce.
- Contract/PlatformEdition enables commission.
- Commission policy exists and is accepted.

Commission must be configurable by:

- Platform default.
- PlatformEdition default.
- Tenant override/contract.
- Offering/package type.
- Payment model.
- Geography/currency later.

---

# 12. Feature Gates, Quotas, Permissions, Scopes, Policies

## 12.1 Access decision pipeline

```mermaid
flowchart TD
    R[Request] --> Auth[Authenticated?]
    Auth --> F[Feature enabled for tenant/platform context?]
    F --> Q[Quota available?]
    Q --> P[Permission granted?]
    P --> S[Scope allows target record?]
    S --> ABAC[ABAC/PBAC/GBAC conditions pass?]
    ABAC --> FLS[Apply field-level restrictions]
    FLS --> Audit[Audit decision/action]
    Audit --> Result[Allow / Deny / Mask]
```

## 12.2 Definitions

| Layer | Question answered | Example |
|---|---|---|
| Feature | Is the capability available to this tenant/context? | CRM.Enabled |
| Quota | How much can they use? | CRM.MaxContacts = 5000 |
| Permission | Can this actor do this action? | crm.accounts.export |
| Scope | On which records? | branch_tree / assigned |
| ABAC/PBAC | Under what conditions? | document.classification != restricted |
| Field-level security | Which fields are visible/exportable? | hide NationalId |
| Audit | Was the decision/action recorded? | yes |

## 12.3 Feature gate rule

Feature enabled does not automatically grant user permission. It only makes permissions usable.

```text
If CRM.Enabled = false → all crm.* blocked.
If CRM.Enabled = true → check actor permission, scope, policy, field rules, quota.
```

## 12.4 Permission taxonomy

Canonical pattern:

```text
{module}.{resource}.{action}
```

Common actions:

- view
- view_details
- create
- update
- delete
- restore
- purge
- assign
- approve
- reject
- export
- download
- share
- manage
- configure
- impersonate
- drill_down

Export/download must always be separate from view.

## 12.5 Role inheritance rule

Role inheritance is allowed inside tenant only.

Forbidden:

- Platform role inheriting tenant role.
- Tenant role inheriting platform role.
- Parent tenant admin role automatically inherited inside child tenant.
- Child tenant admin role automatically inherited from parent.
- Cross-tenant inheritance.

## 12.6 Separation of duties examples

A person should not be able to:

- Create and approve their own invoice.
- Submit and approve their own document.
- Create refund and approve refund.
- Change permissions and assign those permissions to themselves without higher approval.
- Enable payment gateway and process payouts without approval.
- Open support access and approve the support session for themselves.

---

# 13. Cross-Module Architecture Rules

## 13.1 Hard boundary rules

Forbidden:

- Module A injecting Module B DbContext.
- Module A referencing Module B Infrastructure.
- Cross-module EF navigation properties.
- Cross-module hard database foreign keys assumed as runtime boundary.
- Frontend module importing another module internals.
- Business modules calling Identity internals for communication/webhook logic.

Allowed:

- Shared IDs.
- Contracts.
- Domain/integration events.
- Read models.
- Internal API/proxy with resilience.
- Core abstractions.
- UI navigation by route.
- Permission/feature contracts from Core/Entitlements.

## 13.2 Data reference pattern

Example ServiceRequest references CRM/Organization/HRMS without direct coupling:

```text
ServiceRequest
- TenantId
- BranchId
- AccountId
- ContactId
- AssignedStaffMemberId
- OwnerAdminId
```

It must not have EF navigation to Account, Contact, Branch, or StaffMember if those belong to other modules and may later be separate databases/services.

---

# 14. Full System Context Diagram

```mermaid
flowchart TB
    Public[Public Website / Signup]
    AdminUI[Admin Console]
    Portal[Customer Portal]
    API[ASP.NET Core API]
    Pipeline[AstraFlow Pipeline]
    Identity[Identity]
    Entitlements[Entitlements]
    Compliance[Compliance]
    Comm[Communication]
    Int[Integrations]
    Org[Organization]
    HR[HRMS]
    CF[CustomFields]
    WM[WorkManagement]
    Analytics[Analytics]
    CRM[CRM]
    Docs[Documents]
    SM[ServiceManagement]
    WF[Workflow]
    Cat[Catalog]
    Fin[Finance]
    Inv[Inventory]
    Data[(Module Databases)]
    Queue[(Outbox / Event Bus / Broker)]
    External[External Systems]

    Public --> API
    AdminUI --> API
    Portal --> API
    API --> Pipeline
    Pipeline --> Identity
    Pipeline --> Entitlements
    Pipeline --> Compliance
    Pipeline --> Comm
    Pipeline --> Int
    Pipeline --> Org
    Pipeline --> HR
    Pipeline --> CF
    Pipeline --> WM
    Pipeline --> Analytics
    Pipeline --> CRM
    Pipeline --> Docs
    Pipeline --> SM
    Pipeline --> WF
    Pipeline --> Cat
    Pipeline --> Fin
    Pipeline --> Inv
    Identity --> Data
    Entitlements --> Data
    CRM --> Data
    Fin --> Data
    Inv --> Data
    Comm --> Queue
    Int --> External
    Queue --> Comm
    Queue --> Analytics
```

---

# 15. Refactor-First Master Plan

## 15.1 Refactor philosophy

Refactor does not mean rewriting everything blindly. It means establishing correct module ownership before new business modules are allowed to depend on existing wrong boundaries.

## 15.2 Refactor keys

| Key | Target | Action | Why | Blocking? |
|---|---|---|---|---|
| RF-COM-001 | Email templates | Move ownership to Communication | Email is horizontal messaging, not Identity | Yes |
| RF-COM-002 | Notifications | Move ownership to Communication | Needed by every business module | Yes |
| RF-COM-003 | SentEmailLog/message logs | Move ownership to Communication | Delivery tracking belongs to messaging | Yes |
| RF-INT-001 | Outgoing webhooks | Move ownership to Integrations | Machine-to-machine event delivery | Yes |
| RF-INT-002 | Incoming webhooks | Add/normalize under Integrations | Needed for providers and external systems | Yes |
| RF-INT-003 | API keys | Add foundation under Integrations | Future public/tenant APIs | No, but Release 1 foundation |
| RF-MED-001 | File upload/download | Normalize as Media/File foundation | Documents must not own raw blob plumbing | Yes for Documents |
| RF-ENT-001 | TenantPlan/UserSubscription | Fence legacy usage | Prevent Entitlements from owning tenant business billing | Yes for Catalog/Finance |
| RF-ENT-002 | PlatformInvoice naming | Clarify platform-only | Avoid customer invoice confusion | Yes |
| RF-ID-001 | Admin/User glossary | Document semantics | Prevent renaming chaos | Yes |
| RF-ID-002 | Support access modes | Normalize drill-down/impersonation semantics | Enterprise support trust | Yes |
| RF-SEC-001 | Permission pipeline | Confirm feature→quota→permission→scope→policy→field pipeline | Security foundation | Yes |

## 15.3 Compatibility wrapper rule

If old endpoints/entities must remain temporarily:

- Mark as compatibility layer.
- New development must not depend on legacy owner.
- Add deprecation comments/docs.
- Add migration plan.
- Add tests preventing new coupling.

---

# 16. Module Deep Blueprints

The next sections define every new/refactored module. These are not implementation prompts; they are ownership contracts.


## 16.1. Communication Module Blueprint

**Phase:** Phase 1 — Foundation Refactor  
**Type:** Refactored horizontal capability  
**Mission:** Own every human-facing message capability: email, notifications, message templates, delivery logs, preferences, SMS/WhatsApp provider adapters, and communication timelines. It must not remain hidden inside Identity.

### Owns
- Email templates
- Message templates
- Notification templates
- In-app notifications
- Sent message logs
- Delivery status
- Notification preferences
- SMS provider abstraction
- WhatsApp/OpenWA provider adapter
- Communication consent hooks
- Message timeline projection

### Does Not Own
- Authentication
- User account lifecycle
- API keys
- Generic webhooks
- Payment provider callbacks
- Blob storage
- Business documents

### Candidate entities / aggregates
- MessageTemplate
- NotificationTemplate
- EmailTemplate
- CommunicationMessage
- CommunicationDeliveryAttempt
- CommunicationPreference
- CommunicationProvider
- ProviderCredentialReference
- WhatsAppSession
- InboundMessage
- OutboundMessage
- CommunicationConsentSnapshot

### Candidate APIs
- GET /communication/templates
- POST /communication/templates
- POST /communication/send-test
- GET /communication/messages
- GET /communication/messages/{id}
- POST /communication/providers/{provider}/enable
- POST /communication/providers/{provider}/disable
- POST /communication/inbound/{provider}

### Permissions
- communication.templates.view
- communication.templates.create
- communication.templates.update
- communication.messages.view
- communication.messages.send
- communication.providers.manage
- communication.preferences.manage

### Feature gates
- Communication.Enabled
- Communication.Email.Enabled
- Communication.Notifications.Enabled
- Communication.WhatsApp.Enabled
- Communication.Sms.Enabled
- Communication.CustomTemplates.Enabled

### Quotas
- Communication.MaxTemplates
- Communication.MessagesPerMonth
- Communication.WhatsAppSessions
- Communication.ProviderCount

### Events
- CommunicationMessageQueued
- CommunicationMessageSent
- CommunicationMessageFailed
- InboundMessageReceived
- CommunicationProviderConnected
- CommunicationProviderDisconnected

### Analytics requirements
- messages sent by channel
- delivery success rate
- failed messages by provider
- template usage
- response time for inbound messages

### UI / UX screens
- Message Templates
- Notification Center
- Communication Log
- Provider Settings
- WhatsApp/OpenWA Settings
- Delivery Diagnostics

### Test requirements
- provider contract tests
- template rendering tests
- permission tests
- quota tests
- delivery retry tests
- inbound HMAC/security tests

### Anti-patterns
- Do not send emails from Identity directly
- Do not let provider credentials leak into frontend
- Do not treat WhatsApp as core dependency
- Do not bypass consent/preferences
- Do not dispatch messages without audit

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.2. Integrations Module Blueprint

**Phase:** Phase 1 — Foundation Refactor  
**Type:** Refactored horizontal capability  
**Mission:** Own system-to-system connectivity: outgoing webhooks, incoming webhooks, API keys, connector credentials, external provider callbacks, event delivery, replay protection, connector logs, and integration health.

### Owns
- Outgoing webhooks
- Incoming webhooks
- API keys foundation
- Connector registry
- Connector credentials references
- Provider callbacks
- HMAC signing
- Replay protection
- Webhook delivery attempts
- Integration logs
- External source mapping

### Does Not Own
- User notifications
- Email templates
- WhatsApp conversations
- Business document files
- Plugin marketplace distribution

### Candidate entities / aggregates
- ApiKey
- ApiKeyScope
- WebhookEndpoint
- WebhookSubscription
- WebhookDeliveryAttempt
- IncomingWebhookSource
- IncomingWebhookEvent
- IntegrationProvider
- IntegrationConnection
- IntegrationCredentialReference
- ReplayNonce
- IntegrationHealthCheck

### Candidate APIs
- GET /integrations/api-keys
- POST /integrations/api-keys
- POST /integrations/api-keys/{id}/rotate
- POST /integrations/api-keys/{id}/revoke
- GET /integrations/webhooks
- POST /integrations/webhooks
- POST /integrations/incoming/{source}
- GET /integrations/logs

### Permissions
- integrations.api_keys.view
- integrations.api_keys.create
- integrations.api_keys.rotate
- integrations.api_keys.revoke
- integrations.webhooks.view
- integrations.webhooks.manage
- integrations.logs.view

### Feature gates
- Integrations.Enabled
- Integrations.ApiKeys.Enabled
- Integrations.OutgoingWebhooks.Enabled
- Integrations.IncomingWebhooks.Enabled
- Integrations.CustomConnectors.Enabled

### Quotas
- Integrations.MaxApiKeys
- Integrations.MaxWebhookEndpoints
- Integrations.WebhookDeliveriesPerMonth
- Integrations.IncomingEventsPerMonth

### Events
- ApiKeyCreated
- ApiKeyRotated
- WebhookDeliverySucceeded
- WebhookDeliveryFailed
- IncomingWebhookAccepted
- IncomingWebhookRejected
- IntegrationConnected
- IntegrationDisconnected

### Analytics requirements
- webhook success rate
- incoming event volume
- API key usage
- failed deliveries
- connector health

### UI / UX screens
- Integration Center
- API Keys
- Outgoing Webhooks
- Incoming Webhooks
- Connector Settings
- Delivery Logs
- Security Diagnostics

### Test requirements
- API key hashing tests
- revoke/rotate tests
- HMAC signature tests
- timestamp/nonce replay tests
- delivery retry tests
- rate-limit tests
- permission tests

### Anti-patterns
- Do not put webhooks inside Communication
- Do not store raw API key after creation
- Do not accept unsigned incoming webhooks
- Do not retry non-idempotent actions without idempotency key

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.3. Media Module Blueprint

**Phase:** Phase 1 — Foundation Refactor  
**Type:** Refactored horizontal foundation  
**Mission:** Own binary/blob/file infrastructure only: upload, download, storage provider abstraction, virus scan hooks, file metadata, access URLs, and storage quotas. Business document semantics belong to Documents, not Media.

### Owns
- Blob storage abstraction
- File upload/download
- File metadata
- Storage provider configuration
- Virus scan hook
- Temporary links
- File access logs
- Thumbnail/image processing hooks

### Does Not Own
- Document approval
- Document requirements
- Document expiry business rules
- Contract semantics
- Customer-visible document portal

### Candidate entities / aggregates
- MediaFile
- MediaFolder
- MediaAccessGrant
- MediaDownloadLog
- MediaVariant
- MediaScanResult
- StorageProviderReference

### Candidate APIs
- POST /media/files
- GET /media/files/{id}
- GET /media/files/{id}/download
- DELETE /media/files/{id}
- POST /media/files/{id}/grant-access

### Permissions
- media.files.view
- media.files.upload
- media.files.download
- media.files.delete
- media.files.share

### Feature gates
- Media.Enabled
- Media.ExternalStorage.Enabled
- Media.ImageVariants.Enabled
- Media.TemporaryLinks.Enabled

### Quotas
- Media.StorageGB
- Media.MaxFileSizeMB
- Media.FilesPerMonth
- Media.DownloadsPerMonth

### Events
- MediaFileUploaded
- MediaFileDeleted
- MediaFileDownloaded
- MediaScanCompleted
- MediaAccessGranted

### Analytics requirements
- storage used
- uploads by module
- downloads by module
- failed scans
- large files

### UI / UX screens
- Media Library
- Upload Dialog
- Storage Usage
- File Diagnostics
- Access Grants

### Test requirements
- storage provider tests
- quota tests
- access permission tests
- temporary link expiry tests
- soft-delete tests

### Anti-patterns
- Do not place business metadata here
- Do not give public links without expiry unless explicitly allowed
- Do not let Documents store raw blobs directly

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.4. Organization Module Blueprint

**Phase:** Phase 2 — Business Foundation Kernel  
**Type:** New horizontal business module  
**Mission:** Own the internal operational structure of a tenant or the platform organization: branches, departments, teams, locations, regions, org units, branch hierarchy, and allocation boundaries.

### Owns
- Branch hierarchy
- Departments
- Teams
- Locations
- Regions
- Org units
- Branch managers
- Branch quotas/allocation references
- Organizational visibility scopes

### Does Not Own
- Tenant commercial hierarchy
- Subscription billing
- Employee HR profile details
- CRM customers
- Inventory stock balances

### Candidate entities / aggregates
- OrganizationProfile
- Branch
- BranchHierarchyEdge
- Department
- Team
- TeamMemberReference
- Location
- Region
- OrgUnit
- BranchQuotaAllocation
- BranchManagerAssignment

### Candidate APIs
- GET /organization/branches
- POST /organization/branches
- PUT /organization/branches/{id}
- GET /organization/tree
- POST /organization/departments
- POST /organization/teams
- POST /organization/branch-quotas

### Permissions
- organization.branches.view
- organization.branches.create
- organization.branches.update
- organization.branches.delete
- organization.departments.manage
- organization.teams.manage
- organization.quotas.manage

### Feature gates
- Organization.Enabled
- Organization.Branches.Enabled
- Organization.BranchHierarchy.Enabled
- Organization.Departments.Enabled
- Organization.Teams.Enabled
- Organization.Locations.Enabled

### Quotas
- Organization.MaxBranches
- Organization.MaxDepartments
- Organization.MaxTeams
- Organization.MaxLocations
- Organization.MaxBranchDepth

### Events
- BranchCreated
- BranchUpdated
- BranchManagerAssigned
- DepartmentCreated
- TeamCreated
- BranchQuotaAllocated

### Analytics requirements
- branch count
- staff by branch
- records by branch
- quota usage by branch
- branch activity

### UI / UX screens
- Organization Overview
- Branch Tree
- Branch Details
- Departments
- Teams
- Locations
- Branch Quotas
- Manager Assignment

### Test requirements
- branch hierarchy cycle tests
- quota allocation tests
- scope visibility tests
- manager assignment tests
- soft delete/restore tests

### Anti-patterns
- Do not model branches as subtenants
- Do not put HR profile data here
- Do not allow branch quota sum to exceed tenant quota
- Do not let platform branch visibility imply tenant data access

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.5. HRMS Module Blueprint

**Phase:** Phase 2 — Business Foundation Kernel  
**Type:** New horizontal business module  
**Mission:** Own employee/staff business profiles for tenant and platform organizations. Release 1 implements HRMS core, not payroll/attendance/recruitment depth, while keeping the full HRMS name and enterprise extensibility.

### Owns
- StaffMember
- Employment profile
- Job title
- Manager hierarchy
- Staff-branch assignments
- Staff documents links
- Staff status
- Staff teams/departments references

### Does Not Own
- Admin login credentials
- Portal users
- Payroll ledger
- Attendance engine
- Recruitment pipeline
- CRM contacts

### Candidate entities / aggregates
- StaffMember
- EmploymentProfile
- JobTitle
- ManagerRelation
- StaffBranchAssignment
- StaffDepartmentAssignment
- StaffTeamAssignment
- StaffStatusHistory
- StaffDocumentRequirementLink

### Candidate APIs
- GET /hrms/staff
- POST /hrms/staff
- PUT /hrms/staff/{id}
- POST /hrms/staff/{id}/assign-branch
- POST /hrms/staff/{id}/link-admin
- GET /hrms/org-chart

### Permissions
- hrms.staff.view
- hrms.staff.create
- hrms.staff.update
- hrms.staff.delete
- hrms.staff.link_admin
- hrms.org_chart.view
- hrms.assignments.manage

### Feature gates
- HRMS.Enabled
- HRMS.StaffDirectory.Enabled
- HRMS.ManagerHierarchy.Enabled
- HRMS.MultiBranchStaff.Enabled
- HRMS.StaffDocuments.Enabled

### Quotas
- HRMS.MaxStaffMembers
- HRMS.MaxStaffPerBranch
- HRMS.MaxManagerDepth

### Events
- StaffMemberCreated
- StaffMemberUpdated
- StaffAssignedToBranch
- StaffLinkedToAdmin
- ManagerChanged

### Analytics requirements
- staff by branch
- active staff
- staff without login
- multi-branch staff
- manager span of control

### UI / UX screens
- Staff Directory
- Staff Profile
- Org Chart
- Staff Assignments
- Staff Documents
- HRMS Dashboard

### Test requirements
- optional login link tests
- multi-branch assignment tests
- manager hierarchy cycle tests
- scope tests
- field security tests

### Anti-patterns
- Do not rename HRMS to Lite
- Do not force every staff member to have login
- Do not store auth credentials here
- Do not put customer contacts here

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.6. CustomFields Module Blueprint

**Phase:** Phase 2 — Business Foundation Kernel  
**Type:** New horizontal engine  
**Mission:** Own tenant-configurable metadata safely across all business modules. It must be a real enterprise engine, not random MetadataJson hidden in each module.

### Owns
- Field definitions
- Entity field configuration
- Field options
- Validation rules
- Visibility/security rules
- Custom field values
- Indexing/search flags
- Export/masking flags

### Does Not Own
- Core system fields
- Sensitive platform-protected fields
- Workflow business process itself
- Report rendering

### Candidate entities / aggregates
- CustomFieldDefinition
- CustomFieldOption
- CustomFieldValidationRule
- CustomFieldVisibilityRule
- CustomFieldSecurityRule
- CustomFieldValue
- EntityCustomFieldConfiguration
- CustomFieldIndexPlan

### Candidate APIs
- GET /custom-fields/definitions
- POST /custom-fields/definitions
- PUT /custom-fields/definitions/{id}
- POST /custom-fields/values
- GET /custom-fields/entity/{entityType}/{entityId}

### Permissions
- custom_fields.view
- custom_fields.create
- custom_fields.update
- custom_fields.delete
- custom_fields.values.view
- custom_fields.values.update
- custom_fields.security.manage

### Feature gates
- CustomFields.Enabled
- CustomFields.AdvancedValidation.Enabled
- CustomFields.LookupFields.Enabled
- CustomFields.SensitiveFields.Enabled
- CustomFields.SearchableFields.Enabled

### Quotas
- CustomFields.MaxFieldsPerEntity
- CustomFields.MaxOptionsPerField
- CustomFields.MaxSearchableFields
- CustomFields.MaxSensitiveFields

### Events
- CustomFieldCreated
- CustomFieldUpdated
- CustomFieldValueChanged
- CustomFieldSecurityChanged
- CustomFieldDeleted

### Analytics requirements
- field usage
- fields per entity
- sensitive field count
- invalid value rate
- searchable field count

### UI / UX screens
- Custom Field Builder
- Field Security
- Field Options
- Entity Field Layouts
- Custom Field Audit

### Test requirements
- validation rule tests
- field security tests
- export masking tests
- quota tests
- multi-tenant isolation tests
- search/index tests

### Anti-patterns
- Do not use arbitrary unvalidated MetadataJson
- Do not allow tenants to expose system-protected fields
- Do not bypass field-level restrictions in export/reporting
- Do not let custom fields break migrations

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.7. WorkManagement Module Blueprint

**Phase:** Phase 2 — Business Foundation Kernel  
**Type:** New horizontal business module  
**Mission:** Own reusable work primitives: tasks, assignments, notes, comments, mentions, tags, entity timelines, follow-ups, and operational ownership used by CRM, Documents, ServiceManagement, Finance, HRMS, and Inventory.

### Owns
- Tasks
- Assignments
- Notes
- Comments
- Mentions
- Tags
- Entity timeline
- Follow-ups
- Ownership references
- Watchers/followers

### Does Not Own
- Immutable security audit logs
- Messaging delivery
- Workflow approval engine
- CRM activities specific to sales pipeline

### Candidate entities / aggregates
- Task
- TaskAssignment
- Note
- Comment
- Mention
- Tag
- TagAssignment
- EntityTimelineItem
- EntityWatcher
- FollowUp
- OwnershipReference

### Candidate APIs
- GET /work/tasks
- POST /work/tasks
- PUT /work/tasks/{id}
- POST /work/notes
- POST /work/comments
- GET /work/timeline/{entityType}/{entityId}
- POST /work/tags

### Permissions
- work.tasks.view
- work.tasks.create
- work.tasks.update
- work.tasks.assign
- work.notes.view
- work.notes.create
- work.comments.create
- work.timeline.view
- work.tags.manage

### Feature gates
- WorkManagement.Enabled
- WorkManagement.Tasks.Enabled
- WorkManagement.Notes.Enabled
- WorkManagement.Comments.Enabled
- WorkManagement.Tags.Enabled
- WorkManagement.Mentions.Enabled

### Quotas
- WorkManagement.MaxTasks
- WorkManagement.MaxNotesPerEntity
- WorkManagement.MaxTags
- WorkManagement.MaxMentionsPerComment

### Events
- TaskCreated
- TaskAssigned
- TaskCompleted
- NoteCreated
- CommentCreated
- TagAssigned
- TimelineItemCreated

### Analytics requirements
- open tasks
- overdue tasks
- tasks by assignee
- notes by module
- tag usage
- timeline activity

### UI / UX screens
- My Work
- Tasks
- Entity Timeline
- Notes & Comments
- Tags
- Mentions Inbox
- Assignment Panel

### Test requirements
- entity reference tests
- permission and visibility tests
- mention notification tests
- assignment scope tests
- timeline pagination tests

### Anti-patterns
- Do not duplicate notes inside each module
- Do not confuse timeline with immutable audit
- Do not store external module entities directly
- Do not allow comments to ignore visibility rules

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.8. Analytics Module Blueprint

**Phase:** Phase 2 + Phase 10  
**Type:** New horizontal engine  
**Mission:** Own dashboards, metrics, widgets, saved reports, report builder foundation, exports, snapshots, and permission-aware analytics across every module. Analytics starts from day one; it does not wait until the end.

### Owns
- Metric definitions
- Metric events
- Dashboard definitions
- Dashboard widgets
- Report definitions
- Saved views
- Export jobs
- Aggregation snapshots
- Report permissions
- Widget configuration

### Does Not Own
- Business entity ownership
- Raw transaction truth
- Operational audit log
- Data warehouse implementation unless added later

### Candidate entities / aggregates
- MetricDefinition
- MetricEvent
- Dashboard
- DashboardWidget
- ReportDefinition
- ReportColumn
- ReportFilter
- SavedView
- ExportJob
- AggregationSnapshot
- WidgetPermission

### Candidate APIs
- GET /analytics/dashboards
- POST /analytics/dashboards
- GET /analytics/widgets
- POST /analytics/reports/run
- POST /analytics/reports/export
- GET /analytics/metrics

### Permissions
- analytics.dashboard.view
- analytics.dashboard.manage
- analytics.reports.view
- analytics.reports.create
- analytics.reports.export
- analytics.builder.manage

### Feature gates
- Analytics.Enabled
- Analytics.DashboardBuilder.Enabled
- Analytics.ReportBuilder.Enabled
- Analytics.PdfExport.Enabled
- Analytics.ExcelExport.Enabled
- Analytics.ScheduledReports.Enabled

### Quotas
- Analytics.MaxDashboards
- Analytics.MaxWidgets
- Analytics.MaxSavedReports
- Analytics.ExportsPerMonth
- Analytics.ScheduledReports

### Events
- MetricEventRecorded
- DashboardCreated
- ReportRun
- ReportExported
- WidgetAdded
- SnapshotGenerated

### Analytics requirements
- self-observability: report usage, export volume, slow reports, dashboard engagement

### UI / UX screens
- Analytics Home
- Dashboard Builder
- Report Builder
- Saved Reports
- Exports
- Scheduled Reports
- KPI Library

### Test requirements
- permission-aware report tests
- field masking tests
- export tests
- aggregation tests
- performance tests
- branch/team filter tests

### Anti-patterns
- Do not build module dashboards as isolated hardcoded islands
- Do not bypass field-level security in reports
- Do not allow unbounded queries
- Do not delay analytics contracts until after modules ship

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.9. CRM Module Blueprint

**Phase:** Phase 3 — CRM  
**Type:** New horizontal business module  
**Mission:** Own commercial relationship management for both platform sales and tenant business sales with separated bounded areas/tables: PlatformSales and TenantCRM. It is the engine for leads, accounts, contacts, opportunities, activities, and conversion flows.

### Owns
- PlatformSales bounded area
- TenantCRM bounded area
- Leads
- Accounts
- Contacts
- AccountContact many-to-many
- Opportunities
- Sales activities
- Lead conversion
- Customer relationship timeline links

### Does Not Own
- Tenant subscription entitlements
- Customer invoicing
- Staff HR records
- Generic comments/tasks/tags
- Generic communication delivery

### Candidate entities / aggregates
- PlatformLead
- PlatformProspectCompany
- PlatformSalesActivity
- TenantLead
- Account
- Contact
- AccountContact
- Opportunity
- OpportunityStage
- CrmActivity
- LeadConversionRecord
- CrmSource

### Candidate APIs
- GET /crm/leads
- POST /crm/leads
- POST /crm/leads/{id}/convert
- GET /crm/accounts
- POST /crm/accounts
- GET /crm/contacts
- POST /crm/opportunities
- POST /crm/platform/leads/{id}/convert-to-tenant

### Permissions
- crm.leads.view
- crm.leads.create
- crm.leads.update
- crm.leads.convert
- crm.accounts.view
- crm.accounts.create
- crm.contacts.view
- crm.opportunities.manage
- crm.export
- platform_sales.view
- platform_sales.manage

### Feature gates
- CRM.Enabled
- CRM.PlatformSales.Enabled
- CRM.TenantCRM.Enabled
- CRM.Opportunities.Enabled
- CRM.LeadToTenant.Enabled
- CRM.LeadToSubTenant.Enabled
- CRM.AdvancedSegmentation.Enabled

### Quotas
- CRM.MaxLeads
- CRM.MaxAccounts
- CRM.MaxContacts
- CRM.MaxOpportunities
- CRM.LeadsPerMonth

### Events
- LeadCreated
- LeadQualified
- LeadConvertedToTenant
- LeadConvertedToSubTenant
- LeadConvertedToAccount
- AccountCreated
- ContactCreated
- OpportunityStageChanged

### Analytics requirements
- lead funnel
- conversion rate
- opportunity pipeline
- accounts by branch
- contact growth
- platform sales funnel

### UI / UX screens
- CRM Dashboard
- Leads
- Lead Detail
- Accounts
- Contacts
- Opportunities
- Platform Sales CRM
- Conversion Wizard

### Test requirements
- conversion tests
- platform/tenant isolation tests
- many-to-many contact tests
- custom fields tests
- permission/scope tests
- analytics events tests

### Anti-patterns
- Do not store platform leads in Entitlements long-term
- Do not reuse tenant CRM account as Tenant entity
- Do not allow tenant to see PlatformSales
- Do not use Contact as login identity

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.10. Documents Module Blueprint

**Phase:** Phase 4 — Documents  
**Type:** New horizontal business module  
**Mission:** Own business documents: versioning, requirements, visibility, approval, expiry, access grants, related entities, and document lifecycle. It uses Media for binary storage but owns business semantics.

### Owns
- Document records
- Document versions
- Document requirements
- Document visibility
- Document approval
- Document expiry
- Document access grants
- Related entity links
- Document categories
- Document audit lifecycle

### Does Not Own
- Raw blob storage
- Generic file upload mechanics
- Email sending
- Workflow engine implementation

### Candidate entities / aggregates
- Document
- DocumentVersion
- DocumentRequirement
- DocumentRequirementRule
- DocumentVisibilityRule
- DocumentApproval
- DocumentAccessGrant
- DocumentRelatedEntity
- DocumentCategory
- DocumentExpiryRule

### Candidate APIs
- GET /documents
- POST /documents
- GET /documents/{id}
- POST /documents/{id}/versions
- POST /documents/{id}/approve
- POST /documents/{id}/reject
- GET /documents/requirements

### Permissions
- documents.view
- documents.create
- documents.update
- documents.delete
- documents.download
- documents.share
- documents.approve
- documents.requirements.manage
- documents.export

### Feature gates
- Documents.Enabled
- Documents.Versioning.Enabled
- Documents.Requirements.Enabled
- Documents.Approvals.Enabled
- Documents.CustomerVisible.Enabled
- Documents.Expiry.Enabled

### Quotas
- Documents.MaxDocuments
- Documents.MaxVersionsPerDocument
- Documents.StorageGB
- Documents.RequirementsPerEntity

### Events
- DocumentUploaded
- DocumentVersionAdded
- DocumentApproved
- DocumentRejected
- DocumentExpired
- DocumentAccessGranted
- DocumentRequirementCreated

### Analytics requirements
- documents by status
- expiring documents
- missing requirements
- approval SLA
- downloads
- storage by document category

### UI / UX screens
- Document Vault
- Document Detail
- Upload Wizard
- Requirements
- Approvals
- Expiring Documents
- Access Grants

### Test requirements
- versioning tests
- visibility tests
- approval tests
- expiry tests
- media integration tests
- download permission tests

### Anti-patterns
- Do not treat Media as Documents
- Do not allow download permission to equal view permission
- Do not ignore expiry
- Do not bypass customer/internal visibility rules

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.11. ServiceManagement Module Blueprint

**Phase:** Phase 5 — Service Management  
**Type:** New horizontal business module  
**Mission:** Own service requests/cases across industries: support tickets, operational requests, customer cases, internal cases, service lifecycle, SLA fields, escalation hooks, requester/assignee relationships, and public/internal comments.

### Owns
- ServiceRequest/Case
- Case type
- Status lifecycle
- Priority
- Requester
- Assignee
- SLA fields
- Escalation hooks
- Case documents links
- Case timeline links

### Does Not Own
- Generic comments/tasks implementation
- Workflow engine implementation
- Customer invoice itself
- CRM account/contact ownership

### Candidate entities / aggregates
- ServiceRequest
- ServiceCaseType
- ServiceCaseStatus
- ServicePriority
- ServiceRequester
- ServiceAssignment
- ServiceSlaPolicyReference
- ServiceEscalation
- ServiceCaseDocumentLink
- ServiceCaseResolution

### Candidate APIs
- GET /service/requests
- POST /service/requests
- GET /service/requests/{id}
- PUT /service/requests/{id}/status
- POST /service/requests/{id}/assign
- POST /service/requests/{id}/resolve

### Permissions
- service.requests.view
- service.requests.create
- service.requests.update
- service.requests.assign
- service.requests.resolve
- service.requests.export
- service.sla.manage

### Feature gates
- ServiceManagement.Enabled
- ServiceManagement.SLA.Enabled
- ServiceManagement.CustomerPortal.Enabled
- ServiceManagement.Escalations.Enabled
- ServiceManagement.AdvancedCaseTypes.Enabled

### Quotas
- ServiceManagement.MaxOpenRequests
- ServiceManagement.RequestsPerMonth
- ServiceManagement.MaxCaseTypes
- ServiceManagement.MaxSlaPolicies

### Events
- ServiceRequestCreated
- ServiceRequestAssigned
- ServiceStatusChanged
- ServiceRequestResolved
- ServiceSlaBreached
- ServiceEscalated

### Analytics requirements
- open cases
- case volume
- SLA breach rate
- resolution time
- cases by branch/team/assignee
- customer-visible replies

### UI / UX screens
- Service Dashboard
- Requests/Cases
- Case Detail
- Queue Views
- SLA Monitor
- Escalations
- Requester Portal View

### Test requirements
- status transition tests
- SLA tests
- assignment scope tests
- visibility tests
- document links tests
- analytics tests

### Anti-patterns
- Do not make it only support tickets
- Do not put comments implementation here
- Do not hardcode statuses per vertical
- Do not ignore branch/team scopes

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.12. Workflow Module Blueprint

**Phase:** Phase 6 — Workflow / Approvals  
**Type:** New horizontal engine  
**Mission:** Own business process definitions, transitions, approval requests, approver policies, status transitions, sequential/parallel foundations, delegation, escalation, and decision audit. Release 1 starts as a builder-capable foundation without overbuilding a visual monster.

### Owns
- Workflow definitions
- Workflow steps
- Transitions
- Approval policies
- Approval requests
- Approver assignments
- Decision records
- Delegations
- Escalations
- Status history

### Does Not Own
- Business entities themselves
- Document storage
- Finance invoices
- Task implementation unless workflow task reference

### Candidate entities / aggregates
- WorkflowDefinition
- WorkflowStep
- WorkflowTransition
- WorkflowCondition
- ApprovalPolicy
- ApprovalRequest
- ApprovalDecision
- ApproverRule
- ApprovalDelegation
- WorkflowExecution
- WorkflowStatusHistory

### Candidate APIs
- GET /workflow/definitions
- POST /workflow/definitions
- POST /workflow/execute
- POST /workflow/approvals/{id}/approve
- POST /workflow/approvals/{id}/reject
- GET /workflow/approvals/inbox

### Permissions
- workflow.definitions.view
- workflow.definitions.manage
- workflow.approvals.view
- workflow.approvals.decide
- workflow.executions.view
- workflow.builder.manage

### Feature gates
- Workflow.Enabled
- Workflow.Approvals.Enabled
- Workflow.Builder.Enabled
- Workflow.SequentialApprovals.Enabled
- Workflow.ParallelApprovals.Enabled
- Workflow.Escalation.Enabled

### Quotas
- Workflow.MaxDefinitions
- Workflow.MaxStepsPerDefinition
- Workflow.ExecutionsPerMonth
- Workflow.MaxApproversPerRequest

### Events
- WorkflowStarted
- WorkflowTransitioned
- ApprovalRequested
- ApprovalApproved
- ApprovalRejected
- WorkflowCompleted
- WorkflowEscalated

### Analytics requirements
- approval pending count
- approval cycle time
- workflow executions
- rejection rate
- bottleneck steps

### UI / UX screens
- Workflow Builder
- Approval Inbox
- Workflow Definitions
- Execution History
- Approval Policy Editor
- Status Designer

### Test requirements
- transition guard tests
- approval policy tests
- cannot approve own action tests
- separation of duties tests
- workflow audit tests

### Anti-patterns
- Do not implement statuses separately in every module without workflow hooks
- Do not build visual builder before stable engine
- Do not allow approver to approve own sensitive action
- Do not bypass audit

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.13. Catalog Module Blueprint

**Phase:** Phase 7 — Catalog  
**Type:** New horizontal business module  
**Mission:** Own what can be sold, packaged, priced, subscribed to, or stocked: products, services, packages, offerings, price books, prices, tax categories, discount rules, and tenant/customer/subtenant plan definitions.

### Owns
- Products
- Services
- Packages
- Offerings
- Price books
- Prices
- Tax categories
- Discount rules
- CustomerPlans
- SubTenantPackages
- Sellable/purchasable flags

### Does Not Own
- Stock balances
- Invoices/payments
- PlatformEdition entitlements
- Accounting ledger

### Candidate entities / aggregates
- CatalogItem
- Product
- Service
- Package
- Offering
- PriceBook
- Price
- TaxCategory
- DiscountRule
- CustomerPlan
- SubTenantPackage
- OfferingFeature

### Candidate APIs
- GET /catalog/items
- POST /catalog/items
- GET /catalog/offerings
- POST /catalog/offerings
- GET /catalog/prices
- POST /catalog/prices
- GET /catalog/customer-plans

### Permissions
- catalog.items.view
- catalog.items.create
- catalog.items.update
- catalog.items.delete
- catalog.prices.manage
- catalog.offerings.manage
- catalog.export

### Feature gates
- Catalog.Enabled
- Catalog.CustomerPlans.Enabled
- Catalog.SubTenantPackages.Enabled
- Catalog.PriceBooks.Enabled
- Catalog.Discounts.Enabled
- Catalog.TaxCategories.Enabled

### Quotas
- Catalog.MaxItems
- Catalog.MaxOfferings
- Catalog.MaxPriceBooks
- Catalog.MaxCustomerPlans
- Catalog.MaxSubTenantPackages

### Events
- CatalogItemCreated
- OfferingCreated
- PriceChanged
- CustomerPlanCreated
- SubTenantPackageCreated
- DiscountRuleChanged

### Analytics requirements
- items by type
- active offerings
- price changes
- plan usage
- discount usage

### UI / UX screens
- Catalog Dashboard
- Items
- Offerings
- Price Books
- Prices
- Customer Plans
- SubTenant Packages
- Discounts

### Test requirements
- price validation tests
- plan/edition boundary tests
- permission tests
- quota tests
- finance dependency contract tests

### Anti-patterns
- Do not define products inside Inventory
- Do not create customer plans in Entitlements as final architecture
- Do not mix PlatformEdition with CustomerPlan
- Do not put invoice logic here

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.14. Finance Module Blueprint

**Phase:** Phase 8 — Finance  
**Type:** New horizontal business module  
**Mission:** Own tenant-to-customer/subtenant business billing: customer invoices, payments, receipts, refunds, credit notes, commissions, settlements, payment gateway connections, tax basics, and future ledger readiness.

### Owns
- CustomerInvoice
- Invoice lines
- Customer payments
- Receipts
- Refunds
- Credit notes
- Commission rules
- Settlement records
- Tenant payment gateway connections
- Tax basics
- Future ledger extension points

### Does Not Own
- PlatformInvoice/PlatformSubscription
- PlatformEdition entitlements
- Catalog item definitions
- Inventory stock balances
- General Ledger full accounting in first slice

### Candidate entities / aggregates
- CustomerInvoice
- CustomerInvoiceLine
- CustomerPayment
- Receipt
- Refund
- CreditNote
- CommissionRule
- CommissionEntry
- SettlementRecord
- PaymentGatewayConnection
- TaxRule
- FinanceAccountReference

### Candidate APIs
- GET /finance/invoices
- POST /finance/invoices
- POST /finance/invoices/{id}/send
- POST /finance/payments
- POST /finance/refunds
- GET /finance/settlements
- POST /finance/gateways/connect

### Permissions
- finance.invoices.view
- finance.invoices.create
- finance.invoices.update
- finance.invoices.approve
- finance.payments.view
- finance.payments.manage
- finance.refunds.manage
- finance.settlements.view
- finance.export

### Feature gates
- Finance.Enabled
- Finance.CustomerInvoices.Enabled
- Finance.Payments.Enabled
- Finance.Refunds.Enabled
- Finance.Commissions.Enabled
- Finance.Settlements.Enabled
- Finance.TenantGateway.Enabled

### Quotas
- Finance.InvoicesPerMonth
- Finance.PaymentVolumeMonthly
- Finance.MaxPaymentGateways
- Finance.RefundsPerMonth

### Events
- CustomerInvoiceCreated
- CustomerInvoiceApproved
- CustomerInvoicePaid
- CustomerPaymentReceived
- RefundIssued
- CommissionAccrued
- SettlementCreated

### Analytics requirements
- revenue
- outstanding invoices
- collection rate
- refund rate
- commission earned
- settlement volume

### UI / UX screens
- Finance Dashboard
- Customer Invoices
- Payments
- Receipts
- Refunds
- Commissions
- Settlements
- Gateway Settings

### Test requirements
- invoice lifecycle tests
- payment callback tests
- commission calculation tests
- permission tests
- cannot approve own invoice tests
- ledger-readiness invariants

### Anti-patterns
- Do not reuse Entitlements invoice as customer invoice
- Do not mix platform billing with tenant billing
- Do not implement payments without reconciliation/audit
- Do not ignore separation of duties

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


## 16.15. Inventory Module Blueprint

**Phase:** Phase 9 — Inventory  
**Type:** New horizontal business module  
**Mission:** Own physical/digital stock operations: warehouses, stock locations, inventory items, balances, movements, transfers, adjustments, reservations, expiry support, and batch/serial foundations. Catalog defines sellable items; Inventory manages quantity and movement.

### Owns
- Warehouses
- Stock locations
- Inventory items
- Stock balances
- Stock movements
- Transfers
- Adjustments
- Reservations
- Expiry date tracking
- Batch/serial optional foundation

### Does Not Own
- Catalog product definition
- Customer invoices
- Procurement full engine first slice
- Accounting valuation ledger first slice

### Candidate entities / aggregates
- Warehouse
- StockLocation
- InventoryItem
- StockBalance
- StockMovement
- StockTransfer
- StockAdjustment
- StockReservation
- Batch
- SerialNumber
- ExpiryRecord

### Candidate APIs
- GET /inventory/items
- POST /inventory/items
- GET /inventory/warehouses
- POST /inventory/warehouses
- POST /inventory/adjustments
- POST /inventory/transfers
- POST /inventory/reservations

### Permissions
- inventory.items.view
- inventory.items.manage
- inventory.stock.view
- inventory.adjustments.create
- inventory.adjustments.approve
- inventory.transfers.manage
- inventory.export

### Feature gates
- Inventory.Enabled
- Inventory.Warehouses.Enabled
- Inventory.Transfers.Enabled
- Inventory.Reservations.Enabled
- Inventory.Expiry.Enabled
- Inventory.BatchSerial.Enabled

### Quotas
- Inventory.MaxWarehouses
- Inventory.MaxStockLocations
- Inventory.MaxInventoryItems
- Inventory.StockMovementsPerMonth

### Events
- InventoryItemCreated
- StockAdjusted
- StockTransferred
- StockReserved
- StockReservationReleased
- StockExpired
- StockLow

### Analytics requirements
- stock on hand
- low stock
- movements by type
- stock value placeholder
- expired/expiring stock
- warehouse utilization

### UI / UX screens
- Inventory Dashboard
- Items
- Warehouses
- Stock Balances
- Movements
- Transfers
- Adjustments
- Reservations
- Expiry Monitor

### Test requirements
- stock movement invariants
- negative stock policy tests
- transfer tests
- reservation tests
- expiry tests
- catalog dependency tests

### Anti-patterns
- Do not define product pricing here
- Do not allow stock changes without movement records
- Do not bypass approval for sensitive adjustments
- Do not ignore branch/location scope

### Required DoD additions
- Backend module follows Domain/Application/Infrastructure structure.
- Frontend module follows module/domain/data/presentation ViewModel structure.
- All list screens are paginated, searchable, permission-aware, and branch/tenant scoped when relevant.
- All write operations audit actor, tenant context, branch context when applicable, source IP/session, and correlation ID.
- All sensitive exports/downloads require explicit permissions.
- All entity screens include empty, loading, error, forbidden, and quota-exceeded states.
- All module documentation is updated in both technical and business language.

---


# 17. Module Dependency Matrix

| Module | Depends on | Must not depend on | Notes |
|---|---|---|---|
| Communication | Identity current actor, Entitlements gates, Compliance preferences | CRM/Finance/HRMS internals | Horizontal service for messages. |
| Integrations | Identity current actor, Entitlements gates, event infrastructure | Communication internals for message templates | Machine-to-machine integration layer. |
| Media | Identity current actor, Entitlements storage quota | Documents business lifecycle | Raw file foundation. |
| Organization | Identity current actor, Entitlements quota | HRMS/CRM business entities | Branch/department/team foundation. |
| HRMS | Organization, Identity link contracts | Identity auth internals, CRM contacts | Staff profile layer. |
| CustomFields | Identity, Entitlements, target entity contracts | Direct target module internals | Uses entity type references. |
| WorkManagement | Identity, Organization refs, Communication notifications | CRM/Documents/Finance internals | Generic work primitives. |
| Analytics | All modules emit contracts/events | Direct unbounded cross-module DB reads | Uses metric events/read models. |
| CRM | Organization, HRMS refs, CustomFields, WorkManagement, Communication, Analytics | Entitlements TenantPlan as final customer plan | Owns accounts/contacts/leads. |
| Documents | Media, Workflow, WorkManagement, CustomFields, Analytics | CRM internals | Uses related entity references. |
| ServiceManagement | CRM refs, Documents refs, WorkManagement, Workflow, Analytics | Direct CRM EF navigation | Generic request/case engine. |
| Workflow | Identity, Organization, WorkManagement, target entity refs | Business entity ownership | Approval/process engine. |
| Catalog | Entitlements gates, CustomFields, Analytics | Finance invoice ownership, Inventory balances | Defines items/offerings/plans. |
| Finance | Catalog, Workflow, Communication, Integrations, Analytics | Entitlements platform invoices | Tenant business billing. |
| Inventory | Catalog, Organization, Workflow, Analytics | Catalog pricing ownership, Finance ledger | Stock/movement engine. |

---

# 18. Data Ownership Map

```mermaid
flowchart TB
    Identity -->|owns| Admin[Admin identity]
    Identity -->|owns| User[Portal user identity]
    HRMS -->|owns| Staff[StaffMember]
    CRM -->|owns| Account[Account]
    CRM -->|owns| Contact[Contact]
    Organization -->|owns| Branch[Branch]
    Organization -->|owns| Dept[Department/Team]
    Entitlements -->|owns| PE[PlatformEdition]
    Entitlements -->|owns| PS[PlatformSubscription]
    Catalog -->|owns| CP[CustomerPlan]
    Catalog -->|owns| STP[SubTenantPackage]
    Finance -->|owns| CI[CustomerInvoice]
    Finance -->|owns| Pay[CustomerPayment]
    Media -->|owns| File[MediaFile]
    Documents -->|owns| Doc[Document]
    WorkManagement -->|owns| Task[Task/Note/Timeline]
    Analytics -->|owns| Metric[Metric/Report/Dashboard]
```

---

# 19. Core Business Flows

## 19.1 Platform lead to tenant

```mermaid
sequenceDiagram
    participant Sales as Platform Sales Admin
    participant CRM as CRM.PlatformSales
    participant Ent as Entitlements
    participant Id as Identity
    participant Ten as Tenancy
    participant Comm as Communication

    Sales->>CRM: Create/qualify PlatformLead
    CRM->>CRM: Validate lead + required fields
    Sales->>CRM: Convert to Tenant
    CRM->>Ent: Resolve selected PlatformEdition
    Ent-->>CRM: Feature/quota package
    CRM->>Ten: Create Tenant
    Ten->>Id: Create Tenant Admin invite/account
    Ten->>Ent: Create PlatformSubscription
    CRM->>Comm: Send welcome/onboarding messages
    CRM-->>Sales: Conversion complete
```

## 19.2 Tenant lead to account/contact/opportunity

```mermaid
sequenceDiagram
    participant Admin as Tenant Sales Admin
    participant CRM as CRM.TenantCRM
    participant Org as Organization
    participant WM as WorkManagement
    participant An as Analytics

    Admin->>CRM: Create TenantLead
    CRM->>Org: Validate branch/team scope
    CRM->>WM: Create initial timeline item
    CRM->>An: Emit LeadCreated metric event
    Admin->>CRM: Convert lead
    CRM->>CRM: Create Account + Contact + Opportunity
    CRM->>WM: Add conversion timeline
    CRM->>An: Emit LeadConverted metric event
```

## 19.3 Tenant lead to subtenant

```mermaid
sequenceDiagram
    participant Admin as Tenant Admin
    participant CRM as CRM.TenantCRM
    participant Ent as Entitlements
    participant Cat as Catalog
    participant Ten as Tenancy
    participant Id as Identity

    Admin->>CRM: Convert Lead to SubTenant
    CRM->>Ent: Check CanConvertLeadToSubTenant + quota
    Ent-->>CRM: Allowed/Denied
    CRM->>Cat: Resolve SubTenantPackage
    Cat-->>CRM: Package definition
    CRM->>Ten: Create child tenant
    Ten->>Id: Create/invite child tenant admin
    CRM->>Ent: Allocate child tenant quota under parent ceiling
```

## 19.4 Customer plan to invoice payment commission

```mermaid
sequenceDiagram
    participant Tenant as Tenant Admin
    participant Cat as Catalog
    participant Fin as Finance
    participant Pay as Payment Provider
    participant Ent as Entitlements
    participant An as Analytics

    Tenant->>Cat: Create CustomerPlan/Offering
    Cat->>Ent: Check feature + quota
    Tenant->>Fin: Create CustomerInvoice from offering
    Fin->>Pay: Collect payment according to payment model
    Pay-->>Fin: Payment succeeded webhook
    Fin->>Fin: Record CustomerPayment + Receipt
    Fin->>Fin: Calculate CommissionEntry if applicable
    Fin->>An: Emit revenue/payment metrics
```

## 19.5 Document requirement and approval

```mermaid
sequenceDiagram
    participant Admin as Admin/User
    participant Docs as Documents
    participant Media as Media
    participant WF as Workflow
    participant WM as WorkManagement
    participant An as Analytics

    Admin->>Docs: Upload document for entity
    Docs->>Media: Store binary
    Media-->>Docs: MediaFileId
    Docs->>Docs: Create Document + Version
    Docs->>WF: Start approval if required
    Docs->>WM: Add timeline item
    WF-->>Docs: Approval decision
    Docs->>An: Emit document status metric
```

## 19.6 Incoming webhook flow

```mermaid
sequenceDiagram
    participant Ext as External System
    participant Int as Integrations
    participant Sec as Security Pipeline
    participant Bus as Outbox/Event Bus
    participant Mod as Target Module
    participant Audit as Audit

    Ext->>Int: POST incoming webhook
    Int->>Sec: Validate signature/timestamp/nonce/schema/rate
    Sec-->>Int: Accepted
    Int->>Audit: Record incoming event
    Int->>Bus: Publish normalized integration event
    Bus->>Mod: Handler processes event idempotently
```

## 19.7 OpenWA inbound message to CRM/service

```mermaid
sequenceDiagram
    participant WA as OpenWA Adapter
    participant Comm as Communication
    participant CRM as CRM
    participant SM as ServiceManagement
    participant WM as WorkManagement

    WA->>Comm: Inbound WhatsApp message
    Comm->>CRM: Resolve phone to Contact/Account
    alt Known contact
        CRM-->>Comm: Contact found
        Comm->>SM: Create/update ServiceRequest if configured
        Comm->>WM: Add timeline/comment
    else Unknown phone
        Comm->>CRM: Create Lead or inbox item
    end
```

---

# 20. Feature Gate and Quota Matrix

This matrix is intentionally broad. Implementation may add keys, but must not contradict these patterns.

| Module | Core feature keys | Core quota keys |
|---|---|---|
| Communication | Communication.Enabled, Communication.Email.Enabled, Communication.Notifications.Enabled, Communication.WhatsApp.Enabled | Communication.MessagesPerMonth, Communication.MaxTemplates, Communication.WhatsAppSessions |
| Integrations | Integrations.Enabled, Integrations.ApiKeys.Enabled, Integrations.OutgoingWebhooks.Enabled, Integrations.IncomingWebhooks.Enabled | Integrations.MaxApiKeys, Integrations.MaxWebhookEndpoints, Integrations.IncomingEventsPerMonth |
| Media | Media.Enabled, Media.ExternalStorage.Enabled, Media.TemporaryLinks.Enabled | Media.StorageGB, Media.MaxFileSizeMB, Media.DownloadsPerMonth |
| Organization | Organization.Enabled, Organization.Branches.Enabled, Organization.Departments.Enabled, Organization.Teams.Enabled | Organization.MaxBranches, Organization.MaxDepartments, Organization.MaxTeams, Organization.MaxBranchDepth |
| HRMS | HRMS.Enabled, HRMS.StaffDirectory.Enabled, HRMS.MultiBranchStaff.Enabled | HRMS.MaxStaffMembers, HRMS.MaxStaffPerBranch |
| CustomFields | CustomFields.Enabled, CustomFields.LookupFields.Enabled, CustomFields.SensitiveFields.Enabled | CustomFields.MaxFieldsPerEntity, CustomFields.MaxSearchableFields |
| WorkManagement | WorkManagement.Enabled, WorkManagement.Tasks.Enabled, WorkManagement.Notes.Enabled, WorkManagement.Comments.Enabled | WorkManagement.MaxTasks, WorkManagement.MaxNotesPerEntity, WorkManagement.MaxTags |
| Analytics | Analytics.Enabled, Analytics.DashboardBuilder.Enabled, Analytics.ReportBuilder.Enabled, Analytics.ExcelExport.Enabled, Analytics.PdfExport.Enabled | Analytics.MaxDashboards, Analytics.MaxWidgets, Analytics.ExportsPerMonth |
| CRM | CRM.Enabled, CRM.PlatformSales.Enabled, CRM.TenantCRM.Enabled, CRM.Opportunities.Enabled, CRM.LeadToSubTenant.Enabled | CRM.MaxLeads, CRM.MaxAccounts, CRM.MaxContacts, CRM.LeadsPerMonth |
| Documents | Documents.Enabled, Documents.Versioning.Enabled, Documents.Approvals.Enabled, Documents.Expiry.Enabled | Documents.MaxDocuments, Documents.MaxVersionsPerDocument, Documents.StorageGB |
| ServiceManagement | ServiceManagement.Enabled, ServiceManagement.SLA.Enabled, ServiceManagement.CustomerPortal.Enabled | ServiceManagement.MaxOpenRequests, ServiceManagement.RequestsPerMonth |
| Workflow | Workflow.Enabled, Workflow.Approvals.Enabled, Workflow.Builder.Enabled, Workflow.Escalation.Enabled | Workflow.MaxDefinitions, Workflow.MaxStepsPerDefinition, Workflow.ExecutionsPerMonth |
| Catalog | Catalog.Enabled, Catalog.CustomerPlans.Enabled, Catalog.SubTenantPackages.Enabled, Catalog.PriceBooks.Enabled | Catalog.MaxItems, Catalog.MaxOfferings, Catalog.MaxCustomerPlans |
| Finance | Finance.Enabled, Finance.CustomerInvoices.Enabled, Finance.Payments.Enabled, Finance.Commissions.Enabled | Finance.InvoicesPerMonth, Finance.PaymentVolumeMonthly, Finance.MaxPaymentGateways |
| Inventory | Inventory.Enabled, Inventory.Warehouses.Enabled, Inventory.Transfers.Enabled, Inventory.Expiry.Enabled | Inventory.MaxWarehouses, Inventory.MaxStockLocations, Inventory.StockMovementsPerMonth |

---

# 21. UI/UX Master Requirements

Every module must have UI/UX from day one. SCRIPE is not backend boilerplate. It is an enterprise platform.

## 21.1 Required screen states

Every list/detail/workflow screen must define:

- Loading state.
- Empty state.
- Error state.
- Forbidden state.
- Feature disabled state.
- Quota exceeded state.
- Read-only state.
- Pending approval state when applicable.
- Soft-deleted/recycle-bin state when applicable.
- Mobile/responsive behavior.

## 21.2 Required screen classes

| Screen class | Required in modules |
|---|---|
| Dashboard | Every major business module |
| List/table | Every manageable entity |
| Detail profile | Every aggregate root |
| Create/edit form | Every mutable entity |
| Wizard | Complex conversions/setup flows |
| Settings/config | Modules with admin configuration |
| Audit/timeline | Sensitive business entities |
| Export modal | Exportable datasets |

## 21.3 Design rule

UI must follow SCRIPE brand direction and component system, but must never sacrifice readability for visual effects. Enterprise operators need clarity, speed, and trust.

---

# 22. Analytics Strategy

## 22.1 Analytics is not optional

Business users care deeply about dashboards and reports. Analytics is not a late polish layer. It is a Release 1 foundation.

## 22.2 Every module must declare

- Metric events.
- KPI cards.
- Dashboard widgets.
- Reportable fields.
- Exportable fields.
- Field-level restrictions in reports.
- Branch/team/user filters.
- Time-period filters.
- Drill-down routes.

## 22.3 Report builder phases

| Stage | What exists | What is deferred |
|---|---|---|
| Foundation | Metric definitions, widgets, fixed dashboards, saved views, export jobs | Advanced formula builder |
| Builder v1 | User-configurable dashboards, saved reports, column/filter selection | Cross-module data warehouse |
| Advanced | Scheduled reports, PDF/Excel branding, advanced permissions, snapshots | BI-level semantic layer |

---

# 23. Custom Fields Strategy

## 23.1 Why it must be an engine

If every module stores random MetadataJson, SCRIPE will create security holes, slow queries, broken reports, and unmaintainable migrations. Therefore CustomFields must be centralized.

## 23.2 Required capabilities

- Field definitions per tenant/entity.
- Field type validation.
- Sensitive field flag.
- Visibility/permission rules.
- Required/optional settings.
- Searchable/reportable flags.
- Export masking.
- Audit on config changes.
- Migration-safe storage pattern.
- Per-module integration contracts.

## 23.3 Field types

- Text.
- Long text.
- Number.
- Decimal.
- Money.
- Date.
- DateTime.
- Boolean.
- Select.
- Multi-select.
- Lookup.
- File reference.
- Phone.
- Email.
- URL.
- Restricted JSON with schema.

---

# 24. OpenWA Strategy

## 24.1 Strategic role

OpenWA should become a Communication provider adapter, not a core dependency and not an Identity feature.

## 24.2 Main use cases

- Send WhatsApp notifications.
- Receive WhatsApp messages.
- Convert unknown phone message to CRM lead.
- Attach known contact message to account/contact timeline.
- Create or update ServiceRequest from inbound message.
- Send document request links.
- Send appointment/payment/case reminders.
- Support campaign features later with consent and compliance.

## 24.3 Runtime decision pending repo assessment

Potential modes:

| Mode | Pros | Cons | Recommendation |
|---|---|---|---|
| Embedded in API process | Simple deployment | Risky runtime coupling | Avoid unless repo proves safe |
| Separate adapter service | Isolation, restartability, safer updates | More DevOps | Preferred enterprise direction |
| Plugin/integration package | Extensible | Needs mature plugin runtime | Good later |

## 24.4 Security requirements

- Tenant-level enablement.
- Provider credential isolation.
- Session status visibility.
- QR/session audit.
- Rate limits.
- Consent checks.
- Message content audit with privacy rules.
- Inbound source validation.
- No direct coupling to CRM/ServiceManagement internals.

---

# 25. Agile / Jira Operating Model

## 25.1 Official hierarchy

```text
Release → Initiative → Epic → Feature → Story → Subtasks
```

## 25.2 Practical Jira mapping

| Concept | Jira mapping |
|---|---|
| Release | Fix Version: Enterprise Business Foundation R1 |
| Initiative | Initiative issue type or top-level parent if plugin supports it |
| Epic | Jira Epic |
| Feature | Custom issue type, child issue, label, or component depending on plugin |
| Story | Jira Story |
| Subtasks | Backend, Frontend, Design, Tests, Docs, QA, Security |

## 25.3 Sprint 0 outputs

- Final MD checked into repo.
- ADR template.
- Jira taxonomy created.
- Release 1 initiatives created.
- Refactor backlog created.
- Module boundary map approved.
- DoD/DoR approved.
- Risk register created.
- Architecture guardrails agreed.

## 25.4 Definition of Ready

A story is ready only if it has:

- Clear user/business outcome.
- Module ownership identified.
- Scope and non-scope identified.
- Permissions listed.
- Feature gates listed.
- Quotas listed if relevant.
- API contract draft.
- UI/UX state requirements.
- Analytics event requirements.
- Audit requirements.
- Test acceptance criteria.
- Dependency and migration notes.

## 25.5 Definition of Done

A story is Done only if:

- Backend compiles.
- Frontend compiles.
- Unit tests pass.
- Integration/API tests added or updated.
- Architecture rules pass.
- Permission checks implemented.
- Feature gate checks implemented.
- Quota checks implemented when relevant.
- Audit logs implemented for mutations/sensitive reads.
- Analytics events/widgets updated when relevant.
- UI states implemented.
- Localization keys added.
- Docs updated.
- No cross-module boundary violations.
- Security review completed for sensitive flows.
- QA accepted.

---

# 26. Initiative / Epic / Feature Seed Backlog

This is the seed backlog. Jira can expand it into stories/subtasks.


## 26.1 Phase 1 — Foundation Refactor

**Objective:** Clean boundaries before business modules

### Initiative
- `PHASE-1` — Foundation Refactor

### Candidate Epics

- Epic: `Communication` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs

- Epic: `Integrations` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs

- Epic: `Media` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs

- Epic: `Analytics` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs


---

## 26.2 Phase 2 — Business Foundation Kernel

**Objective:** Branch/staff/custom fields/tasks/metrics primitives

### Initiative
- `PHASE-2` — Business Foundation Kernel

### Candidate Epics

- Epic: `Organization` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs

- Epic: `HRMS` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs

- Epic: `CustomFields` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs

- Epic: `WorkManagement` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs

- Epic: `Analytics` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs


---

## 26.3 Phase 3 — CRM

**Objective:** Leads/accounts/contacts/opportunities/conversions

### Initiative
- `PHASE-3` — CRM

### Candidate Epics

- Epic: `CRM` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs


---

## 26.4 Phase 4 — Documents

**Objective:** Versioning, requirements, approvals, expiry, visibility

### Initiative
- `PHASE-4` — Documents

### Candidate Epics

- Epic: `Documents` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs


---

## 26.5 Phase 5 — ServiceManagement

**Objective:** SLA-ready reusable service engine

### Initiative
- `PHASE-5` — ServiceManagement

### Candidate Epics

- Epic: `ServiceManagement` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs


---

## 26.6 Phase 6 — Workflow / Approvals

**Objective:** Approval policies, transitions, decision audit

### Initiative
- `PHASE-6` — Workflow / Approvals

### Candidate Epics

- Epic: `Workflow` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs


---

## 26.7 Phase 7 — Catalog

**Objective:** Defines what is sold/packaged

### Initiative
- `PHASE-7` — Catalog

### Candidate Epics

- Epic: `Catalog` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs


---

## 26.8 Phase 8 — Finance

**Objective:** Tenant business finance separated from Entitlements

### Initiative
- `PHASE-8` — Finance

### Candidate Epics

- Epic: `Finance` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs


---

## 26.9 Phase 9 — Inventory

**Objective:** Catalog-linked inventory control

### Initiative
- `PHASE-9` — Inventory

### Candidate Epics

- Epic: `Inventory` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs


---

## 26.10 Phase 10 — Advanced Analytics

**Objective:** Dashboards, report builder, exports, scheduling

### Initiative
- `PHASE-10` — Advanced Analytics

### Candidate Epics

- Epic: `Analytics` foundation
  - Feature: Domain model and migrations
  - Feature: API contracts and controllers
  - Feature: Frontend screens
  - Feature: Permissions, feature gates, and quotas
  - Feature: Analytics and audit hooks
  - Feature: Tests and docs


---

# 27. Risk Register

| Risk | Severity | Why it matters | Mitigation |
|---|---|---|---|
| Using SubTenant as Branch | Critical | Breaks billing, data boundary, permissions, reporting | Organization module owns Branches; Tenancy owns SubTenants |
| Building CRM before refactor | Critical | CRM depends on Communication/WorkManagement/CustomFields/Organization | Refactor-first gate |
| Entitlements remains God module | Critical | Future billing/catalog/CRM will couple incorrectly | Fence legacy TenantPlan/UserSubscription and create Catalog/Finance |
| Analytics delayed | High | Dashboards become weak and retrofitted | Analytics contracts from every module |
| Random MetadataJson | High | Security/reporting/query chaos | CustomFields engine |
| OpenWA coupled to API process | High | Runtime instability and hard upgrades | Prefer isolated adapter service after repo assessment |
| Platform support overreach | High | Tenant trust/privacy risk | Configurable support access with audit/approval |
| Export equals view | High | Data exfiltration risk | Separate export/download permissions |
| Role inheritance crosses tenants | Critical | Privilege escalation | Tenant-only role inheritance |
| New modules import each other directly | Critical | Microservices future impossible | IDs/contracts/events only |
| Backend-only stories | High | Product becomes unusable | Full-stack DoD |

---

# 28. Anti-Patterns Forbidden in Release 1

- Do not build vertical modules before horizontal foundation.
- Do not call HRMS "Lite" in product/module name.
- Do not create CRM inside Entitlements.
- Do not create customer invoice inside Entitlements.
- Do not put file/document semantics inside Media.
- Do not put notifications/email/webhooks inside Identity.
- Do not put outgoing/incoming webhooks inside Communication.
- Do not create branch as subtenant.
- Do not force all staff to have login.
- Do not force all contacts to have portal login.
- Do not use customer Account as Tenant.
- Do not give platform staff direct tenant data visibility by default.
- Do not treat feature gate as permission grant.
- Do not use view permission as export permission.
- Do not hide field security only in frontend.
- Do not create cross-module EF navigation properties.
- Do not create new business module without analytics contracts.
- Do not create tasks/notes/comments separately in every module.
- Do not create random MetadataJson without CustomFields governance.

---

# 29. Architecture Guardrails for Future AI Agents

Any future AI coding agent must follow these rules:

1. Read this MD before planning Release 1 work.
2. Do not implement immediately for architecture-heavy tasks; produce plan/ADR first.
3. Use project AGENTS.md workflow and required build/test commands.
4. Do not claim modules exist unless verified in code.
5. Do not add cross-module imports.
6. Do not put new features into Entitlements/Identity because it is convenient.
7. Do not bypass feature gates, permissions, quotas, or audit.
8. Do not build backend without frontend or frontend without backend for user-facing stories.
9. Do not skip localization.
10. Do not skip docs.
11. Do not skip tests.
12. Do not add new module without module registry, permissions, frontend route, and docs.

---

# 30. Mermaid Diagram Pack Index

This document includes diagrams for:

- Decision dependency graph.
- Release phase flow.
- Tenant/SubTenant/Branch hierarchy.
- Branch quota model.
- Identity/profile ERD.
- Billing naming flow.
- Access decision pipeline.
- Full system context.
- Data ownership map.
- Platform lead to tenant.
- Tenant lead conversion.
- Tenant lead to subtenant.
- Customer plan to invoice/payment/commission.
- Document approval flow.
- Incoming webhook flow.
- OpenWA message flow.

Any future generated diagram must be consistent with these diagrams.

---

# 31. Final Locked Direction Statement

```text
SCRIPE Release 1 is the Enterprise Business Foundation release.
It starts with refactor, not with feature stuffing.
It builds horizontal business modules with enterprise-grade boundaries.
It keeps existing core modules but prevents them from becoming God modules.
It separates tenants from branches, platform billing from tenant billing,
admin identity from staff profile, user identity from CRM contact,
and communication from integrations.
It makes analytics, custom fields, work management, permissions, quotas,
audit, docs, tests, UI/UX, and agile governance first-class from day one.
```

This is the decision base. Future work must either follow it or deliberately replace it with a newer approved decision record.

---

# 32. Appendix A — Original v1 Master Decision Record

The original v1 is preserved below for continuity. v2 supersedes it where this document is more explicit.


# SCRIPE Enterprise Business Foundation — Master Decision Record

> **Document Type:** Master Decision Record / Product Architecture Blueprint / Agile Operating Model  
> **Project:** SCRIPE  
> **Release:** Release 1 — Enterprise Business Foundation  
> **Status:** Locked Strategic Direction, Pending Implementation Planning  
> **Prepared for:** SCRIPE Founder, Product, Engineering, Architecture, QA, Design, and Future AI Agents  
> **Language:** Arabic operational commentary + English technical taxonomy  
> **Date:** 2026-07-02  

---

## 0. How to Use This Document

This file is the **first source of truth** for the decisions made during the SCRIPE Phase 0 → Release 1 transition. It is not a prompt. It is not a loose brainstorm. It is a strategic and technical master reference.

Use it to:

1. Align product, engineering, design, QA, and AI agents.
2. Prevent repeated debates around tenancy, branches, billing, permissions, CRM, HRMS, finance, inventory, analytics, and communication boundaries.
3. Convert the Release 1 vision into Jira initiatives, epics, features, stories, and sprint plans.
4. Guard against God modules, fake MVPs, hidden coupling, and future architecture collapse.
5. Generate future implementation prompts, PRDs, ADRs, diagrams, and execution plans.

**Non-negotiable rule:** if a future implementation contradicts this document, the implementation is wrong unless a newer signed decision record replaces this file.

---

## 1. Executive Decision Summary

SCRIPE Phase 0 is considered practically complete. The platform has reached the point where the next valuable step is no longer another broad audit of the core runtime, but the design and implementation of a real horizontal business foundation.

The locked direction is:

```text
SCRIPE is not only an infrastructure starter.
SCRIPE Release 1 must become an Enterprise Business Foundation.
```

Release 1 will build the minimum **business-operational foundation** required before choosing deep verticals such as healthcare, real estate, education, commerce, franchise management, public services, or other future industry systems.

This Release is **not a weak MVP**. It is an enterprise-grade horizontal foundation with phased functional depth.

```text
Modules may start with foundational feature depth,
but their boundaries, data ownership, security, permissions, auditability,
extensibility, analytics, UI/UX, and documentation must be production-grade from day one.
```

### Locked Release 1 Module Direction

New/refactored horizontal modules:

1. Communication
2. Integrations
3. Media / File Foundation
4. Organization
5. HRMS
6. CustomFields
7. WorkManagement
8. Analytics
9. CRM
10. Documents
11. ServiceManagement
12. Workflow
13. Catalog
14. Finance
15. Inventory

Existing core modules remain:

1. Identity
2. Entitlements
3. Compliance
4. Plugins
5. Marketplace

Plugins and Marketplace remain part of SCRIPE but are **not the main Release 1 execution focus**.

---

## 2. Current SCRIPE Reality Snapshot

SCRIPE currently has a strong modular SaaS platform foundation. The verified core modules are:

- Identity
- Entitlements
- Compliance
- Plugins
- Marketplace

The current documentation and architecture describe SCRIPE as a .NET 10 / Next.js 16 modular monolith with Clean Architecture, CQRS, frontend modular architecture, CLI tooling, Studio tooling, multi-provider database support, and extensive Identity/Entitlements/Compliance foundations.

### Current Strengths

- Modular monolith foundation.
- Identity, admins, users, roles, permissions, tenants, hierarchy, impersonation, and tenant management.
- Entitlements, editions, features, quotas, platform billing foundations.
- Compliance foundation.
- Plugins and Marketplace foundations.
- CLI and Studio developer tooling.
- Backend/frontend module generation philosophy.
- Frontend MVVM / ViewModel architecture.
- Existing permissions, scope override, field restriction concepts.
- Existing tenant hierarchy and drill-down/impersonation concepts.

### Current Gaps for Business Productization

SCRIPE does **not** yet have real production business modules such as:

- CRM
- HRMS
- Inventory
- Finance
- Catalog
- Service Management
- Documents
- Work Management
- Analytics Builder
- Custom Fields engine

Any existing mock CRM/HRMS/Inventory modules are not considered real business modules.

### Core Problem

The platform foundation is strong, but the business foundation is missing. If SCRIPE continues adding features without clarifying the horizontal business model, it risks:

- Entitlements becoming a God module.
- Identity owning non-identity communication concerns.
- Tenant hierarchy being misused as branch hierarchy.
- Admin/User/Staff/Contact concepts collapsing into one confusing model.
- Platform billing and tenant business billing mixing.
- CRM, HRMS, Finance, and Inventory being built on wrong ownership boundaries.
- Analytics becoming dashboard fragments instead of an enterprise reporting foundation.

---

## 3. The Governing Principle

```text
Enterprise architecture first.
Functional depth phased.
No weak MVP.
No God modules.
No hidden coupling.
No fake business claims.
```

Release 1 must build systems that are:

- Production-oriented.
- Security-aware.
- Tenant-safe.
- Microservice-ready.
- Auditable.
- Extensible.
- Analytics-ready.
- UI/UX-ready.
- Documentation-ready.
- Agile-deliverable.

---

## 4. Release 1 Name and Definition

### Official Name

```text
SCRIPE Enterprise Business Foundation Release
```

### Definition

Release 1 is the first major business foundation release that turns SCRIPE from a pure SaaS infrastructure platform into a horizontally reusable enterprise operating base.

It creates the reusable modules needed for future vertical applications.

```mermaid
flowchart LR
    Core[SCRIPE Core Platform]
    Core --> Identity[Identity]
    Core --> Entitlements[Entitlements]
    Core --> Compliance[Compliance]
    Core --> Plugins[Plugins]
    Core --> Marketplace[Marketplace]

    Core --> R1[Release 1 Enterprise Business Foundation]
    R1 --> Org[Organization + HRMS]
    R1 --> CRM[CRM]
    R1 --> Docs[Documents]
    R1 --> Service[Service Management]
    R1 --> Workflow[Workflow + Approvals]
    R1 --> Catalog[Catalog]
    R1 --> Finance[Finance]
    R1 --> Inventory[Inventory]
    R1 --> Analytics[Analytics]
    R1 --> Custom[Custom Fields]
    R1 --> Work[Work Management]

    R1 --> Verticals[Future Vertical Operating Systems]
    Verticals --> Health[Healthcare]
    Verticals --> RealEstate[Real Estate]
    Verticals --> Education[Education]
    Verticals --> Commerce[Commerce]
    Verticals --> Government[Government]
```

---

## 5. Locked Release Phasing

The Release 1 execution sequence is locked as follows:

```text
Sprint 0
↓
Foundation Refactor
↓
Organization + HRMS Core
↓
CustomFields + WorkManagement + Analytics Foundation
↓
CRM
↓
Documents
↓
ServiceManagement
↓
Workflow / Approvals Expansion
↓
Catalog
↓
Finance
↓
Inventory
↓
Advanced Analytics / Report Builder
```

### Formal Phase Map

| Phase | Name | Purpose | Blocking Rule |
|---|---|---|---|
| Sprint 0 | Architecture & Planning | Master decisions, repo discovery, Jira structure, ADRs, DoD | Must happen first |
| Phase 1 | Foundation Refactor | Extract/fence Communication, Integrations, Media, Entitlements boundaries | Must precede business modules |
| Phase 2 | Business Foundation Kernel | Organization, HRMS Core, CustomFields, WorkManagement, Analytics foundation | Required before CRM depth |
| Phase 3 | CRM | PlatformSales + TenantCRM | Depends on Org, WorkManagement, CustomFields, Analytics |
| Phase 4 | Documents | Document Vault with versioning, access, expiry, requirements | Depends on Media, Workflow foundation |
| Phase 5 | ServiceManagement | Cases/Requests/Tickets foundation | Depends on CRM, Documents, WorkManagement |
| Phase 6 | Workflow | Workflow + Approvals expansion | Supports docs, finance, service, inventory |
| Phase 7 | Catalog | Sellable product/service/package definitions | Required before Finance and Inventory |
| Phase 8 | Finance | Tenant business invoices/payments/commission | Depends on Catalog |
| Phase 9 | Inventory | Stock, warehouses, movements, reservations | Depends on Catalog and Organization |
| Phase 10 | Analytics Expansion | Builder, exports, dashboards, scheduled reports | Begins early, expands late |

---

## 6. Refactor-First Decision

The user explicitly locked:

```text
Refactor before anything.
```

This means no CRM, HRMS, Finance, Inventory, or ServiceManagement implementation should begin before the foundation boundaries are clarified and the refactor plan is created.

### Why Refactor First

If new business modules are built on top of current mixed boundaries, SCRIPE risks creating new technical debt immediately.

The specific danger zones:

1. Communication concerns inside or near Identity/System.
2. Webhooks mixed between communication, plugins, integration, and platform events.
3. File upload/media concerns confused with business documents.
4. Entitlements currently holding concepts that may belong later to Catalog/Finance/CRM.
5. Admin/User semantics needing a strong glossary before business users/staff/customers are added.
6. Permission model needing branch/team/entity scopes before business modules are added.

### Foundation Refactor Scope

```mermaid
flowchart TD
    Current[Current Mixed Foundation Concerns]
    Current --> Identity[Identity owns auth/admin/user/tenant]
    Current --> Ent[Entitlements owns platform editions/billing/features]
    Current --> Sys[System/Monitoring/Dashboard]
    Current --> Msg[Communication-like controllers]
    Current --> Files[Media/File controllers]

    Msg --> Comm[Communication Module]
    Msg --> Int[Integrations Module]
    Files --> Media[Media / File Foundation]
    Ent --> EntFence[Entitlements Boundary Fence]
    Identity --> Glossary[Identity Naming + Actor Semantics]
```

---

## 7. Actor Model

The actor model is one of the most important foundations in SCRIPE. Misnaming actors will corrupt every future module.

### Official Actor Taxonomy

| Actor / Entity | Meaning | Login? | Scope | Notes |
|---|---|---:|---|---|
| PlatformOwner | The company/organization that owns SCRIPE | Not directly | Platform | Legal/business owner |
| PlatformStaff | Employee of SCRIPE itself | Optional | Platform organization | Sales/support/engineering/finance |
| PlatformAdmin | Backoffice operator for SCRIPE | Yes, Admin identity | Platform | May be SuperAdmin, Support, Finance, etc. |
| Tenant | Company/workspace subscribed to SCRIPE | N/A | Commercial/workspace boundary | Pays or is managed through SCRIPE |
| SubTenant | Child workspace/entity under a tenant | N/A | Commercial/workspace boundary | Not a branch |
| TenantAdmin | Operator/admin inside a tenant | Yes, Admin identity | Tenant | Manages tenant operations |
| BranchAdmin | Admin scoped to branch | Yes, Admin identity | Branch | Created/invited optionally |
| StaffMember | Employee profile in Organization/HRMS | Optional link to Admin | Tenant/branch/team | Business profile, not login by itself |
| Account | Customer/company managed by tenant | No by default | Tenant CRM | Can be individual/company/etc. |
| Contact | Person related to Account | Optional link to User | Tenant CRM | Can become portal user |
| User | Portal/end-user identity | Yes, User identity | Tenant/customer-facing | Not an admin |
| PortalUser | Usage role of User linked to Contact/Account | Yes | Portal | May access documents/cases/etc. |
| Developer | Plugin/API/integration developer | Yes depending on context | Platform or tenant | Future marketplace/API use |

### Admin vs User Decision

Locked decision:

```text
Admin = backoffice/operator login.
User = portal/end-user login.
```

Do **not** rename Admin table to User now. Do **not** rename User table to Client.

Why:

- Admin/User separation already exists conceptually.
- “Client” is overloaded: OAuth client, API client, CRM client, legal client, customer client.
- Refactoring table names now risks breaking current auth flows.

Recommended glossary:

```text
Admin          = Backoffice / Operator Identity
User           = Portal / End-User Identity
StaffMember    = Employee profile
Contact        = CRM person
Account        = CRM customer/company
Client         = Avoid as identity-table name
```

### Same Email Across Contexts

Locked decision:

```text
Email is unique per tenant.
The same email may be Admin in one tenant and User in another tenant.
```

Example:

```text
ahmed@example.com
- Tenant A: Admin / Sales Manager
- Tenant B: User / Customer Portal
- Tenant C: Contact only, no login
```

---

## 8. Tenant, SubTenant, Branch, Department, Team, Location

This is the most dangerous architecture area. The decision is locked:

```text
Tenant/SubTenant is not Branch.
Branch is not SubTenant.
```

### Official Semantics

| Concept | Meaning | Typical Use | Has Subscription? | Has Quotas? | Owns Data Boundary? |
|---|---|---|---:|---:|---:|
| Tenant | Commercial/workspace boundary | A subscribed company | Yes | Yes | Yes |
| SubTenant | Child workspace/business boundary | Franchisee, agency client, subsidiary | Maybe | Yes/allocated | Yes |
| Branch | Operational/access/reporting boundary inside tenant | Cairo branch, Alex branch, HQ | No by default | Allocated from tenant | No separate tenant boundary |
| Department | Functional org unit | Sales, Finance, HR | No | Maybe operational | No |
| Team | Work group | Sales Team A | No | Maybe operational | No |
| Location | Physical/logical place | Warehouse, room, customer site | No | Maybe | No |

### Tenant vs Branch Rule

Ask:

```text
Does this entity have its own subscription, commercial relationship, branding, admins, domain, or workspace-level isolation?
```

If yes, it is probably Tenant/SubTenant.

Ask:

```text
Is this only an operational place/unit inside the same company?
```

If yes, it is probably Branch/Department/Team/Location.

### Tenant/SubTenant Hierarchy

```mermaid
flowchart TD
    Platform[SCRIPE Platform]
    Platform --> T1[Tenant: Agency]
    T1 --> ST1[SubTenant: Client A]
    T1 --> ST2[SubTenant: Client B]
    Platform --> T2[Tenant: Franchise Brand]
    T2 --> ST3[SubTenant: Franchisee Cairo]
    T2 --> ST4[SubTenant: Franchisee Alex]
```

### Branch Hierarchy

```mermaid
flowchart TD
    Tenant[Tenant: Acme Real Estate]
    Tenant --> Org[Organization]
    Org --> HQ[Head Office]
    Org --> R1[Region: Cairo]
    R1 --> B1[Branch: New Cairo]
    R1 --> B2[Branch: Nasr City]
    Org --> R2[Region: Alexandria]
    R2 --> B3[Branch: Smouha]
    B1 --> D1[Department: Sales]
    B1 --> D2[Department: Operations]
    D1 --> Team1[Team: Sales Team A]
```

### Platform Branches

SCRIPE itself may also have Organization/Branches:

```text
SCRIPE Platform Organization
- HQ
- Middle East Office
- Europe Region
- Sales Department
- Support Department
- Engineering Department
```

But platform branches do **not** imply access to tenant business data.

---

## 9. Parent Tenant Access to Child Tenant Data

Locked decision:

```text
Default: Parent sees metadata, usage, quota, and billing state.
Business data requires audited drill-down or delegated access.
```

### Access Levels

| Level | Name | Parent Can See | Use Case |
|---|---|---|---|
| 0 | No Access | Nothing beyond relationship existence | High isolation |
| 1 | Metadata Only | Name, status, usage, quota, billing state | Default |
| 2 | Audited Drill-down | Business data under explicit context | Support/governance |
| 3 | Delegated Admin | Full delegated admin by contract | Franchise/reseller/managed client |

### Parent Access Flow

```mermaid
flowchart TD
    A[Parent Admin requests child access]
    B{Has delegated permission?}
    C[Reject]
    D{Access type?}
    E[Metadata view]
    F[Audited drill-down]
    G[Delegated admin session]
    H[Require reason]
    I[Create audit log]
    J[Time-limited context]
    K[Access child tenant]

    A --> B
    B -->|No| C
    B -->|Yes| D
    D -->|Metadata| E
    D -->|Drill-down| H
    D -->|Delegated Admin| H
    H --> I
    I --> J
    J --> K
```

---

## 10. Branch Quotas and Branch Admins

### Branch Quotas

Locked decision:

```text
Tenant quota is the upper limit.
Branch quota is an allocation from tenant quota.
Sum of branch allocations must not exceed tenant quota.
```

Example:

| Quota | Tenant Total | Cairo Branch | Alex Branch | HQ |
|---|---:|---:|---:|---:|
| Staff | 100 | 30 | 20 | 50 |
| Storage GB | 100 | 30 | 20 | 50 |
| Contacts | 50,000 | 15,000 | 10,000 | 25,000 |
| Requests/month | 20,000 | 7,000 | 5,000 | 8,000 |

### Branch Admin Creation

Locked decision:

```text
Branch creation supports optional admin creation/invite/assignment.
```

Options:

1. Assign existing staff/admin as branch manager.
2. Invite new branch admin.
3. Auto-create branch admin account if policy allows.
4. Create branch without admin temporarily if tenant policy allows.

### Branch Admin Creation Flow

```mermaid
flowchart TD
    A[Create Branch]
    B{Manager assignment mode?}
    C[Assign existing Admin]
    D[Invite new Admin]
    E[Auto-create Admin]
    F[No manager temporarily]
    G[Create branch role scoped to branch]
    H[Allocate quotas]
    I[Audit branch creation]
    J[Branch active]

    A --> B
    B --> C
    B --> D
    B --> E
    B --> F
    C --> G
    D --> G
    E --> G
    F --> G
    G --> H
    H --> I
    I --> J
```

### Staff Multi-Branch

Locked decision:

```text
Staff may belong to multiple branches.
```

Recommended entity:

```text
StaffBranchAssignment
- Id
- TenantId
- StaffMemberId
- BranchId
- RoleInBranch
- IsPrimary
- EffectiveFrom
- EffectiveTo
- Status
- CreatedAt
- CreatedBy
```

### Account Multi-Branch

Locked decision:

```text
Account may relate to multiple branches.
```

Recommended entity:

```text
AccountBranchRelationship
- Id
- TenantId
- AccountId
- BranchId
- RelationshipType
- IsPrimary
- EffectiveFrom
- EffectiveTo
```

---

## 11. PlatformEdition, Tenant Offerings, Customer Plans, SubTenant Packages

### Locked Naming

| Direction | Name | Description |
|---|---|---|
| SCRIPE → Tenant | PlatformEdition | SCRIPE plan sold to tenant |
| Tenant → Customer | CustomerPlan / ServicePackage / MembershipPlan | Tenant sells to end customer |
| Tenant → SubTenant | SubTenantPackage / ChildWorkspacePlan | Tenant packages child workspaces |
| Tenant → Customer/Business | TenantOffering | Generic umbrella term |

### Never Do This

Do not call tenant-created packages “Editions” in business language.

Why:

```text
Edition is reserved for platform-level SCRIPE subscription plans.
Tenant-created plans are Offerings, CustomerPlans, MembershipPlans, ServicePackages, or SubTenantPackages.
```

### PlatformEdition Controls

PlatformEdition controls:

- CanCreateBranches
- MaxBranches
- CanCreateSubTenants
- MaxSubTenants
- CanCreateCustomerPlans
- CanCreateSubTenantPackages
- CanCollectCustomerPayments
- CanUseTenantPaymentGateway
- CanUsePlatformManagedPayments
- PlatformCommissionRate
- CanUseCustomDomain
- CanUseWhiteLabel
- CanUseAPIKeys
- CanUseWebhooks
- CanUseOpenWA
- CanUseAdvancedReports
- CanUseDashboardBuilder
- CanUseWorkflowBuilder
- MaxCustomFields
- MaxWorkflows
- MaxStorageGB
- MaxStaff
- MaxPortalUsers
- MaxContacts
- MaxRequestsPerMonth

### Feature Gate Pipeline

```mermaid
flowchart TD
    A[Request/Command]
    B{Feature enabled by PlatformEdition?}
    C[Reject: Feature disabled]
    D{Quota available?}
    E[Reject: Quota exceeded]
    F{User/Admin has permission?}
    G[Reject: Forbidden]
    H{Scope allows record?}
    I[Reject: Out of scope]
    J{ABAC/PBAC policy passes?}
    K[Reject: Policy blocked]
    L[Apply field-level restrictions]
    M[Execute handler]
    N[Audit + Analytics event]

    A --> B
    B -->|No| C
    B -->|Yes| D
    D -->|No| E
    D -->|Yes| F
    F -->|No| G
    F -->|Yes| H
    H -->|No| I
    H -->|Yes| J
    J -->|No| K
    J -->|Yes| L
    L --> M
    M --> N
```

---

## 12. Billing and Commission Model

SCRIPE must support three payment/commercial models.

### Model A — Pure SaaS Subscription

```text
SCRIPE ← Tenant
Tenant ← Customers outside SCRIPE payment rails
```

Default model.

SCRIPE only charges tenant for PlatformEdition.

### Model B — Tenant Direct Collection + SCRIPE Commission

```text
Customer → Tenant connected account
Commission → SCRIPE
```

Tenant is merchant-facing. SCRIPE receives application/platform commission if payment rails are used.

### Model C — Platform Facilitated Payment

```text
Customer → SCRIPE Platform
SCRIPE → Tenant payout/settlement
SCRIPE retains commission
```

Advanced/marketplace model. Higher accounting/legal/settlement responsibilities.

### Locked Default

```text
Architecture supports all three.
Default execution starts with Model A.
Next supported model is Model B.
Model C is advanced.
```

### Child Tenant Billing Models

| Model | Description | Default? |
|---|---|---:|
| ParentPaysSCRIPE | Parent tenant pays SCRIPE for children | Yes default |
| ChildPaysSCRIPE | Child tenant pays SCRIPE directly | Supported |
| ChildPaysParent | Child pays parent; parent pays SCRIPE | Supported for reseller/franchise |
| Hybrid/Contract | Custom enterprise contract | Supported as future extension |

Recommended entity:

```text
TenantCommercialRelationship
- Id
- ParentTenantId
- ChildTenantId
- RelationshipType
- BillingResponsibility
- CommissionModel
- CommissionRate
- SettlementMode
- EffectiveFrom
- EffectiveTo
- Status
```

---

## 13. Entitlements Boundary

Entitlements remains responsible for **PlatformEdition, platform subscriptions, feature gates, and platform quotas**.

### Entitlements Owns

- PlatformEdition
- Feature definitions
- TenantSubscription to PlatformEdition
- Platform-level Subscription
- PlatformInvoice
- PlatformPayment
- Platform quotas
- Feature overrides
- QuotaCounter
- PlatformCommission configuration where directly tied to SCRIPE revenue model

### Entitlements Does Not Own Long-Term

- Tenant customer invoice
- Tenant accounting/finance ledger
- CRM leads/accounts/contacts
- Tenant product catalog
- Tenant service catalog
- Tenant inventory
- Tenant customer payments

### Migration Rule

Existing TenantPlan/UserSubscription-like concepts are fenced for compatibility while Catalog/Finance are built cleanly.

```text
Do not build future CustomerInvoice or Catalog Product on top of Entitlements by accident.
```

---

## 14. Permission, Scope, ABAC, PBAC, Field Security

SCRIPE should keep its existing RBAC foundation but elevate it into a full enterprise access-control model.

### Access-Control Layers

```text
Feature Gate
↓
Quota Gate
↓
Permission
↓
Scope
↓
ABAC/PBAC Policy
↓
Field-Level Security
↓
Audit
```

### Permission Naming

Pattern:

```text
{module}.{resource}.{action}
```

Examples:

```text
crm.accounts.view
crm.accounts.create
crm.accounts.update
crm.accounts.delete
crm.accounts.export
crm.leads.convert_to_tenant
crm.leads.convert_to_subtenant
documents.documents.download
finance.invoices.approve
inventory.adjustments.approve
workflow.definitions.manage
analytics.reports.export_pdf
```

### Scope Model

Recommended scopes:

```text
platform_all
platform_region
platform_support_metadata
tenant_tree
tenant_only
subtenant_tree
branch_tree
branch_only
department_only
team_only
assigned
own
customer_visible
```

### Scope Semantics

| Scope | Meaning |
|---|---|
| platform_all | Full platform scope; extreme restriction |
| platform_region | Platform internal regional scope |
| platform_support_metadata | Tenant metadata only, no business data |
| tenant_tree | Tenant + child tenants if delegated |
| tenant_only | Only current tenant |
| subtenant_tree | Current child tenant and descendants |
| branch_tree | Branch and child branches |
| branch_only | Exact branch only |
| department_only | Department only |
| team_only | Team only |
| assigned | Records assigned to actor |
| own | Records created/owned by actor |
| customer_visible | Only records intentionally exposed to portal/customer |

### Role Inheritance

Locked decision:

```text
Role inheritance is allowed inside tenant only.
No inheritance across tenants.
No platform role inherits tenant role.
No child tenant role automatically inherits parent tenant admin role.
```

Example:

```text
Sales Agent
→ Branch Sales Manager
→ Regional Sales Manager
```

### Separation of Duties

Required policies:

```text
CannotApproveOwnAction
CannotCreateAndApproveInvoice
CannotUploadAndApproveSameDocument
CannotRefundAndApproveOwnRefund
CannotModifyRoleAndAssignToSelf
RequiresDifferentApprover
RequiresHigherScopeApprover
```

### Field-Level Security

Tenant-configurable within platform-defined boundaries.

Rules:

1. Platform defines system-protected fields.
2. Tenant can configure visibility for allowed fields.
3. Export obeys field restrictions.
4. Download obeys document/security policies.
5. Masking/nulling must happen server-side.
6. Field rule changes are audited.

### Export/Download Permissions

Export/download are separate from view.

```text
crm.accounts.view != crm.accounts.export
documents.view != documents.download
reports.view != reports.export_pdf
reports.view != reports.export_excel
```

---

## 15. Support Access and Impersonation

### Platform Support Access Modes

| Mode | Meaning |
|---|---|
| Disabled | Platform support cannot access tenant business data |
| ReasonAndAudit | Must provide reason; full audit; time-limited |
| TenantApprovalRequired | Tenant admin approval required |
| EmergencyBreakGlass | Emergency access, extreme audit and alerts |

Locked default:

```text
Configurable per tenant.
Default = ReasonAndAudit.
High-security tenants may require approval.
```

### Impersonation vs Drill-Down

| Concept | Meaning | Permissions Used | Audit Required |
|---|---|---|---|
| Drill-down | Platform/admin enters tenant context as themselves | Actor's platform/delegated permissions | Yes |
| Impersonation | Actor acts as target user/admin | Target's permissions, impersonator attached | Yes |
| Support metadata view | Platform support sees operational metadata | Platform support permissions | Yes |

### Support Flow

```mermaid
sequenceDiagram
    participant P as Platform Support
    participant S as Support Access Service
    participant T as Tenant Policy
    participant A as Audit
    participant C as Tenant Context

    P->>S: Request support access with reason
    S->>T: Check tenant support access mode
    alt Disabled
        T-->>S: Reject
        S-->>P: Access denied
    else Approval required
        S->>T: Request tenant approval
        T-->>S: Approved/Rejected
    else Reason and audit
        T-->>S: Allowed
    end
    S->>A: Create support access audit record
    S->>C: Open time-limited context
    C-->>P: Scoped access granted
```

---

## 16. Module Boundary Map

### High-Level Module Ownership

| Module | Owns | Must Not Own |
|---|---|---|
| Identity | Auth, Admin/User identities, roles, permissions, tenant core identity | CRM contacts, HRMS staff profile, communication business logs |
| Entitlements | Platform editions, features, quotas, platform subscriptions | Tenant customer invoices, tenant product catalog |
| Compliance | Data governance, DSR, consent, retention policies | Business workflow logic |
| Communication | Email, notifications, templates, delivery logs, WhatsApp/OpenWA adapter | Webhook/API key infrastructure |
| Integrations | API keys, incoming/outgoing webhooks, external connectors | Human communication messages |
| Media/File Foundation | Blob/file storage, technical file metadata | Business document lifecycle |
| Organization | Branches, departments, teams, locations, organization units | Payroll/finance |
| HRMS | Staff profiles, employment basics, job titles, managers | CRM customers |
| CustomFields | Dynamic field definitions/values/security | Entity core ownership |
| WorkManagement | Tasks, notes, comments, assignments, tags, timeline | Domain-specific entities like Lead/Invoice |
| Analytics | Metrics, dashboards, reports, widgets, exports | Source transactional ownership |
| CRM | PlatformSales + TenantCRM leads/accounts/contacts/opportunities | Tenant invoices/products |
| Documents | Document vault, versions, requirements, expiry, approval, access | Raw blob storage implementation |
| ServiceManagement | Requests/cases/tickets, SLA fields, requester, assignee | CRM account ownership |
| Workflow | Definitions, transitions, approvals, policies | Business entity data |
| Catalog | Products, services, packages, prices, tax categories | Invoices/payments |
| Finance | Customer invoices, payments, receipts, refunds, settlements, commissions | Platform editions |
| Inventory | Warehouses, stock, movements, transfers, reservations | Product commercial definition |
| Plugins | Plugin registry/lifecycle | Core business module ownership |
| Marketplace | Listings, reviews, developers, payouts | Internal finance ledger unless explicitly marketplace finance |

---

## 17. Cross-Module Communication Rules

### Forbidden

- One module injects another module's DbContext.
- One module uses another module's Infrastructure layer.
- One module creates EF navigation properties to another module's aggregate.
- Business modules import each other's frontend internals.
- Direct synchronous service calls that create circular dependencies.

### Allowed

- Shared IDs.
- Application contracts.
- Events.
- Internal query proxies.
- Read models.
- API composition.
- Frontend navigation by ID.
- Shared kernel primitives only when truly generic.

### Rule

```text
Store foreign module IDs, not foreign module entities.
```

Example:

```text
ServiceRequest
- AccountId
- ContactId
- BranchId
- AssignedStaffMemberId
```

But no EF navigation to CRM.Account, CRM.Contact, Organization.Branch, HRMS.StaffMember.

### Cross-Module Event Flow

```mermaid
flowchart LR
    CRM[CRM Lead Converted]
    CRM --> Outbox[Outbox Event]
    Outbox --> Work[WorkManagement creates timeline item]
    Outbox --> Analytics[Analytics records conversion metric]
    Outbox --> Comm[Communication sends notification]
    Outbox --> Org[Organization/Identity provisions tenant if platform lead]
```

---

## 18. Communication Module

### Purpose

Communication owns all human/business messaging concepts.

### Owns

- Email templates
- Email sending abstraction
- Email delivery log
- In-app notifications
- Notification preferences
- Message templates
- Delivery status
- Communication timeline
- SMS provider adapter
- WhatsApp/OpenWA provider adapter

### Does Not Own

- Incoming/outgoing webhooks infrastructure
- API keys
- Plugin webhooks
- Event bus infrastructure
- Domain events storage

### Communication Provider Model

```text
CommunicationProvider
- Id
- TenantId?
- ProviderType: SMTP | SendGrid | Twilio | WhatsAppOpenWA | Other
- IsEnabled
- ConfigurationSecretRef
- Capabilities
- RateLimitPolicy
- HealthStatus
```

### OpenWA Strategy

Locked decision:

```text
OpenWA assessment and adapter planning starts from Release 1.
```

OpenWA is treated as a Communication Provider Adapter, likely isolated as a separate adapter service or worker.

Use cases:

1. Send WhatsApp messages for case updates.
2. Send appointment reminders.
3. Send payment reminders.
4. Request missing documents.
5. Receive customer replies.
6. Convert unknown WhatsApp numbers into leads.
7. Link conversations to CRM Contact/Account.
8. Create ServiceRequest from inbound message.
9. Show WhatsApp conversation in timeline.
10. Run future consent-based campaigns.

### OpenWA Runtime Options

| Option | Description | Verdict |
|---|---|---|
| Embedded in API | Runs in core backend process | Avoid unless proven safe |
| Separate Adapter Service | Dedicated process/service | Enterprise preferred |
| Plugin later | Installed through plugin system | Future option |
| Worker per tenant | Isolated high-scale mode | Future enterprise option |

Recommended:

```text
Release 1 creates adapter architecture and assessment.
Runtime decision after repository review.
Default preferred direction: separate adapter service.
```

---

## 19. Integrations Module

### Purpose

Integrations owns machine-to-machine connectivity.

### Owns

- Outgoing webhooks
- Incoming webhooks
- API keys
- External connectors
- OAuth connections
- Provider credentials
- Integration logs
- HMAC signing
- Replay protection
- IP allowlists
- Connector health

### Incoming Webhook Requirements

- Source identification
- Tenant mapping
- Per-source secret
- HMAC signature verification
- Timestamp validation
- Nonce/replay protection
- Schema validation
- Rate limiting
- IP allowlist optional
- Quarantine failed messages
- Audit logs

### Outgoing Webhook Requirements

- Event subscription
- Tenant-level enablement
- Delivery attempts
- Retry policy
- Dead-letter/quarantine
- Signing secret
- Delivery log
- Event payload versioning

### API Keys

Locked decision:

```text
Release 1: API key foundation exists, public UI may remain hidden/feature-flagged.
```

API key rules:

- Store hash only.
- Display prefix only.
- Support scopes.
- Support expiration.
- Support rotation.
- Support revocation.
- Track last used.
- Support IP allowlist.
- Apply rate limits.
- Full audit trail.

---

## 20. Media / File Foundation vs Documents

### Media / File Foundation

Owns raw storage concerns:

- Upload
- Download
- Blob provider
- File metadata
- MIME validation
- Virus scan integration point
- Storage quota usage
- Signed URL / secure streaming

### Documents

Owns business document concerns:

- Document record
- Versioning
- Requirement
- Expiry
- Approval
- Access grant
- Visibility
- Business owner
- Related entity
- Customer visibility

### Relationship

```mermaid
flowchart LR
    File[Media/File Blob]
    Doc[Business Document]
    Version[Document Version]
    Req[Document Requirement]
    Access[Document Access Grant]

    Doc --> Version
    Version --> File
    Doc --> Req
    Doc --> Access
```

---

## 21. Organization Module

### Purpose

Organization is the operational structure of a tenant or the platform itself.

### Owns

- OrganizationProfile
- Branch
- BranchHierarchy
- Department
- Team
- Location
- Region
- StaffBranchAssignment reference points
- Branch quotas allocation
- Organization settings

### First Slice

- Create/update branches.
- Branch hierarchy.
- Branch manager assignment/invite option.
- Branch quota allocation.
- Departments.
- Teams.
- Locations.
- Staff assignment integration with HRMS.
- Permission scopes for branch/team/department.
- UI list/detail/tree.
- Analytics cards.

### Data Model Sketch

```text
OrganizationProfile
- Id
- TenantId
- LegalName
- DisplayName
- DefaultLocale
- DefaultTimezone

Branch
- Id
- TenantId
- ParentBranchId?
- Code
- Name
- Type
- IsHeadOffice
- Status
- AddressId?

Department
- Id
- TenantId
- BranchId?
- ParentDepartmentId?
- Name

Team
- Id
- TenantId
- DepartmentId?
- BranchId?
- Name

Location
- Id
- TenantId
- BranchId?
- Type
- Address fields
```

---

## 22. HRMS Module

### Naming Rule

The module is called **HRMS**, not HRMS Lite.

Functional depth may start foundational, but the module name is enterprise-facing.

### Owns

- StaffMember
- EmploymentProfile
- JobTitle
- Manager relationship
- StaffBranchAssignment
- StaffDepartmentAssignment
- StaffTeamAssignment
- Staff documents reference
- Staff status
- Employment lifecycle basics

### Does Not Own in First Slice

- Payroll
- Attendance
- Leave management
- Recruitment
- Performance reviews
- Benefits

But architecture must allow them later.

### Staff Login Rule

```text
StaffMember may exist without login.
If staff needs backoffice access, StaffMember links to Admin.
```

### Data Model Sketch

```text
StaffMember
- Id
- TenantId
- AdminId?
- EmployeeCode
- FullName
- WorkEmail
- PersonalEmail?
- Phone?
- Status

EmploymentProfile
- Id
- TenantId
- StaffMemberId
- JobTitleId?
- ManagerStaffMemberId?
- EmploymentType
- StartDate
- EndDate?

StaffBranchAssignment
- Id
- TenantId
- StaffMemberId
- BranchId
- RoleInBranch
- IsPrimary
- EffectiveFrom
- EffectiveTo?
```

---

## 23. CustomFields Module

### Locked Decision

```text
CustomFields is a global enterprise engine for all business modules.
```

### Purpose

Allow tenants to extend entities without code changes while preserving security, validation, queryability, auditability, and reporting.

### Owns

- FieldDefinition
- EntityFieldConfiguration
- FieldOption
- FieldValidationRule
- FieldVisibilityRule
- FieldSecurityRule
- CustomFieldValue
- CustomFieldIndexPolicy

### Supported Types

- text
- long text
- number
- decimal
- money
- date
- datetime
- boolean
- select
- multi-select
- lookup
- phone
- email
- URL
- file reference
- JSON limited/validated

### Required Security Rules

1. Tenant can configure allowed custom fields.
2. Platform defines protected/system fields.
3. Field-level restrictions apply to custom fields.
4. Export respects field restrictions.
5. Reports respect field restrictions.
6. Sensitive fields can be masked.
7. Custom field config changes are audited.
8. Custom field values must be tenant-scoped.
9. Indexing must be explicit, not automatic for everything.
10. Type changes require migration rules or are blocked.

### Custom Fields Flow

```mermaid
flowchart TD
    A[Tenant Admin creates field]
    B{Entity type supported?}
    C[Reject]
    D{Field type allowed?}
    E[Reject]
    F[Define validation/security]
    G[Publish field config]
    H[Users fill values]
    I[Field-level security applied]
    J[Analytics/reportable if enabled]

    A --> B
    B -->|No| C
    B -->|Yes| D
    D -->|No| E
    D -->|Yes| F
    F --> G
    G --> H
    H --> I
    I --> J
```

---

## 24. WorkManagement Module

### Locked Name

```text
WorkManagement
```

### Why Not Core

Core must not own business data.

### Why Not CRM

Notes, comments, timelines, tasks, assignments, and tags are needed by CRM, Documents, ServiceManagement, Finance, HRMS, Inventory, and Workflow.

### Owns

- Task
- Assignment
- Note
- Comment
- Mention
- Tag
- EntityTimeline
- FollowUp
- Watcher/Subscriber
- Work ownership

### Entity Reference Pattern

```text
RelatedEntityType
RelatedEntityId
TenantId
```

No direct EF navigation to foreign module entities.

### First Slice

- Notes on any supported entity.
- Comments internal/customer-visible.
- Tasks assigned to Admin/Staff/Team.
- Tags reusable.
- Timeline events from domain/integration events.
- Mentions optional foundation.

---

## 25. Analytics Module

### Locked Decision

```text
Analytics is a builder-capable module from day one.
```

It starts with controlled depth, but the architecture must support builder evolution.

### Owns

- MetricDefinition
- MetricEvent
- Dashboard
- DashboardWidget
- ReportDefinition
- SavedView
- FilterDefinition
- ExportJob
- AggregationSnapshot
- ScheduledReport
- ReportPermission

### Required from Every Module

Every module must define:

1. Reportable entities.
2. Reportable fields.
3. Default metrics.
4. Default widgets.
5. Export rules.
6. Permission rules.
7. Branch/team/user filters.
8. Sensitive field behavior.
9. Event emission.
10. Dashboard placement.

### Analytics Evolution

| Stage | Capability |
|---|---|
| Stage 1 | Fixed dashboards + metric contracts |
| Stage 2 | Saved views + export CSV/Excel/PDF |
| Stage 3 | Dashboard builder foundation |
| Stage 4 | Report builder with filters/groups |
| Stage 5 | Scheduled reports |
| Stage 6 | Cross-module analytics and drill-down |

### Analytics Data Flow

```mermaid
flowchart LR
    Module[Business Module Event]
    Outbox[Outbox/Event Bus]
    Metric[MetricEvent]
    Snapshot[Aggregation Snapshot]
    Widget[Dashboard Widget]
    Report[Report Builder]
    Export[PDF/Excel/CSV Export]

    Module --> Outbox
    Outbox --> Metric
    Metric --> Snapshot
    Snapshot --> Widget
    Snapshot --> Report
    Report --> Export
```

---

## 26. CRM Module

### Locked Storage Decision

```text
Same CRM module.
Separate bounded areas/tables for PlatformSales and TenantCRM.
```

### Contexts

| Context | Purpose |
|---|---|
| PlatformSales | SCRIPE’s own sales CRM for leads that may become tenants |
| TenantCRM | Tenant’s CRM for its customers/accounts/contacts/opportunities |

### Why Same Module

Shared concepts:

- Lead
- Account
- Contact
- Opportunity
- Activity
- Notes
- Conversion

Different ownership:

- PlatformSales data belongs to SCRIPE platform context.
- TenantCRM data belongs to tenant context.

### CRM Owns

- PlatformLead
- PlatformProspectAccount
- TenantLead
- Account
- Contact
- AccountContact
- Opportunity
- Pipeline
- PipelineStage
- CRM activity references
- Conversion flows

### Account Types

Support:

- Individual
- Company
- Government
- Nonprofit
- Partner
- Internal department/account if needed

### AccountContact

Locked decision:

```text
AccountContact many-to-many from day one.
```

### Lead Conversion

```mermaid
flowchart TD
    PL[Platform Lead]
    TL[Tenant Lead]
    B2B[Tenant B2B2B Lead]

    PL --> T[Tenant Created]
    PL --> PA[Platform Account/Customer]

    TL --> A[Account]
    TL --> C[Contact]
    TL --> O[Opportunity]

    B2B --> ST[SubTenant]
    B2B --> Admin[SubTenant Admin]
    B2B --> Pack[SubTenant Package]
```

### CRM Dependencies

CRM depends on:

- Organization
- HRMS Core
- WorkManagement
- CustomFields
- Analytics
- Communication
- Entitlements

---

## 27. Documents Module

### Purpose

Documents is the business document vault, not raw file upload.

### Owns

- Document
- DocumentVersion
- DocumentRequirement
- DocumentExpiry
- DocumentApproval
- DocumentAccessGrant
- DocumentVisibility
- DocumentRelatedEntity
- DocumentClassification

### Required Features

- Versioning.
- Required documents.
- Expiry date.
- Approval flow.
- Internal/customer/partner visibility.
- Access grants.
- Download permissions.
- Audit on upload/view/download/share/delete.
- Customer portal support.
- Related entity link via IDs.

### Document Requirement Flow

```mermaid
flowchart TD
    A[Entity requires document]
    B[Create DocumentRequirement]
    C[User/Customer uploads file]
    D[Create DocumentVersion]
    E{Approval required?}
    F[Pending Review]
    G[Approved]
    H[Rejected]
    I{Has expiry?}
    J[Schedule reminder]
    K[Document complete]

    A --> B
    B --> C
    C --> D
    D --> E
    E -->|Yes| F
    F --> G
    F --> H
    E -->|No| I
    G --> I
    I -->|Yes| J
    I -->|No| K
    J --> K
```

---

## 28. ServiceManagement Module

### Recommended Name

```text
ServiceManagement
```

### Core Aggregate

```text
ServiceRequest
```

May be displayed as Case/Ticket/Request depending on tenant terminology.

### Owns

- ServiceRequest
- RequestType
- RequestCategory
- RequestStatus
- Priority
- SLA fields
- Requester
- Assignee
- Internal/public comments via WorkManagement
- Attachments/Documents references
- Escalation hooks
- Status history

### Statuses

Recommended base statuses:

```text
New
Open
InProgress
Waiting
Resolved
Closed
Cancelled
```

### Comments Visibility

Locked decision:

```text
Internal and customer-visible comments must both be supported.
```

---

## 29. Workflow Module

### Locked Decision

Workflow/Approvals run in parallel and expand later.

### Owns

- WorkflowDefinition
- WorkflowStep
- WorkflowTransition
- WorkflowInstance
- WorkflowAction
- ApprovalPolicy
- ApprovalRequest
- Approver
- Decision
- Delegation
- Escalation
- StatusHistory

### First Scope

- Basic workflow definitions.
- Status transitions.
- Approval requests.
- Sequential approvals.
- Different approver requirement.
- Cannot approve own action.
- Audit history.

### Later Scope

- Visual workflow builder.
- Parallel approvals.
- Complex rule engine.
- Conditional branching.
- SLA escalation builder.

### Approval Flow

```mermaid
flowchart TD
    A[Action requires approval]
    B[Create ApprovalRequest]
    C{Approval policy}
    D[Single approver]
    E[Sequential approvers]
    F[Parallel approvers]
    G{Approver decision}
    H[Approved]
    I[Rejected]
    J[Apply transition/action]
    K[Audit decision]

    A --> B
    B --> C
    C --> D
    C --> E
    C --> F
    D --> G
    E --> G
    F --> G
    G -->|Approve| H
    G -->|Reject| I
    H --> J
    I --> K
    J --> K
```

---

## 30. Catalog Module

### Purpose

Catalog defines what is sold/offered.

### Owns

- Product
- Service
- Package
- Offering
- PriceBook
- Price
- TaxCategory
- DiscountRule foundation
- Plan/Offering definitions
- SKU commercial metadata

### Does Not Own

- Stock quantities
- Invoices
- Payments
- Accounting entries

### Relationship with Finance and Inventory

```text
Catalog = What is sold/offered.
Finance = How it is invoiced/paid/refunded.
Inventory = Where/how much stock exists and moves.
```

### Catalog Flow

```mermaid
flowchart LR
    Product[Product/Service]
    Package[Package/Offering]
    Price[PriceBook/Price]
    CRM[CRM Opportunity]
    Finance[Invoice Line]
    Inventory[Inventory Item]

    Product --> Package
    Product --> Price
    Package --> Price
    Price --> CRM
    Price --> Finance
    Product --> Inventory
```

---

## 31. Finance Module

### Locked Decision

Finance is enterprise-designed from day one, with safe foundational scope in Release 1.

### Owns

- CustomerInvoice
- InvoiceLine
- CustomerPayment
- Receipt
- Refund
- CreditNote
- PaymentGatewayConnection
- CommissionRule
- SettlementRecord
- Tax basics
- Payment allocation foundation

### Does Not Own

- PlatformInvoice
- PlatformEdition
- PlatformSubscription

Those stay in Entitlements.

### First Scope

- Customer invoices.
- Payments.
- Receipts.
- Refunds.
- Credit note basics.
- Commission calculation.
- Settlement records.
- Payment gateway connection abstraction.

### Later Scope

- General ledger.
- Chart of accounts.
- Journal entries.
- Full accounting periods.
- Revenue recognition.
- Advanced taxes.

### Finance Flow

```mermaid
sequenceDiagram
    participant C as Catalog
    participant CRM as CRM/Service
    participant F as Finance
    participant PG as Payment Gateway
    participant A as Analytics

    CRM->>F: Request invoice from offering/package
    F->>C: Resolve price/tax/discount
    F->>F: Create CustomerInvoice
    F->>PG: Create payment session/charge
    PG-->>F: Payment succeeded/failed webhook
    F->>F: Create receipt/payment record
    F->>A: Emit revenue metric event
```

---

## 32. Inventory Module

### Locked Decision

Inventory is enterprise-designed from day one, foundational scope first.

### Owns

- Warehouse
- StockLocation
- InventoryItem
- StockBalance
- StockMovement
- Transfer
- Adjustment
- Reservation
- ExpiryDate support
- Batch/Serial optional foundation

### Depends On

- Catalog for product/SKU definition.
- Organization for branch/location structure.
- Analytics for inventory KPIs.
- Workflow for approval of adjustments/transfers if configured.

### First Scope

- Warehouse/location setup.
- Item linkage to Catalog Product/SKU.
- Stock balance.
- Stock movements.
- Adjustments.
- Transfers.
- Reservations.
- Expiry date.
- Batch/serial foundation optional.

### Inventory Flow

```mermaid
flowchart TD
    Product[Catalog Product/SKU]
    Item[Inventory Item]
    WH[Warehouse]
    Bal[Stock Balance]
    Move[Stock Movement]
    Res[Reservation]
    Adj[Adjustment]
    Trans[Transfer]

    Product --> Item
    Item --> Bal
    WH --> Bal
    Move --> Bal
    Res --> Bal
    Adj --> Move
    Trans --> Move
```

---

## 33. Compliance Integration for New Modules

Every new module must implement compliance hooks.

### Required Hooks

- Export personal data.
- Delete/anonymize personal data.
- Identify retention candidates.
- Respect consent where relevant.
- Identify sensitive fields.
- Map data categories.
- Audit access/export/delete.

### Module Compliance Matrix

| Module | Personal Data? | Retention Needed? | DSR Export/Delete? |
|---|---:|---:|---:|
| CRM | Yes | Yes | Yes |
| HRMS | Yes | Yes | Yes |
| Documents | Yes | Yes | Yes |
| ServiceManagement | Yes | Yes | Yes |
| Finance | Yes | Yes | Yes |
| Inventory | Sometimes | Maybe | Maybe |
| Communication | Yes | Yes | Yes |
| WorkManagement | Yes | Yes | Yes |
| Analytics | Aggregated + possible personal filters | Yes | Controlled |
| CustomFields | Depends on tenant fields | Yes | Yes |

---

## 34. Security Standards Baseline

SCRIPE Release 1 must align with:

1. OWASP ASVS for application security verification.
2. OWASP Top 10 for major web application risks.
3. NIST RBAC concepts for role hierarchy and constraints.
4. NIST ABAC SP 800-162 for attribute-based decisions.
5. Microsoft Entra Administrative Units as a practical inspiration for scoped administration.
6. Scrum Guide / Scrum.org Definition of Done for agile increment quality.

### Practical Security Requirements

- Server-side access enforcement only; frontend checks are not enough.
- No cross-tenant data leaks.
- No branch-scope bypass.
- No export without explicit export permission.
- No download without explicit download permission.
- No support access without audit and reason.
- No impersonation without full actor chain audit.
- No custom field security bypass.
- No incoming webhook without signature/replay validation.
- No API key storage in plaintext.
- No hard delete by default.
- Every sensitive operation emits audit and analytics event.

---

## 35. Agile Operating Model

### Official Hierarchy

Locked decision:

```text
Release → Initiative → Epic → Feature → Story → Subtasks
```

### Jira Mapping

If Jira/plugin supports all levels:

```text
Release = Fix Version
Initiative = Initiative issue type
Epic = Epic issue type
Feature = Feature issue type
Story = Story issue type
Subtasks = backend/frontend/tests/docs/design/QA/security
```

If Jira/plugin does not support all levels:

```text
Release = Fix Version
Initiative = Parent Epic / Initiative plugin
Epic = Jira Epic
Feature = Label / Component / Custom field
Story = Jira Story
Subtasks = Jira Subtasks
```

### Sprint 0 Required Outputs

Sprint 0 must produce:

1. Master Decision Record.
2. Module Boundary Map.
3. Data Ownership Map.
4. Actor Model.
5. Tenant/SubTenant/Branch Model.
6. Billing/Commission Model.
7. Permissions/Scopes Model.
8. Jira hierarchy configuration.
9. Definition of Done.
10. Definition of Ready.
11. Architecture Decision Records.
12. Refactor execution plan.
13. Risk register.
14. Test strategy.
15. UI/UX baseline.
16. Documentation rules.
17. Release 1 backlog skeleton.

### Definition of Ready

A story is Ready only if:

- Business outcome is clear.
- Module owner is clear.
- Data ownership is clear.
- Permissions are specified.
- Feature gates/quotas are specified.
- UI/UX acceptance is specified.
- Backend API contract is understood.
- Frontend behavior is understood.
- Tests are listed.
- Docs impact is listed.
- Analytics events are listed.
- Compliance/security impact is reviewed.
- No unresolved cross-module dependency exists.

### Definition of Done

A story is Done only if:

- Backend implemented.
- Frontend implemented.
- Tests pass.
- Permissions enforced server-side.
- Feature gates applied if relevant.
- Quotas applied if relevant.
- Audit events emitted.
- Analytics events emitted.
- Field-level security respected.
- Tenant/branch scope respected.
- UI/UX complete.
- Localization updated.
- API docs/Swagger updated.
- Docs portal updated.
- No architecture violations.
- Migrations generated correctly.
- `scripe check` or equivalent quality gate passes.
- QA accepted.

---

## 36. Release 1 Initiatives and Epics

### Initiative 1 — Foundation Refactor

Epics:

1. Communication Boundary Extraction.
2. Integrations Boundary Extraction.
3. Media/File Foundation Boundary.
4. Entitlements Boundary Fence.
5. Identity Admin/User Semantics Cleanup.
6. Permission/Scope Model Upgrade Plan.
7. Repo Discovery and Architecture Inventory.

### Initiative 2 — Organization + HRMS Core

Epics:

1. Organization Profile.
2. Branch Hierarchy.
3. Branch Quotas.
4. Branch Admin Assignment.
5. Departments and Teams.
6. Locations.
7. StaffMember.
8. EmploymentProfile.
9. Staff multi-branch assignment.
10. Manager hierarchy.

### Initiative 3 — CustomFields Engine

Epics:

1. FieldDefinition.
2. EntityFieldConfiguration.
3. FieldValidationRule.
4. FieldSecurityRule.
5. CustomFieldValue storage.
6. Field-level export masking.
7. CRM/Documents/Service integrations.

### Initiative 4 — WorkManagement

Epics:

1. Notes.
2. Comments.
3. Internal/Public visibility.
4. Tasks.
5. Assignments.
6. Tags.
7. Mentions.
8. EntityTimeline.
9. Watchers.

### Initiative 5 — Analytics Foundation

Epics:

1. MetricDefinition.
2. MetricEvent.
3. DashboardWidget.
4. Fixed dashboards.
5. Saved views.
6. Export engine foundation.
7. Report builder foundation.
8. Permission-aware analytics.

### Initiative 6 — CRM

Epics:

1. PlatformSales bounded area.
2. TenantCRM bounded area.
3. Leads.
4. Accounts.
5. Contacts.
6. AccountContact many-to-many.
7. Opportunities.
8. Pipeline/stages.
9. Lead conversion to tenant/subtenant/account.
10. CRM dashboard.

### Initiative 7 — Documents

Epics:

1. Document Vault.
2. DocumentVersion.
3. DocumentRequirement.
4. Expiry.
5. Approval.
6. Access grants.
7. Customer visibility.
8. Download security.
9. Document dashboard.

### Initiative 8 — ServiceManagement

Epics:

1. ServiceRequest.
2. RequestType/Category.
3. Status lifecycle.
4. Priority.
5. Assignment.
6. Internal/customer comments.
7. SLA fields.
8. Escalation hooks.
9. Service dashboard.

### Initiative 9 — Workflow

Epics:

1. WorkflowDefinition.
2. Workflow transitions.
3. ApprovalRequest.
4. Approver assignment.
5. Sequential approvals.
6. Delegation.
7. Escalation.
8. Decision audit.

### Initiative 10 — Catalog

Epics:

1. Product.
2. Service.
3. Package/Offering.
4. PriceBook.
5. Price.
6. TaxCategory.
7. DiscountRule foundation.
8. Catalog dashboard.

### Initiative 11 — Finance

Epics:

1. CustomerInvoice.
2. InvoiceLine.
3. CustomerPayment.
4. Receipt.
5. Refund.
6. CreditNote.
7. CommissionRule.
8. SettlementRecord.
9. PaymentGatewayConnection.
10. Finance dashboard.

### Initiative 12 — Inventory

Epics:

1. Warehouse.
2. StockLocation.
3. InventoryItem.
4. StockBalance.
5. StockMovement.
6. Adjustment.
7. Transfer.
8. Reservation.
9. Expiry support.
10. Batch/Serial foundation.
11. Inventory dashboard.

---

## 37. Anti-Patterns That Are Explicitly Forbidden

1. Using SubTenant as Branch.
2. Using Branch as Tenant.
3. Building CRM inside Entitlements.
4. Building tenant customer invoices inside Entitlements.
5. Keeping Communication inside Identity.
6. Keeping API keys/webhooks inside Communication.
7. Treating raw File upload as business Documents.
8. Putting Notes/Timeline inside CRM only.
9. Putting WorkManagement into Core.
10. Using CustomFields as uncontrolled JSON.
11. Building dashboards without Analytics contracts.
12. Allowing export with only view permission.
13. Allowing platform support to view tenant data without audit.
14. Cross-module DbContext access.
15. Cross-module EF navigation properties.
16. Frontend-only permission enforcement.
17. Hard delete by default.
18. Hidden architecture exceptions without ADR.
19. Implementing features without docs update.
20. Marking story Done without backend/frontend/tests/docs.

---

## 38. Master Data Ownership Map

| Data | Owner Module | Referenced By |
|---|---|---|
| Admin identity | Identity | HRMS, WorkManagement, Audit |
| User identity | Identity | CRM, Documents, Portal, ServiceManagement |
| Tenant | Identity/Tenancy area | All tenant modules |
| PlatformEdition | Entitlements | All feature-gated modules |
| PlatformInvoice | Entitlements | Platform billing views |
| Branch | Organization | CRM, HRMS, Finance, Inventory, Analytics |
| Department | Organization | HRMS, WorkManagement |
| StaffMember | HRMS | CRM, ServiceManagement, Workflow, Inventory |
| Account | CRM | Finance, Documents, ServiceManagement |
| Contact | CRM | Documents, Communication, ServiceManagement |
| Custom field definition | CustomFields | All supported modules |
| Note/Comment/Task | WorkManagement | All business modules |
| Metric/report | Analytics | All business modules |
| Document | Documents | CRM, HRMS, ServiceManagement, Finance |
| ServiceRequest | ServiceManagement | CRM, Documents, WorkManagement |
| WorkflowDefinition | Workflow | Documents, Finance, Inventory, ServiceManagement |
| Product/Service/Package | Catalog | CRM, Finance, Inventory |
| CustomerInvoice | Finance | CRM, ServiceManagement, Catalog |
| StockBalance | Inventory | Catalog, Finance, Analytics |

---

## 39. Release 1 System Diagram

```mermaid
flowchart TB
    subgraph Core[Existing Core]
        Identity
        Entitlements
        Compliance
        Plugins
        Marketplace
    end

    subgraph Refactor[Foundation Refactor]
        Communication
        Integrations
        Media[Media/File Foundation]
    end

    subgraph Kernel[Business Foundation Kernel]
        Organization
        HRMS
        CustomFields
        WorkManagement
        Analytics
    end

    subgraph Business[Business Modules]
        CRM
        Documents
        ServiceManagement
        Workflow
        Catalog
        Finance
        Inventory
    end

    Identity --> Organization
    Identity --> HRMS
    Entitlements --> CRM
    Entitlements --> Finance
    Compliance --> Documents

    Communication --> CRM
    Communication --> ServiceManagement
    Communication --> Documents

    Integrations --> CRM
    Integrations --> Finance
    Integrations --> ServiceManagement

    Media --> Documents

    Organization --> CRM
    Organization --> HRMS
    Organization --> Inventory
    Organization --> Finance

    HRMS --> CRM
    HRMS --> ServiceManagement
    HRMS --> Workflow

    CustomFields --> CRM
    CustomFields --> Documents
    CustomFields --> ServiceManagement
    CustomFields --> Finance
    CustomFields --> Inventory

    WorkManagement --> CRM
    WorkManagement --> Documents
    WorkManagement --> ServiceManagement
    WorkManagement --> Finance

    Analytics --> CRM
    Analytics --> Documents
    Analytics --> ServiceManagement
    Analytics --> Finance
    Analytics --> Inventory

    CRM --> Documents
    CRM --> ServiceManagement
    Catalog --> Finance
    Catalog --> Inventory
    Workflow --> Documents
    Workflow --> Finance
    Workflow --> Inventory
```

---

## 40. Implementation Governance Rules for AI Agents

Any AI agent implementing this release must obey:

1. Read this document before code changes.
2. Do not implement before producing a phase plan.
3. Do not skip refactor boundaries.
4. Do not create God modules.
5. Do not mix platform billing and tenant finance.
6. Do not bypass module boundaries.
7. Do not add frontend pages without backend/API/test/docs.
8. Do not mark tasks complete without build/test proof.
9. Do not add business entities without TenantId if tenant-scoped.
10. Do not add cross-module foreign keys across module databases.
11. Do not use direct module imports where contracts/events are required.
12. Do not create hidden assumptions; write ADRs.
13. Do not create mock modules and claim production modules.
14. Do not ignore security/permissions/analytics/custom fields.

---

## 41. Source Anchors and Reference Baseline

### Internal SCRIPE Source Anchors

- `book.md` — current updated SCRIPE documentation, admin/user, tenant management, permissions, entitlement concepts.
- `scripe_user_stories.md` — user roles, platform owner, platform admin, tenant admin, subtenant admin, end user, developer journeys.
- `scripe_developer_story.md` — architecture, module structure, CLI, backend/frontend patterns.
- `AGENTS.md` — repository rules, `scripe check`, module generation, architecture compliance.
- `scripe_business_model.md` — original SCRIPE business/revenue positioning.
- `scripe_product_knowledge_base.md` — platform positioning and current/future capability boundaries.

### External Standards Baseline

- Scrum Guide / Scrum.org Definition of Done.
- OWASP ASVS.
- OWASP Top 10.
- NIST SP 800-162 ABAC.
- NIST RBAC model references.
- Microsoft Entra Administrative Units / scoped role management.
- Stripe Connect application fees, direct charges, destination charges.

---

## 42. Final Locked Decisions Register

| ID | Decision | Status |
|---|---|---|
| D-001 | Phase 0 is practically closed. | Locked |
| D-002 | Release 1 is Enterprise Business Foundation. | Locked |
| D-003 | Refactor foundations before business modules. | Locked |
| D-004 | Tenant/SubTenant is not Branch. | Locked |
| D-005 | Branch hierarchy exists inside Organization. | Locked |
| D-006 | Platform itself may have Organization/Branches. | Locked |
| D-007 | Admin = backoffice/operator identity. | Locked |
| D-008 | User = portal/end-user identity. | Locked |
| D-009 | StaffMember links optionally to Admin. | Locked |
| D-010 | Contact links optionally to User. | Locked |
| D-011 | Same email may have different memberships across tenants. | Locked |
| D-012 | PlatformEdition reserved for SCRIPE → Tenant plans. | Locked |
| D-013 | Tenant offerings are not called Editions. | Locked |
| D-014 | Tenant may create CustomerPlans/SubTenantPackages if enabled. | Locked |
| D-015 | Commission supported when platform payment rails used. | Locked |
| D-016 | Architecture supports multiple billing models. | Locked |
| D-017 | Parent child access default is metadata + audited drill-down. | Locked |
| D-018 | Branch quotas allocate from tenant quotas. | Locked |
| D-019 | Staff may be multi-branch. | Locked |
| D-020 | Account may be multi-branch. | Locked |
| D-021 | Role inheritance inside tenant only. | Locked |
| D-022 | Separation of Duties required. | Locked |
| D-023 | Field-level security tenant-configurable within platform limits. | Locked |
| D-024 | Export/download permissions separate from view. | Locked |
| D-025 | Platform support access configurable per tenant. | Locked |
| D-026 | Communication exits Identity. | Locked |
| D-027 | Integrations owns API keys and webhooks. | Locked |
| D-028 | API key foundation in Release 1, public UI may be hidden. | Locked |
| D-029 | OpenWA assessment starts in Release 1. | Locked |
| D-030 | OpenWA likely adapter/service, not Core dependency. | Locked |
| D-031 | WorkManagement is horizontal module for tasks/notes/comments/timeline/tags. | Locked |
| D-032 | CustomFields is global engine for all modules. | Locked |
| D-033 | Analytics is builder-capable from day one. | Locked |
| D-034 | CRM same module with PlatformSales and TenantCRM bounded areas. | Locked |
| D-035 | PlatformLead converts to Tenant. | Locked |
| D-036 | TenantLead converts to Account/Contact/Opportunity. | Locked |
| D-037 | Tenant B2B2B lead may convert to SubTenant. | Locked |
| D-038 | Documents is not raw file upload. | Locked |
| D-039 | Catalog precedes Finance and Inventory. | Locked |
| D-040 | Finance owns CustomerInvoice; Entitlements owns PlatformInvoice. | Locked |
| D-041 | Inventory owns stock/movement, not commercial product definition. | Locked |
| D-042 | Jira hierarchy: Release → Initiative → Epic → Feature → Story → Subtasks. | Locked |
| D-043 | Every story is full-stack with backend/frontend/tests/docs. | Locked |
| D-044 | Sprint 0 required before implementation. | Locked |
| D-045 | Every phase starts with a plan. | Locked |

---

## 43. Immediate Next Step

The next step after this document is **not coding**.

The next step is:

```text
Sprint 0 execution:
1. Deep repository discovery.
2. Current code inventory.
3. Boundary extraction plan.
4. Jira hierarchy creation.
5. ADR creation.
6. Release 1 backlog generation.
7. First refactor phase plan.
```

Only after Sprint 0 and Foundation Refactor planning should code implementation begin.

---

## Appendix A — Quick Glossary

| Term | Meaning |
|---|---|
| PlatformEdition | SCRIPE plan sold to tenant |
| TenantOffering | Generic tenant-created offering |
| CustomerPlan | Tenant plan for end customers/users |
| SubTenantPackage | Tenant plan/package for child tenant/workspace |
| PlatformInvoice | Invoice from SCRIPE to tenant |
| CustomerInvoice | Invoice from tenant to its customer |
| Admin | Backoffice/operator login |
| User | Portal/end-user login |
| StaffMember | Employee profile |
| Contact | CRM person |
| Account | CRM customer/company |
| Branch | Operational unit inside tenant |
| SubTenant | Child workspace/business boundary |
| WorkManagement | Tasks/notes/comments/timeline/tags/assignments |
| CustomFields | Tenant-configurable metadata engine |
| Analytics | Dashboards/reports/metrics/builder |

---

## Appendix B — Mermaid: End-to-End Tenant to Business Flow

```mermaid
flowchart TD
    A[Prospect in PlatformSales CRM]
    B[Convert to Tenant]
    C[PlatformEdition assigned]
    D[Tenant created]
    E[Tenant Admin created]
    F[Organization setup]
    G[Branches allocated]
    H[Staff/HRMS setup]
    I[TenantCRM begins]
    J[Lead captured]
    K[Account/Contact created]
    L[Documents requested]
    M[ServiceRequest opened]
    N[Catalog offering selected]
    O[Finance invoice created]
    P[Payment/commission processed]
    Q[Inventory reserved/moved if relevant]
    R[Analytics dashboard updated]

    A --> B --> C --> D --> E --> F --> G --> H --> I --> J --> K --> L --> M --> N --> O --> P --> Q --> R
```

---

## Appendix C — Mermaid: Permission Decision Flow

```mermaid
flowchart TD
    A[Actor attempts action]
    B[Resolve identity type Admin/User]
    C[Resolve tenant context]
    D[Resolve branch/team context]
    E[Check PlatformEdition feature]
    F[Check quota]
    G[Check permission]
    H[Resolve role inheritance]
    I[Resolve scope]
    J[Evaluate ABAC/PBAC]
    K[Apply field-level security]
    L[Execute or reject]
    M[Audit decision]
    N[Emit analytics event]

    A --> B --> C --> D --> E --> F --> G --> H --> I --> J --> K --> L --> M --> N
```

---

## Appendix D — Mermaid: Release 1 Agile Hierarchy

```mermaid
flowchart TD
    R[Release 1: Enterprise Business Foundation]
    R --> I1[Initiative: Foundation Refactor]
    R --> I2[Initiative: Business Kernel]
    R --> I3[Initiative: CRM]
    R --> I4[Initiative: Documents]
    R --> I5[Initiative: ServiceManagement]
    R --> I6[Initiative: Workflow]
    R --> I7[Initiative: Catalog]
    R --> I8[Initiative: Finance]
    R --> I9[Initiative: Inventory]
    R --> I10[Initiative: Analytics Expansion]

    I1 --> E1[Epic]
    E1 --> F1[Feature]
    F1 --> S1[Story]
    S1 --> ST1[Subtasks: Backend / Frontend / Tests / Docs / QA]
```

---

## Appendix E — Final Non-Negotiables

1. Refactor before business modules.
2. Architecture first, phased function second.
3. No fake module claims.
4. No cross-module data ownership violations.
5. No tenant/branch/subtenant confusion.
6. No platform/tenant billing confusion.
7. No security shortcuts.
8. No frontend-only authorization.
9. No story without full-stack delivery.
10. No release without docs, tests, analytics, audit, and UI/UX.

---

**End of Master Decision Record.**
