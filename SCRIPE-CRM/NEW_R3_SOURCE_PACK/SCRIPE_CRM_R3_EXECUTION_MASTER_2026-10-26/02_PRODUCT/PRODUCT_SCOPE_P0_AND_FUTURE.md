# P0 Functional Product Scope and Journey Map

**Source-derived:** Oct-8 RC2 section B; all details contingent on six choices. Avoid interpreting visual concept screens as user-approved P0 scope.

**Tenant CRM user journey**
1. Authorized Sales rep receives website/referral/phone/manual inquiry → new Lead with source+provenance+raw contact snapshot and scoped owner. Do not auto-create Party on spam, company-name collision or repeated interest.
2. Show authorized Party candidate suggestions, explicit confirm existing Person/Organization or leave unresolved; optional atomic Party create **only** via Party contract when ready; respect privacy and roles.
3. Qualify/disqualify with reason and version, audit. Lead Qualified is NOT Opportunity 'Qualified' stage.
4. Create commercial Opportunity from qualified Lead and/or directly only per signed decision #2. Multiple distinct buying intents may relate to same Party or same Lead as permitted.
5. Assign owner/team, move through server-allowed pipeline, version-checked, logged; separate Won/Lost typed closure, reason/outcome/history. Won != invoice, cash, active subscription, provisioned SaaS tenant, or completed custom implementation.
6. Sales activities immutable CRM timeline; WorkManagement owns follow-up tasks, Communication owns send and delivery; CRM keeps durable ID/correlation references.
7. Manager/ops view allowed scoped pipeline, actions, aging, basic counts/values, filters, drilldown; do not aggregate invisible records or claim Finance revenue.

**SCRIPE HQ paths** (HQ is real tenant; not all tenant features exposed):
- Public Contact Sales intake → HQ Lead (server-derived HQ TenantId) → qualification/Party → offer → Opportunity → independent approval → typed Control Plane SaaS fulfillment request → Control Plane decides tenant lifecycle.
- Existing SaaS customer expansion/renewal → **same linked tenant**, never create a new tenant fallback.
- Bespoke web/mobile/system/consulting → won → typed delivery engagement request, possibly manually queued pending approved delivery owner; no forced SaaS tenant.
- Partnerships → partner review/agreement; not automatically Tenant provisioning.

**P0 candidate screens:** Sales Command Center, Lead Inbox/Create/Detail/Qualification, Accounts/Account360, Contacts, Opportunities Board/Deal Workspace, Stage Admin, Activities, Basic Reporting, Settings/Permissions + action dialogs, permission/empty/error/loading.

**Future/needs independent signoff:** multiple pipelines, forecasting automation/AI, full CRM custom field runtime, campaign sequences, automated mass outreach, heavy automation builder, global Party merge, complete delivery/project execution and financial revenue management.

**Failure/business detail examples:** 403/404 not-enumerating, concurrent 409, invalid state 422, network retriable without double-write, edit blocked due permissions, ambiguous Party suggestions, record/tenant owner reassignment, parallel stage move version, bulk actions and export privilege gates, native RTL touch/keyboard workflow.
