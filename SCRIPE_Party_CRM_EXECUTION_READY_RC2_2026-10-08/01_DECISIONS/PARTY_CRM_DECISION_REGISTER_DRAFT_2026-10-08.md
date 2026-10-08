# SCRIPE Party + CRM Enterprise Design Decision Register

**Truth type:** DELIVERY / DECISION WORKBENCH  
**Lifecycle:** DRAFT register — ADR-2026-10-08-001 and ADR-2026-10-08-002 approved in their narrow stated scopes; all remaining questions stay open  
**Date:** 2026-10-08  
**Evidence baseline:** Codex static Party audit dated 2026-10-07 + inspected GitHub main files. Runtime, migration execution, provider parity and security testing not established.  
**Purpose:** Preserve every unresolved question from the founder's request and group connected questions so none is silently skipped.

## Evidence protocol
- `AS_BUILT`: direct inspected implementation / Codex code-path finding.
- `EXTERNAL_REFERENCE`: public vendor architecture/behavior or open standard; never proof of SCRIPE behavior.
- `PROPOSED`: design recommendation; requires founder approval before canonical PRD/ARD/ERD.
- `OPEN`: unresolved.
- `RESOLVED`: explicit owner approval recorded with date and rationale.

## Decision groups (discuss sequentially, close with an ADR per group)

| Group | IDs | Questions that must be explicitly addressed | Owner / affected modules | Current state |
|---|---|---|---|---|
| A — Execution/ownership boundaries | PC-001 through PC-008 | Provider company vs control plane vs tenant business; platform data owner; whether SCRIPE dogfooding tenant is valid; platform-only, tenant-only and both-context UX; host/runtime authorization and tenant isolation; account/prospect vs tenant lifecycle; platform-business CRM and Party usage; B2B custom solution clients | Platform, Identity, Party, CRM, Entitlements, Compliance, OrganizationCore | PARTIALLY RESOLVED — architecture approved in ADR-2026-10-08-001; implementation details OPEN |
| B — Party aggregate & domain invariants | PK-001 through PK-010 | Person/organization as atomic creation; Party.Type immutability; profile completeness/status; multi-party org contacts; legal entity identity; Party vs OrganizationCore; entity IDs and aliases; identity actor linkage/cardinality; HRMS and Athlete profile linkage; lifecycle/delete/tombstone | Party, Identity, HRMS, OrganizationCore, Academy, Finance | PARTIALLY RESOLVED — PK-001/PK-002 and creation/progressive-enrichment principle APPROVED in ADR-2026-10-08-002; detailed model/lifecycle still OPEN |
| C — Contact, identity evidence, and resolution | CP-001 through CP-015 | name forms Arabic/English, preferred name, transliteration, multilingual matching; exact/partial/fuzzy/stemmed search; normalized phone including country, multiple contacts, shared/recycled numbers, uniqueness and verification; email verification and aliases; national ID high-sensitivity/optional/appropriate uniqueness; business registration/tax IDs; addresses; preferred/consented delivery channels; provenance and trust levels; multi-source ingest; duplicate scoring and false positives; database indexes, search engine choice and provider parity; field-level access; tenant scope of matches | Party, CRM, Venue, Communication, Compliance, CustomFields, Integrations | OPEN |
| D — Party relationships, roles, MDM, merge | MDM-001 through MDM-012 | descriptive vs enforced role; temporal effective dating; guardianship/emergency vs authorized pickup; representative and account-contact relationship; role tenant scope; candidate detection; match evidence/thresholds; survivorship; manual review; redirect aliases; distributed cross-module references and historical transaction snapshots; delete/retention/reconciliation; reversible merge policy | Party, Academy, Venue, Finance, CRM, CatalogPricing, Compliance, Analytics | OPEN |
| E — CRM functional model and workflows | CRM-001 through CRM-018 | shared domain engine with provider-business and tenant-business scope; lead inquiry vs party; account/contact semantics; qualification; multiple opportunities; flexible pipeline/stages; activity/timeline; source/campaign; sales assignment/territory; lead-to-Party matching; sales product/interest including SaaS, custom ERP, module, standalone system, services; quote/proposal/contract; won/lost; fulfillment variants tenant provisioning/custom project/delivery; legacy Entitlements migration; communication and consent; configurable UI/forms/policies; workflow/analytics | CRM, Party, Entitlements, CatalogPricing, Finance, WorkManagement, Communication, CustomFields | OPEN |
| F — Authorization, compliance, extension | SEC-001 through SEC-012 | server-side provider/tenant scope, permission policy, never superadmin implicit tenant access, delegated support access, encryption and sensitive data, country/jurisdiction templates, retention/DSR, audit/outbox/event contracts, tenant portability, custom fields validation and unique policies, versioned configs, performance, multi-DB constraints | Platform, Identity, Compliance, Party, CRM, CustomFields, Integrations | OPEN |
| G — Operator UX, Venue, Academy integration | UX-001 through UX-010 | Venue Quick Create Customer redesign; duplicate suggestions before creation; search by name/phone/email/authorized ID; person/company profile; booking customer/booker/payer resolution; CRM lead convert; staff onboarding; academy minor/guardian; Arabic/English/RTL; role-aware UI; bulk import/migration | Party, Venue, CRM, HRMS, Academy, UX | OPEN |
| H — Release, documentation, tests and rollout | DEL-001 through DEL-012 | block vs defer criteria; capability slices; provider tests; migration and rollback; index/search backfill; load/security/performance; API and events; PRD/ARD/ERD authoring; Jira tracing; feature flags; pilot gates; no destructive changes before evidence | Platform, Party, CRM, QA, DevOps | OPEN |

