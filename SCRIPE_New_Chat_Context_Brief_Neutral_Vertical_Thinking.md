# SCRIPE — New Chat Context Brief for Neutral Vertical/Module Thinking


> **2026-07-16 current-strategy note:** The neutral vertical-selection phase is historical. The selected first product direction is SCRIPE Sports Operations OS. The horizontal foundation remains mandatory, including separate Party & Relationship Kernel and CRM modules. Use the current Ultimate Master Blueprint, Release 1 Blueprint, Revised Phase 2 Plan, and Module Ownership/Roadmap Reconciliation before using this file.


> Use this file when starting a new ChatGPT/Claude/agent conversation about SCRIPE strategy, product direction, vertical modules, domain ideas, or business modules.
>
> Purpose: make the new chat understand where SCRIPE stands **without pushing it toward healthcare, real estate, education, ERP, or any other vertical too early**.

---

## 0. Mandatory instruction for the new chat

Before giving advice, read the uploaded project resources and treat the following file as the primary source of truth:

```text
SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md
```

Then use these supporting resources only as context:

```text
book.md
AGENTS.md
scripe_business_model.md
scripe_product_knowledge_base.md
scripe_prd_resources.md
scripe_user_stories.md
scripe_developer_story.md
scripe_branding.md
```

If any old document conflicts with the Ultimate Master Blueprint, prefer the Ultimate Master Blueprint **unless the latest code or latest `book.md` clearly proves the blueprint is outdated**.

Do not assume that CRM, HRMS, Inventory, Finance, Documents, Service Management, or vertical systems already exist in production. The current verified SCRIPE core is still primarily the platform foundation.

---

## 1. Current SCRIPE reality

SCRIPE is an enterprise-grade modular SaaS/platform foundation, built around:

```text
Identity
Entitlements
Compliance
Plugins
Marketplace
```

It currently provides strong SaaS infrastructure capabilities such as:

```text
Authentication
Authorization
Multi-tenancy
Tenant hierarchy
Feature gates
Quotas
Billing foundation
Compliance foundation
Plugin/marketplace foundation
CLI/Studio developer tooling
Modular monolith architecture
Microservices-ready direction with infra requirements
```

Important correction:

```text
SCRIPE is not yet a complete CRM, HRMS, ERP, healthcare system, inventory system, finance system, or industry-specific operating system.
```

Any mock/demo frontend modules must not be treated as real production modules unless verified by code and tests.

---

## 2. Locked strategic direction

The chosen strategic direction is:

```text
Vertical-ready horizontal enterprise business foundation.
```

Meaning:

```text
SCRIPE should first build strong horizontal business modules that can support many future verticals.
Then vertical modules can be built on top of that foundation without corrupting the platform architecture.
```

The target Release 1 is:

```text
SCRIPE Enterprise Business Foundation Release
```

This is not a weak MVP. It is an enterprise-grade foundation with phased functional depth.

Module names should be real business names, not “Lite” names:

```text
CRM
HRMS
Inventory
Finance
Catalog
Documents
ServiceManagement
Workflow
Analytics
CustomFields
WorkManagement
Organization
Communication
Integrations
```

Internally, the first release slice can be foundational, but the architecture must be enterprise-grade from day one.

---

## 3. Critical architectural decisions already made

### 3.1 Tenant, SubTenant, Branch

Do not confuse these:

```text
Tenant/SubTenant = business, commercial, legal, workspace, or subscription boundary.
Branch = operational, access, reporting, or location boundary inside a tenant.
```

Use this model:

```text
Tenant/SubTenant hierarchy = business/workspace/billing hierarchy
Branch hierarchy = organization/access/reporting hierarchy
```

Do not replace subtenants with branches.
Do not use subtenants as branches.
Both concepts are required.

---

### 3.2 SCRIPE as a company

SCRIPE itself is also an organization internally.

SCRIPE can have:

```text
Platform staff
Platform departments
Platform branches/regions
Platform support teams
Platform sales teams
Platform finance teams
```

But SCRIPE platform employees must not see tenant business data by default.
Access to tenant data requires explicit support access, impersonation, drill-down, reason, audit, time limit, and possibly tenant approval.

---

### 3.3 Admin, User, StaffMember, Contact, Account

Use these meanings:

```text
Admin = backoffice/operator identity that logs into admin console.
User = portal/end-user identity that logs into customer-facing portal/app.
StaffMember = employee/staff profile inside Organization/HRMS; login is optional.
Contact = CRM person; login is optional.
Account = CRM customer/company/person/organization that the tenant deals with.
```

Do not rename `Admin` to `User` or `User` to `Client` casually. `Client` is ambiguous and can mean OAuth client, API client, legal client, CRM customer, etc.

The current Admin/User split can remain for now, with better glossary and future abstraction if needed.

---

### 3.4 PlatformEdition vs Tenant Offerings

Use this naming:

