# ADR-2026-10-08-001 — SCRIPE HQ Internal Tenant, Shared Business Modules, Separate Platform Control Plane

**Truth type:** GOVERNING  
**Lifecycle:** APPROVED (architecture direction; implementation details remain open)  
**Decision date:** 2026-10-08  
**Decision authority:** Founder explicitly approved the proposed model in conversation on 2026-10-08  
**Status of code:** TARGET ONLY — no implementation or tests carried out by this decision  
**Related register:** `PARTY_CRM_DECISION_REGISTER_DRAFT_2026-10-08.md`, Group A; CRM Group E; security Group F

## Decision

1. **There is one reusable CRM module/engine**, not separate CRM implementations for provider versus customers. The same principle applies to suitable reusable Party, HRMS, Finance, and other horizontal business modules. Feature composition and configuration may differ, but canonical business logic must not be needlessly duplicated.
2. **SCRIPE HQ has its own first-class internal business tenant/workspace** for ordinary company operations: sales, leads, opportunities, contacts/parties, staff, and business workflows. Its business data is isolated from customer tenants, following the same tenant-ownership guarantees.
3. **SCRIPE Platform Control Plane is separate** from this internal tenant. It owns the management of platform tenants, provisioning, platform plans, subscriptions, entitlements, security and administrative operations. The internal tenant does not represent or replace the platform itself.
4. **Public `Enterprise / Contact Sales` and other SCRIPE commercial inquiries** enter SCRIPE HQ's CRM through a dedicated, secured and auditable intake/routing flow. They are not records in customer tenants.
5. **Tenant provisioning is an explicit SaaS-specific workflow, not the normal meaning of CRM `Won`**. An authorized SCRIPE HQ sales workflow may request provisioning in the control plane via a privileged server-side integration. The control plane owns the actual tenant creation, subscription/entitlement transaction and authoritative result. Other outcomes (custom software project, implementation service, integration, consulting, partner contract, upsell to existing tenant) do not create a tenant by default.
6. **A normal tenant cannot see or invoke SCRIPE-only provisioning actions**, irrespective of manipulated UI or direct API requests. Permission grants, business/workspace identity, exact resource scopes, entitlement policy, approvals where needed, idempotency and audit must be server-side. Having an internal tenant is not equivalent to automatically granting all its users global administration privileges.
7. The existing **Platform Context / Tenant Context** product model remains; UI visibility and the ability to execute a privileged platform operation are two different controls. Internal business staff may hold only narrowly granted control-plane permissions or use an authorized workflow, not unrestricted tenant impersonation.

## Explicitly rejected design interpretations

- Three independently implemented CRM systems (Control Plane CRM, Provider CRM, Tenant CRM).
- Replacing the SCRIPE Control Plane with a normal tenant named SCRIPE.
- Making `TenantId = null` the default owner of SCRIPE HQ's ordinary business records.
- Provisioning a tenant automatically for every closed/won sale.
- Hiding a button in the frontend as the sole security guarantee.
- Assuming all CRM product users receive control-plane rights merely because they use the same CRM engine.

## Why this direction

Preserves correct single-source ownership, reuses SCRIPE's horizontal products for its own operations, respects tenant isolation, supports SaaS and non-SaaS sales motions, and retains an independent privileged control plane. This is an approved SCRIPE architecture choice, **not a claim that all enterprise vendors use identical topology**.

## Remaining open questions (not approved by this ADR)

- Hosting/physical isolation for SCRIPE HQ: shared tenancy data plane or separate database/deployment.
- How to identify and protect the internal workspace, lifecycle, billing/entitlement exemption and recovery; never rely on tenant display name.
- Exact public lead intake, anti-abuse, privacy/consent, durability and provenance.
- Platform provisioning API, privileged machine/service identity, approvals, saga/outbox and retries, failure/compensation, correlation and duplicate prevention.
- Whether the full CRM platform-sales workflow should be configurable or requires a separately packaged provider-only extension on top of one CRM core.
- Existing `Entitlements.PlatformLead`, activity, communication and conversion data migration, API compatibility and cutover.
- Party aggregate invariants, contact identity resolution, search, uniqueness, merge and HRMS linking.
- Security verification of current `Platform Context`/`Tenant Context`, especially no cross-tenant exposure or implicit Super Admin access.

## Next discussion

**Group B — Party aggregate and canonical identity:** Person/Organization creation, immutable type vs controlled conversion, Party/profile completeness, Party vs Identity vs HRMS. Then Group C contact and multilingual identity resolution.

## Acceptance evidence needed later

Server-side tests for ordinary tenant denial, SCRIPE HQ authorized request, platform-service authorization, target tenant isolation, idempotent provisioning, safe failed/retried provisioning, non-SaaS closed-won behavior and existing-tenant upsell, plus migrations/rollback and cross-module contract tests. Approval of direction does **not** certify current system implementation.