## Findings requiring corrective action even before broad feature completeness

- **PK-01:** Parent `Party.Type` can be edited independently of existing subtype; correct consistency before CRM-created Parties.
- **PK-02:** `Party` and `PartyPerson/PartyOrganization` are created in separate commits; cannot guarantee complete profile atomically.
- **PK-03:** `MergeCandidate.Status = Merged` may be written without executing any merge; the UI can misrepresent canonical state.
- **CP-01:** No Party-level name/phone/email/identifier resolution contract. Existing ContactPoint stores raw `Value` and weak substring search.
- **SEC-01:** `BaseDbContext` platform scope selects `TenantId = NULL`; Party CRUD create rejects platform scope; not yet a coherent provider-business Party lifecycle.
- **SEC-02:** Sensitive person/contact values appear through broad read DTOs; explicit disclosure policies need audit.
- **PK-04:** HRMS StaffMember currently has no Party ID and duplicates some name/contact fields.
- **DEL-01:** Audit is static/read-only, not tested across databases or real runtime.

## Previously proposed decision approach (approval state is per ADR)

1. Treat provider control plane, provider company's business operations, and customer-tenant operations as three distinct logical scopes.
2. Reuse Party and CRM domain contracts in both provider-business and tenant-business contexts only where semantics genuinely align; do not use nullable TenantId as the sole business-ownership model.
3. **APPROVED DIRECTION (2026-10-08, ADR-2026-10-08-001):** Model SCRIPE's ordinary internal business operations (CRM, Party, HRMS, Finance, etc.) using a **dedicated first-class internal tenant/workspace** running the same reusable domain modules as customer tenants. The provider **control plane** remains a separate security/ownership boundary and is never represented by this internal tenant. No third CRM implementation or universal `PlatformBusiness` scope is needed merely to run SCRIPE's own sales team. Internal workspace classification/commercial rules remain design details to confirm.
4. Identity's platform/tenant UI context is not itself a durable business-data ownership identifier; always enforce resource-owner and permission context server-side.
5. Avoid universal phone/email uniqueness and aggressive auto-merge; multiple people can share phones, numbers get recycled, emails shared, and minors may not have IDs. Require configurable, legally appropriate, scoped identifier policies and reviewable matches.
6. Prefer deterministic exact lookups on normalized identifiers plus fuzzy candidate ranking for names, with Arabic/English testing; do not treat linguistic stemming as the correctness engine for identity matching.
7. Keep historical invoices and reservations immutable and linked to historical party snapshots; handle merge with aliases and context-aware reconciliation rather than cascading updates to immutable facts.