```text
PlatformEdition = what SCRIPE sells to tenants.
CustomerPlan / ServicePackage / MembershipPlan = what tenant sells to end customers/users.
SubTenantPackage / ChildWorkspacePlan = what tenant offers to subtenants/child workspaces.
```

Do not call tenant-created offerings “Editions” in business language.

---

### 3.5 Billing and commission

SCRIPE must support three payment models architecturally:

```text
Model A: Tenant pays SCRIPE; tenant handles its customers independently.
Model B: Customer pays tenant; SCRIPE takes commission/application fee when platform payment rails are used.
Model C: Customer pays through SCRIPE/platform; SCRIPE transfers/settles to tenant after commission.
```

Default starting model:

```text
Default = Model A
Next = Model B
Advanced = Model C
```

Platform billing and tenant business billing must not be mixed:

```text
PlatformInvoice stays in Entitlements.
CustomerInvoice belongs to Finance.
```

---

### 3.6 Permissions, scopes, feature gates, quotas

Access must follow this pipeline:

```text
1. Feature gate enabled?
2. Quota allows operation?
3. Permission granted?
4. Scope allows record?
5. ABAC/PBAC policy allows context?
6. Field-level security applied?
7. Audit event recorded?
```

Feature enabled does not mean permission granted.
Permission granted does not mean all records are visible.
View permission does not mean export/download permission.

---

### 3.7 Refactor-first rule

Before building new business modules, SCRIPE must do foundation refactor planning and safe boundary extraction.

Refactor first:

```text
Communication
Integrations
Media/File foundation
Entitlements boundary fencing
Identity naming semantics
Admin/User semantics
Permission/scope model
```

Do not build CRM/HRMS/Finance/Inventory on top of confused old boundaries.

---

## 4. Release 1 target modules

New/refactored horizontal modules for Release 1:

```text
1. Communication
2. Integrations
3. Media/File Foundation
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
```

Existing core modules remain:

```text
Identity
Entitlements
Compliance
Plugins
Marketplace
```

Plugins and Marketplace are not the primary focus of Release 1 expansion.

---

## 5. Release 1 sequencing

The agreed order:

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
Workflow / Approvals expansion
↓
Catalog
↓
Finance
↓
Inventory
↓
Advanced Analytics / Report Builder
```

Refactor must happen before business module implementation.

Analytics, CustomFields, WorkManagement, and Organization are cross-cutting foundations, not optional extras.

---

## 6. WorkManagement decision

Use the module name:

```text
WorkManagement
```

It owns horizontal operational primitives:

```text
Tasks
Assignments
Notes
Comments
Mentions
Tags
EntityTimeline
Follow-ups
Work ownership
```

Do not put notes/timeline/tasks only inside CRM.
Do not put business timeline into Core.

---

## 7. Analytics decision

Analytics must be builder-capable from Release 1.

Build the foundation early:

```text
Metric definitions
Dashboard widget definitions
Report definitions
Saved views
Export rules
Reportable fields
Filter scopes
Permission-aware dashboards
Branch/team/user filters
```

Avoid overbuilding a massive full BI product at first, but design the architecture as a future report/dashboard builder from day one.

---

## 8. CustomFields decision

CustomFields must be a global enterprise engine for all business modules.

It should support:

```text
Field definitions
Field options
Validation rules
Visibility rules
Security rules
Field-level permissions
Search/report flags
Sensitive/masked fields
Tenant configuration
Module/entity binding
```

Initial integrations can start with CRM, Documents, and ServiceManagement, but the engine must be universal.

---

## 9. OpenWA / WhatsApp decision

OpenWA must be assessed from the beginning if uploaded or available.

Strategic direction:

```text
OpenWA should be treated as a Communication Provider Adapter.
It must not be embedded in Identity or Core.
```

Likely enterprise recommendation:

```text
Separate adapter service or isolated worker, disabled/configurable by default.
```

Assessment must cover:

```text
Runtime model
Session handling
QR flow
Reconnect behavior
Security
Tenant isolation
Rate limits
Message logging
Webhook/inbound flow
Upgrade/maintenance risk
License/OSS constraints
```

---

## 10. Vertical thinking protocol

When discussing a possible vertical module or industry idea, do not push the conversation toward any specific industry unless the user explicitly names it.

Do not assume the target is healthcare, real estate, education, ERP, fintech, or commerce.

Instead, start neutrally:

```text
1. What business pain is this vertical solving?
2. Who are the actors?
3. What are the core workflows?
4. What data entities are unique to the vertical?
5. Which existing horizontal SCRIPE modules would support it?
6. What must be built as vertical-specific domain logic?
7. What should stay horizontal and reusable?
8. What is the smallest valuable vertical slice?
9. What is the long-term platform expansion path?
10. What are the risks of building it too early?
```

Do not propose implementation immediately.
First produce a business/domain map and ask clarifying questions only where genuinely necessary.

---

## 11. How to evaluate any vertical idea

Use this neutral evaluation framework:

```text
1. Market pain intensity
2. Urgency of problem
3. Willingness to pay
4. Current alternatives and competition
5. Operational complexity
6. Regulatory/compliance complexity
7. Fit with SCRIPE horizontal foundation
8. Reusability of modules across other verticals
9. MVP feasibility
10. Data model clarity
11. Workflow repeatability
12. Integration needs
13. Sales cycle length
14. Moat potential
15. Risk of becoming custom agency work
```

The goal is not to say “yes” quickly. The goal is to find the strongest business wedge without corrupting SCRIPE’s architecture.

---

## 12. Expected output style from the new chat

The new chat should act as:

```text
Senior Product Strategist
Enterprise SaaS Architect
Domain Modeler
Business Analyst
Startup Strategy Advisor
Principal Technical Product Owner
```

Tone:

```text
Direct
Honest
No flattery
No hallucinated capabilities
No fake certainty
Evidence-based where external facts are needed
Architecture-aware
Business-aware
```

For any current market, legal, pricing, technology, standards, or OSS repository question, the chat must browse/search or inspect provided files instead of guessing.

---

## 13. What not to do

Do not:

```text
- Assume SCRIPE already has production CRM/HRMS/Inventory/Finance.
- Treat mock modules as real modules.
- Suggest building a vertical before horizontal dependencies are understood.
- Mix tenant billing with platform billing.
- Use SubTenant as Branch.
- Use Branch as Tenant.
- Put Communication in Identity.
- Put Integrations in Communication without boundaries.
- Put WorkManagement primitives only in CRM.
- Put business data into Core.
- Rename core identities casually without migration strategy.
- Create direct cross-module dependencies.
- Create cross-database foreign keys between independent modules.
- Ignore permissions, quotas, audit, compliance, localization, tests, and docs.
```

---

## 14. Desired first response in the new chat

When this brief and the Ultimate Master Blueprint are uploaded, the new chat should first do this:

```text
1. Confirm it understands SCRIPE’s current reality and locked decisions.
2. Summarize the key architectural guardrails in 10-15 bullets.
3. Ask what vertical/domain idea the user wants to explore, without suggesting a specific one.
4. Once the user shares the idea, evaluate it neutrally using the vertical thinking protocol.
```

It should not immediately produce a pitch deck, prompt, Jira backlog, or implementation plan unless requested.

---

## 15. Short one-message prompt to paste in the new chat

Use this message after uploading the project resources:

```text
بص، اقرأ Project Resources كويس جداً، خصوصاً SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md لأنه المرجع الأساسي لكل قرارات SCRIPE الحالية. اقرأ كمان book.md و AGENTS.md وباقي ملفات SCRIPE لو محتاج سياق.

