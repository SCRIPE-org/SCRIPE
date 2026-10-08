# Shared CRM Master PRD — SCRIPE HQ and All Tenants — Draft v1

> **Snapshot:** 2026-10-08. **Status:** DRAFT / discussion-ready, not executable specification until approved. **Truth tags:** `AS_BUILT_CODE`, `TARGET_APPROVED`, `TARGET_PROPOSED`, `VALIDATION_REQUIRED`. No tests, SQL migrations, live data or production runtime were executed for this Phase 1 documentation update. **Security:** sensitive party data never belongs in examples, public logs or uncontrolled indexes.

## 1. Purpose and non-negotiable architecture

One reusable **CRM engine** is used by SCRIPE HQ as its internal business tenant and by every eligible customer tenant. CRM is not the Control Plane. CRM owns the sales lifecycle. **Provisioning, subscriptions, platform control and entitlement administration remain authoritative in the Control Plane** and happen only after a privileged authorized service handoff. No platform-wide business CRM record is owned by nullable TenantId.

**Product scope:** SCRIPE is broader than sports. Its sales motions include Venue/Academy bundles, horizontal module SaaS, custom enterprise ERP, web/mobile builds, implementation/migration, integrations, consulting, partner/reseller relationships and recurring expansion/renewal. Customer tenants may themselves sell arbitrary products or services, but cannot provision SCRIPE tenants. One CRM tenant may use several of these sales motions concurrently.

## 2. User roles and high-value jobs

| Persona | Job | Visibility constraint |
|---|---|---|
| Sales Representative | Capture and qualify lead, select contact, perform follow-up, move opportunity | Own/team tenant records |
| Sales Manager | Assign, inspect pipeline, approve high-impact states | Team/region permissions |
| Account Manager | Manage ongoing accounts and cross-sell | Authorized party/account projections |
| Sales Operations | Configure pipeline, dedup policies, intake, imports and dashboard | Tenant configuration with change audit |
| Customer Success | Receive won SaaS account handoff and renewal alerts | CRM read model; no implicit provisioning privilege |
| SCRIPE HQ Authorized Provisioning Operator | Request creation/update of SCRIPE SaaS tenant | Explicit HQ role + **separate control-plane authorization** |
| SCRIPE HQ Delivery Manager | Accept custom-project won handoff | Cannot create tenant as collateral effect |
| Tenant Super Admin | Configure own CRM within licensed capabilities | Never accesses SCRIPE HQ or another tenant's data |
| Compliance Officer | Resolve personal data requests, audit protected accesses | Purpose-limited and masked data |

## 3. Canonical semantics — proposed until approved

**Inquiry** = an inbound request event, may occur repeatedly from same Party. **Lead** = a manageable qualification work item for one prospective buying intent. **PartyPerson/Organization** = stable person/company identity, never a pipeline state. **CRM Account/Contact** = commercial overlay/view referencing a Party; not duplicate legal/contact master. **Opportunity** = potential business transaction (many per account, possibly no qualified account during early stage). **Sales Activity** = call/email/meeting/task/campaign touch plus actor and time. **Sales Order / Agreement** = downstream commercial commitment, not identical to Opportunity Won. **Fulfillment Request** = explicit command to external owning system; not created automatically by CRM status change.

**Open:** whether Inquiry deserves own persisted table in initial release; whether lead can reference Party pre-qualification; CRM account overlay table vs projection; how to model partner leads; quote ownership; team visibility and pipeline config. The definitions above are candidates for approval, not current system behavior.

## 4. Status separation: Lead, Opportunity, Provisioning

| Independent lifecycle | Candidate states | What it must not imply |
|---|---|---|
| Inquiry | Received, Validated, Linked, Spam, Rejected | Not a tenant/application account |
| Lead | New, Working, Qualified, Disqualified, Archived | Not automatically same as Opportunity and not `ConvertedToTenant` |
| Opportunity | Open, Qualified, Proposal, Negotiation, Won, Lost, Withdrawn | Won is not cash collected or tenant provisioned |
| Fulfillment | NotRequested, Queued, InProgress, Completed, FailedRetryable, FailedTerminal, Reconciled | Depends on product-specific external owner |
| SCRIPE Tenant Provision | Requested, Authorized, Submitted, Provisioned, Failed, Reconciled | Privileged Control Plane task, not default CRM action |
| Customer subscription | Active, Paused, Cancelled etc **as owned by Entitlements** | CRM never assumes its own copy is authoritative |

## 5. End-to-end sales flows with measurable acceptance