## ADR closure template

```text
Decision ID:
Status: PROPOSED | APPROVED | DEFERRED | SUPERSEDED
Problem & scenarios:
Current code evidence:
External precedent (not proof of SCRIPE):
Options:
Pros / cons / failure modes:
Decision:
What we intentionally will NOT do:
Compatibility / migration:
Security / privacy / tenancy:
Acceptance tests:
Affected PRDs / ARDs / ERDs / APIs:
Owner approval + date:
```

## Discussion order

A (provider vs tenant business contexts) -> B (Party entity / identity / org) -> C (contact/normalization/uniqueness/search) -> D (merge & relationships) -> E (CRM commercial workflows) -> F (security/extension) -> G (UX) -> H (rollout/Jira).

**No group is approved merely because a recommendation is recorded.**

## 2026-10-08 — Group A clarification: provider as user of its own business modules

**Status:** APPROVED at architectural-direction level by founder on 2026-10-08; ADR-2026-10-08-001. Specific deployment, authorization, data migration and integration details still OPEN.

**Important wording:** Distinguish `SCRIPE platform/operator` from `SCRIPE HQ business workspace`. The company can use its own CRM, Party, HRMS and Finance under an internal tenant without becoming *only* a tenant or sacrificing a privileged control plane. This corrects the earlier too-complex three-business-scope proposal.

**Preferred logical topology:**

```
Platform Control Plane (management/provisioning/subscriptions/security)
    ├── internal tenant: SCRIPE HQ -> the SAME CRM, Party, HRMS, Finance code
    ├── customer tenant A -> available modules/packs, tenant A data
    └── customer tenant B -> available modules/packs, tenant B data
```

**Special SaaS sales path:** A lead from SCRIPE's public `Contact Sales` channel is ingested via a controlled public intake and routed into the SCRIPE HQ tenant's CRM (not a public tenant-chosen destination). Sales processes lead/opportunity normally; a successful SaaS opportunity may request **tenant provisioning** through a narrowly scoped, platform-controlled command/workflow with an explicit authorization/approval policy, idempotency, audit, and correlation back to the CRM opportunity. Ordinary customer-tenant CRM users must have no access to that command. A winning custom development or consulting opportunity does NOT automatically provision a tenant; an existing tenant upsell also should not provision a duplicate tenant.

**Not yet resolved:** whether internal SCRIPE HQ records should live in the shared tenant data plane or a separate deployment/database; how public lead-intake durability and routing work; how privileged workflow identities and approvals are granted; what internal-tenant commercial entitlements should be; how legacy `Entitlements.PlatformLead` records and histories migrate; exact reusable Party/CRM contracts; how HRMS relates to Party. These remain explicit Group A/B/E/F decisions and require code/runtime security validation.

**External design precedents:** Salesforce Architects' documented OrgID-scoped multitenant kernel; Microsoft Azure Architecture Center control-plane/data-plane separation; Odoo documented per-company business data and CRM Lead-to-Opportunity conversion. These sources support the pattern, not a claim that any particular vendor runs its own internal CRM in exactly this setup.

## Approved decisions index

| ADR | Date | Approved scope | Explicitly not closed |
|---|---|---|---|
| [ADR-2026-10-08-001](ADR-2026-10-08-001_INTERNAL_PROVIDER_TENANT_AND_SHARED_CRM.md) | 2026-10-08 | SCRIPE HQ internal tenant for ordinary business operations, one reusable CRM/Party/HRMS business foundation, separate privileged control plane, narrowly authorized SaaS provisioning workflow | Data plane placement, tenant provisioning API, platform grants, legacy lead migration, Party/CRM entity design, other Group A-H topics |

## 2026-10-08 — Group B GitHub review checkpoint (partial decision approved)

