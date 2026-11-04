# Product/Domain Context — CRM, Party, Platform, Revenue, Workflows

## 1. Stable intent vs proposed P0 details

**Founder-approved overall direction (as stated in RC2):** one reusable CRM engine for eligible customer tenants and SCRIPE HQ business (HQ as first-class internal tenant), separate Platform Control Plane for SaaS provider operations. Party kernel remains separate. CRM `Won` cannot provision tenants or claim payment automatically. Do not implement three duplicate CRMs.

**P0 RC2 `CRM_P0_DECISION_PACKAGE_RC2.md`:** Explicit `PROPOSED FOR OWNER SIGNOFF`. Some concrete scope/product recommendations below are **unapproved**. Reference original file verbatim for exact wording, API field skeleton and Jira PR slices.

## 2. Proposed six signoff gates from RC2 (not finalized)

1. Individual buyers: B2B-first with Person and Organization support. Don't require company for all deals.
2. Direct Opportunity: permitted without preceding Lead, but requires provenance/qualification rationale and correct permissions.
3. Pipeline scope: P0 one configurable default pipeline, stage keys immutable, win/loss terminal outcomes; multi-pipeline P1.
4. ACL: owner + assigned team, explicit manager grants; default-deny outside. Server-side query/report/export scope.
5. Followups: WorkManagement owns tasks; Communication owns outbound delivery; CRM owns timeline references and linkage, not duplicate task/email engine.
6. Custom system/services handoff: approval/fulfillment typed branching; not every CRM won creates a SaaS tenant or subscription.

Be mindful document field policies/rollout contract are just proposals; user can choose differently after weighing tradeoffs.

## 3. Domain responsibilities / truth ownership

| Domain | Owns | Does NOT automatically own |
|---|---|---|
| Identity | credentials, authentication, roles/platform and tenant access, memberships | Sales leads, employee/person master as a whole |
| PartyKernel | canonical Person/Organization identity, contacts, identification, relationships, typed details | CRM pipeline, Venue booking, HR payroll, provider provisioning |
| CRM | Lead buying intent, Qualification, commercial Account overlay, Opportunity, sales stages, activity references, follow-up coordination, handoff intent | Canonical Party contact truth, subscription entitlement, money received, email delivery truth, user credentials |
| Entitlements / Platform Control Plane | provider plans, subscriptions, SaaS tenant lifecycle, entitlement enforcement, provider billing under its bounded context | Tenant sales pipeline or general tenant operational Finance |
| CatalogPricing | commercial catalog/pricing semantics for tenant's offerings | All provider Entitlements logic by default |
| Finance | tenant invoices/cash/receivables and operational financial authority | Forecast sales opportunity estimates / provider commission billing assumption |
| Venue | facility schedule, booking, customer service contracts, operational checkin | canonical Party master and platform sales |
| HRMS | employee/workforce employment semantics | every human/Party identity and Venue customer account |
| WorkManagement | task/work item fulfillment | Opportunity stage policy / canonical CRM activity record |
| Communication | actual message send/delivery | CRM ownership or lead outcome |
| Academy / Sports Core | operations, activities/resources/schedules | CRM global reusable semantics |

Contract boundaries: stable IDs across modules, no cross-module EF Navigation, no direct foreign DbContext writes, permissioned read contracts, outbox/idempotency with explicit transaction scope, no hidden cross-tenant leaking.

## 4. Lead identity lifecycle

```text
Website / direct / reseller / inbound / custom request
    ↓
Raw CRM Lead with captured name, email, phone, company, source, business interest
    ↓  (normalization, safe candidate search, consent/permission, qualification)
Optional Link Existing Party or Atomic Create Party Person/Organization
    ↓
Qualified Lead (may create one or more Opportunities)
    ↓
Opportunity / owner / stage / commercial value / roles / next steps
    ↓
Won or Lost (sales fact only)
    ↓
Typed, approved fulfillment request IF and ONLY IF applicable
    ├── SaaS onboarding / existing tenant expansion: separate Entitlements/Platform authority
    ├── Custom standalone development / consulting: delivery handoff; no required tenant
    ├── Product implementation / integration / migration: appropriate service process
    └── Partnership: partner review; not forced SaaS subscription
```

Crucial: website spam raw lead should not automatically create Party. Duplicate detection should suggest candidates and ask for confirmation; not merge based solely on name. Contact phones should be normalized E.164 when possible and country handled, but phone ≠ guaranteed unique person globally. National IDs sensitive/controlled and jurisdictionally dependent. Security and privacy matter.

## 5. Party As-built evidence

Audit 2026-10-07 source-only reported: PartyKernel tenant-scoped Parties, Person/Organization details, ContactPoints/roles/relationships, IPartyReader cross module, basic CRUDs and current consumer references. Gaps: atomic typed create, unnormalized contact values, purpose-based masking, verified/primary contact, fuzzy candidate lookup, type consistency after edits, status-only merge. Separate source's claims about nullable TenantId and platform visibility should be verified on current BaseDbContext/provider; no runtime test ran in static audit.

User wants Party done in Backend first then Frontend with correct modern UX, particularly Venue Quick Create Customer phone requirement. Do not broadly rewrite Party or merge with CRM. Fix necessary CRM launch blockers and record future improvements.

## 6. Search & records

Wanted: Arabic+English normalization, typos/fuzzy ranking, phone/email search, exact national ID only with specific permissions, ranking and field precedence, dedupe candidate/tenant boundary, audit. Search might be a shared capability but do not overbuild a global search engine when Party resolver plus domain indexes cover P0. Stemming must not damage canonical names. Primary contact, verification and uniqueness policies need grounded jurisdiction/business rules.

## 7. P0 proposed data and API contracts

The RC2 file contains illustrative APIs such as `POST /api/v1/crm/leads`, `.../leads/{id}/qualify`, `.../opportunities`, `.../opportunities/{id}/stage`, `.../fulfillment-requests`, plus tenant row scope/permissions, legacy migration mapping, idempotency, rollback and staged feature waves. Routes are **illustrative**, not implemented. Read original for full schema and security matrix. HQ salesperson cannot directly obtain control plane superadmin privileges by working with lead.

## 8. Implementation status, do not falsely claim

- According to static audits, legacy leads were trapped in Entitlements, Party separately implemented; extraction underway/planned. Whether a CRM module physically exists **today** must be checked on current GitHub/repo. Some older docs claim it does not exist; they are old snapshots, not current truth.
- Separate Party Codex work and Venue R1 refactor may have progressed. Do not assume success, deployed migrations, or tested behavior unless actual repo/test/log confirms.
- A previous architecture audit encouraged CRM extraction and CatalogPricing boundary purification; do not change unrelated modules based on outdated blanket assertions.
- Figma is UX/prototype only; UI labels are not evidence about production readiness.