| Story | Entry | Core journey | Outcome | Creation of SCRIPE Tenant? | Acceptance |
|---|---|---|---|---|---|
| S01 | New SCRIPE SaaS enterprise contact | Website inquiry → HQ lead → contacts/account → opportunity → commercial approval → handoff | New licensed SaaS customer | Yes, only on authorized fulfillment | User sees one tenant, one subscription, linked deal and audit after retries |
| S02 | Existing SCRIPE SaaS customer requests more modules | Public form or account manager | Resolve existing HQ Party + linked tenant → upsell opportunity → extension request | **No** | Existing TenantId retained; Entitlements change recorded |
| S03 | Company wants custom ERP platform | Direct / website | Needs discovery → bid → signed engagement → delivery | **Not by default** | Won has delivery request, no phantom tenant |
| S04 | Independent website/mobile project | Referral | Project scope and terms → opportunity → contract → delivery | **No by default** | No dependency on platform edition selection |
| S05 | Implementation, migration or integration | Existing/new client | Project/service opportunity with dependencies and obligations | **No by default** | Handoff to correct delivery owner with audit |
| S06 | Reseller or technology partnership | Partner inquiry | Partner due diligence, agreements, contacts | No automatic provisioning | Partner outcome not confused with SaaS Customer state |
| S07 | Tenant selling to its own customer | Tenant CRM entry | Own lead → own Party → own opportunity → tenant-defined commercial fulfillment | Never permits provisioning SCRIPE platform tenants | Tenant cannot call HQ privileged route |
| S08 | Existing customer subscription renewal | Auto or account manager | Entitlement reference → renewal opportunity → approved update | No new tenant | Ref uses existing stable tenant ref |
| S09 | Duplicate inquiry from same person | New form repeat | Correlate source/intake, preserve new distinct sales interest if applicable | Depends on later deal | No lost inquiry or spurious already-converted error |
| S10 | Multi-contact enterprise buying committee | Several employees same company | Many Person Parties → one Organization Party → multiple opportunity roles | Conditional, never because of same org name | No forced `ParentLeadId` as only graph |
| S11 | Contact changes employer | Imported new affiliation | Update dated Party relationship, preserve old deal history | No | Old stage decision still attributable |
| S12 | Lead disqualified | Qualification | Reject reason, future reactivation policy | No | History preserved, no forced Party delete |
| S13 | Different sales currencies | Global tenant | Opportunity estimate with currency and as-of FX governance | Conditional to product | No mixing GBP forecast and EGP cash |
| S14 | Customer makes partial payment after sale | Downstream Finance | CRM linked read-model updates but no direct money mutation | Depends on service | Finance authoritative balance remains true |
| S15 | Controlled data export | Tenant authorized user | Purpose/authorization/limit, activity audit | No | No other tenant IDs or sensitive unmasked keys |

## 6. Capability inventory