Reviewed latest backend `main` @ `d5fc2468b3393ff35d67cb2724342eb49dd89943` and frontend `main` @ `102d521acf3946f2dbaf614d010449b7e387b613` through GitHub source inspection. New discussion artifact: `PARTY_GROUP_B_GITHUB_AS_BUILT_DISCUSSION_2026-10-08.md` (same directory). Group B is **PARTIALLY RESOLVED**: the founder approved atomic root+subtype creation, stable canonical PartyId, immutable PartyType and subtype link, and progressive enrichment in ADR-2026-10-08-002. The culturally appropriate name schema, full field inventory, optionality, verification/identity evidence, correction procedure and all integration details remain OPEN. Verified Venue `CustomerPickerService.create(displayName,type)` only creates parent Party; frontend Party supports editing category; subtype UI uses raw PartyId. No implementation modifications or tests run.


## 2026-10-08 — Approved Group B domain principle (ADR-2026-10-08-002)

**APPROVED:** Party Person/Organization creation is one atomic operation; a valid Party always has its correctly typed subtype profile; `Party.Type` and subtype's parent association cannot be reassigned by ordinary CRUD; the canonical stable cross-module identifier is `PartyId`; later enrichment must preserve that identity and should not require fabricated data. The exact minimum data per workflow, full-name/name-parts modeling, addresses, identifiers, search/verification, formal correction, records with existing invalid state, and lifecycle/removal handling are **not yet approved**.

**Next discussion:** `PARTY_PERSON_ORGANIZATION_DATA_MODEL_DISCUSSION_2026-10-08.md` — canonical name and minimum required fields first; detailed data categories afterward. The approved direction has not been implemented.


## 2026-10-08 — Contact readiness and context-required fields (PROPOSED, NOT APPROVED)

Following the founder's explicit objection that name-only Venue bookings leave customers unreachable, the previous "optional phone" Venue booking default is challenged and superseded as a proposal. Do not treat a globally minimal Party creation as sufficient for committing every business workflow.

New discussion artifact: `PARTY_CONTEXTUAL_REQUIRED_DATA_AND_VENUE_CONTACT_POLICY_PROPOSAL_2026-10-08.md`. Recommended: Name/typed profile for generic Party create; future Venue booking defaults to a reachable responsible booker with a valid phone (country-aware), with explicitly governed contact alternatives and rare exception logic if approved. For organizations use a named responsible representative. Confirm/re-check in backend and UI. Do not conflate formatting with verification; no universal phone uniqueness; do not demand national IDs/DOB for generic Venue booking.

**Status remains OPEN:** phone vs email alternative, when gate enforced (hold/confirm), immediate walk-in exception, tenant policy flexibility, person/company contact model, security, migrations, and all Group C/G policy details. This is NOT an ADR and no new approval should be assumed.

## 2026-10-08 — Founder approved contextual data readiness principle; Venue discussion parked

**Approved principle:** ADR-2026-10-08-003 (`ADR-2026-10-08-003_CONTEXTUAL_BUSINESS_DATA_READINESS.md`). A reusable canonical Party supports minimal valid business identity and progressive enrichment. Each owning domain defines the additional fields required to complete the operation, checked server-side. Do not impose one universal contact/ID requirement on every Party, and do not circumvent domain minimums by UI-only validation.

**Explicit Venue business requirement:** Booking a Venue resource must have a reachable telephone contact. No phone-free booking exception is approved; do not assume email-only or on-site walk-in fallback. The founder also notes an advance/deposit requirement, but detailed financial operations are intentionally deferred to the later Venue/Finance workstream and must not delay Party/CRM. Precise validation/collection checkpoints remain open.

**New near-term priority agreed:** Build a traceable massive feature-level Source Pack that reflects AS-BUILT vs approved target vs proposed/deferred; use it as the governing execution map. Prioritize Party critical architecture/CRM data contracts -> CRM -> HRMS -> Venue and Finance dependency sequencing, while maintaining the complete module/vertical/custom-solution roadmap. The old source/document inventory, including `docs.zip`, is reference evidence, **not** proof of current implementation.

**Guardrail:** Documentation scope is company-wide (horizontal platform and reusable custom solutions), not just sports. Runtime, migrations and tests must validate implementation claims. No existing repository implementation is changed by this checkpoint.