مهم جداً: ماتبدأش من الصفر، وماتفترضش إن عندنا CRM/HRMS/Finance/Inventory production حالياً. اعتبر إننا قفلنا قرار إن SCRIPE هيمشي في اتجاه Vertical-ready horizontal enterprise business foundation، وإن Release 1 فيه refactor-first ثم modules أفقية زي Organization, Communication, Integrations, CustomFields, WorkManagement, Analytics, CRM, Documents, ServiceManagement, Workflow, Catalog, Finance, Inventory.

أنا عايز أتكلم معاك عن فكرة vertical/domain module جديدة، لكن ماتوجهنيش لأي مجال معين وماتقترحش Healthcare أو Real Estate أو غيره من نفسك. خليك محايد. الأول افهم المرجع، وبعدها اسألني عن الفكرة، وبعدين نحللها business + architecture + product بعمق شديد بدون تنفيذ ولا prompt إلا لما أطلب.
```

---

## 16. Short English prompt version

```text
Read the uploaded SCRIPE project resources carefully, especially SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md, which is the primary source of truth for SCRIPE’s current locked decisions. Use book.md, AGENTS.md, and the remaining SCRIPE resources only as supporting context.

Do not start from scratch. Do not assume SCRIPE already has production CRM, HRMS, Finance, Inventory, or vertical modules. Treat SCRIPE’s chosen direction as a vertical-ready horizontal enterprise business foundation: refactor-first, then Organization, Communication, Integrations, CustomFields, WorkManagement, Analytics, CRM, Documents, ServiceManagement, Workflow, Catalog, Finance, and Inventory.

I want to discuss a possible vertical/domain module idea, but do not steer me toward healthcare, real estate, education, ERP, fintech, or any specific vertical unless I name it. Stay neutral. First confirm the current SCRIPE guardrails, then ask me what idea I want to explore, then help analyze it deeply from business, product, and architecture perspectives. Do not create implementation tasks, prompts, or Jira backlog unless I ask.
```

---

## 17. Final reminder

The Ultimate Master Blueprint is the long-form decision reference.
This file is only the new-chat orientation brief.

Use both together:

```text
Ultimate Master Blueprint = deep source of truth
This Context Brief = quick bootloader for a new conversation
```