| ID | Feature | Who benefits | Initial product contract | Wave | Source owner |
|---|---|---|---|---|---|
| CRM-001 | Capture Lead/Inquiry | Tenant users; SCRIPE public ingress | Single intake source and exact original submission retained | P0 | New CRM |
| CRM-002 | Lead Owner Assignment | Sales manager | Tenant scope, owner/team visibility, state audit | P0 | New CRM |
| CRM-003 | Lead Qualification | Sales rep | Configurable criteria, result, disqualified reasons | P0 | New CRM |
| CRM-004 | Lead Duplicate Management | Data steward | Idempotency != shared person != repeat sale | P0 | New CRM |
| CRM-005 | Account 360 | Account manager | Party-backed identity; CRM commercial attributes only | P0 | Party + CRM |
| CRM-006 | Contact Roles | Sales rep | Multiple contacts, employer relationships, buying committee | P0 | Party + CRM |
| CRM-007 | Opportunity Lifecycle | Sales manager | Won/Lost/Abandoned/OnHold explicit semantics | P0 | New CRM |
| CRM-008 | Multiple Pipelines | Tenant admin | Stable stage IDs, product/sales-motion compatible | P1 | New CRM |
| CRM-009 | Stage Transition Policy | Tenant admin | Server enforces stage requirements and audit | P0 | New CRM |
| CRM-010 | Activity & Timeline | Sales rep | Immutable causal history; calendar/task references | P0 | Communication/WorkManagement |
| CRM-011 | Next Action & Follow-up | Sales rep | Reminders and overdue lists, timezone support | P1 | WorkManagement |
| CRM-012 | Product & Offering Interest | Sales rep | SaaS vs services, extensible typed offering references | P0 | Catalog/Entitlements |
| CRM-013 | Sales Quote / Proposal Link | Sales rep | Commercial draft value ≠ binding invoice | P1 | Catalog/Docs |
| CRM-014 | Forecasting | Sales director | Explicit estimate/probability versioned, not booked cash | P2 | Analytics |
| CRM-015 | Business Accounts & Hierarchy | Account manager | Organization relationships, multiple establishments | P1 | Party |
| CRM-016 | Existing Customer Upsell | SCRIPE HQ sales | No new tenant by default | P0 | Entitlements adapter |
| CRM-017 | New SaaS Subscription Sale | SCRIPE HQ sales | Authorized idempotent new tenant provisioning | P0 | Control Plane |
| CRM-018 | Custom Solution Sale | SCRIPE HQ sales | Project delivery handoff, never auto create tenant | P0 | Delivery engagement owner TBD |
| CRM-019 | Partnership Engagement | SCRIPE HQ BD | Relationship and agreement, not automatic SaaS subscription | P1 | Documents/Legal |
| CRM-020 | Public Contact Sales Router | Public website | Owned by SCRIPE HQ tenant with secured anti-abuse ingress | P0 | Control Plane edge + CRM |
| CRM-021 | Email & Multi-Channel Trace | Sales rep | Intents via Communication; CRM reference not second delivery truth | P1 | Communication |
| CRM-022 | Import/Export & External CRM Sync | Data ops | Tenant-safe mapped source IDs and controlled PII export | P1 | Integrations/Party |
| CRM-023 | CustomFields + Tenant Configuration | Tenant admin | Guard rails; no shadow core identity fields | P1 | CustomFields |
| CRM-024 | Multi-Currency Pipeline | Sales director | Currency code and amount with normalized reporting only via approved FX | P1 | Catalog/Analytics |
| CRM-025 | Audit, Security, DSR | Compliance lead | Activity immutability, record-level auth, retention and redaction | P0 | Identity/Compliance |
| CRM-026 | Sales Workbench | Sales rep | My work + searchable directory + pipeline + lead detail | P0 | Frontend |
| CRM-027 | Bilingual Accessibility | All users | RTL/LTR, keyboard, empty/error states | P0 | Frontend |
| CRM-028 | Advanced Automation/Scoring | Sales ops | Explainable, versioned, opt-in, deferred until data reliable | P2 | Analytics/Workflow |
| CRM-029 | Corporate Hierarchy / Buying Group | Enterprise seller | Multiple decision-makers, no forced ParentLead dedup | P1 | Party+CRM |
| CRM-030 | Retention/Conversion Analytics | Sales director | Governed funnels without leaking identities | P2 | Analytics |

## 7. CRM user experience requirements

**Primary sidebar (not a CRUD table zoo):** My Day/Tasks, Leads, Companies/Accounts, Contacts, Opportunities (list + Kanban), Sales Activity, Pipelines, Reports and Configuration. In SCRIPE HQ only, authorized business user sees commercial fulfillment outcomes: `New SaaS tenant`, `Expand existing tenant`, `New custom engagement`, `Partner onboarding` — each independent of generic CRM stage.

- Every lead detail should show origin, customer/company contact clues, owner, stage, next action, notes, related conversations and linked Party candidates.
- People and Company cards are resolved through Party search and permissions; no raw GUID entry.
- A lead is not required to have a complete national ID or StaffMember; keep simple intake fast.
- Forms enforce contextual requirements locally for usability **and** server-side for data integrity. Invalid intermediate input must not create a fake Party.
- Show duplicate suggestions before creating canonical contacts/accounts.
- All tenant-configurable stages maintain stable keys and historical labels for audits.

## 8. Access control and privacy

Server-side invariant is `authenticated actor + tenant scope + object ownership/team scope + permission + contextual policy`; HQ-only provisioning additionally demands business-flow identity, privileged service authorization and final Control Plane validation. A platform superadmin cannot silently access a normal tenant's CRM as if it were its own; explicit audited delegation is required. Sensitive contact and identifiers are resolved via Party read permissions; bulk exports need purpose, rate limits and audit.

## 9. Product acceptance gates by wave

**CRM-W1 Core:** create/view/qualify lead, tenant data isolation, Party search selection, lifecycle audit, basic account/contact projection, action next-step, EN/AR/RTL and accessible workspace. **CRM-W2 Sales:** multi-opportunity, stage config, business outcomes for SaaS/custom/partner and E2E. **CRM-W3 SCRIPE HQ:** public form cutover, historical Entitlements leads migration, idempotent provisioning and existing-tenant upgrades. **CRM-W4 Growth:** forecasting, scoring, advanced integrations and automation after validated demand and clean data.

## 10. Explicitly deferred or unresolved

Marketing automation / campaign attribution platforms, universal workflow engines, CPQ quotation engines, accounting ledger, full project management/PSA, external consumer marketplaces and speculative AI autonomous lead qualification are **not automatically required** for first CRM release. Preserve extension points; prioritize correct lifecycle and integration now. Final P0 acceptance must be mapped to approved user journeys, not merely presence of a controller or data table.
