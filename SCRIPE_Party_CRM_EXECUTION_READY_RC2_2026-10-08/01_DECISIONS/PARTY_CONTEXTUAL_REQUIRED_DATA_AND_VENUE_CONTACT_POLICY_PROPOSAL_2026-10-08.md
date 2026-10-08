# SCRIPE Party — Contextual Required Data & Venue Contact Policy

**Truth type:** PROPOSED / DISCUSSION; **status:** OPEN — NOT APPROVED
**Date:** 2026-10-08
**Prerequisites:** ADR-001 (SCRIPE HQ internal tenant + shared business modules); ADR-002 (atomic typed Party creation, immutable type, stable PartyId, progressive enrichment)
**Scope:** Party, Venue Booking, CRM, Academy, Finance, Identity, Communication, CustomFields, Compliance

## 1. User concern and corrected proposal

The founder rightly objected that an operator can currently create a Booking customer with just a name, then have no means to contact them if the booking changes. A **minimally valid Party** is NOT the same as a **Party eligible for a specific business transaction**.

**Proposed non-negotiable design rule:** Stable Party record creation needs a valid typed profile and minimal name. Specific use cases enforce additional **server-side contextual data readiness** before committing the business action. Defaults can be stricter per vertical. Tenants may tighten policies, but may not weaken domain/security/legal minimums.

The earlier line in `PARTY_PERSON_ORGANIZATION_DATA_MODEL_DISCUSSION_2026-10-08.md` that described a phone as merely optional in Venue booking is **superseded as an operational recommendation** by this explicit proposal. Name-only Party creation may be acceptable in a generic Party workspace / preliminary CRM prospect, but **name-only remote/future confirmed Venue bookings are not an acceptable default**.

## 2. Confirmed current repository evidence (GitHub main)

- Frontend `src/modules/venue/booking/src/presentation/components/CustomerSelection.tsx`: Quick Create captures only `newName`, `newType`.
- Frontend `src/modules/venue/booking/src/data/services/CustomerPickerService.ts`: calls `POST /v1/Parties` with `displayName` and `type`, no person/organization subtype, phone, or email.
- Frontend `src/modules/venue/booking/src/domain/entities/Booking.ts`: `CustomerSummary` contains only `id`, `type`, `displayName`.
- Frontend booking ViewModel uses Party ID when creating a draft; no contact-readiness check in the inspected path.
- Backend Party: `Party` is root, subtype handlers are separate; `ContactPoint` has only type/value/primary, no normalized or verified data.
- These are static code findings, NOT runtime or multi-provider test results.

## 3. Proposed policy hierarchy

1. **Domain/identity invariants (not configurable):** authorized tenant ownership, valid immutable type + subtype, non-empty entered name, referential integrity, active/not disallowed Party, permissions and privacy.
2. **Transactional domain minimum (not tenant-relaxable):** Venue booking must have a contactable responsible party before future/remote confirmation; minors must have an eligible guardian/authorized responsible party when required by Academy policy; invoice legal fields follow the actual transaction/jurisdiction.
3. **Tenant business policy (configurable within floor):** require phone vs permitted verified email alternative, secondary contact for recurring contracts, different risk tiers and timing, extra contact methods per branch/booking channel; scoped, versioned, audited, and supported by backend validators.
4. **Custom fields (extension only):** add configurable fields but may never replace canonical contacts/identifiers and security invariants.

No arbitrary per-tenant script that bypasses core constraints. Evaluate readiness on server in relevant command with structured issue codes; UI reuses contract for progressive collection. Snapshot accepted policy version and contact information on booking where required for historical messaging; later Party edits must not silently rewrite immutable past notices.

## 4. Proposal — Venue single-party booking

### At Party Person creation (generic API)
- **Required:** Person Type and entered `FullName` (as entered; one word allowed) plus correct Person subtype, atomic save.
- **Optional:** phone/email/address/DOB/national ID/name components.
- **Always:** authorized scope, duplicate candidate lookup as a non-blocking recommendation, controlled lifecycle.

### At Venue booking (operator-assisted future/remote booking)
- **Required by default:** existing or newly created Customer Party; **contactable Booker / Responsible Contact** with name and **valid phone** (recommended default) including country context; explicit relationship to customer when customer is an organization or other person.
- **Alternative rule OPEN:** allow a verified and usable email contact instead of a phone only if explicitly enabled for a supported booking class; not a blanket silent fallback.
- **Organization booking:** name of Organization Party plus an explicitly identified representative/booker with their contact channel. Organization's office phone alone may not be enough for same-day rescheduling; policy to define.
- **Different Payer:** reference explicitly where required by booking/commercial logic, but not mandatory if same party pays.
- **Optional by default:** national ID, DOB, personal address, arbitrary second phone, marketing consent.
- **Transactional state gate:** enforce on server before booking moves to reserved/held/confirmed state (precise domain transition to be resolved; recommend before hold/commit to avoid reserving uncontactable inventory). Recheck if customer or responsible person is changed.
- **Existing incomplete Party:** prompt inline to enrich the same Party; don't create a duplicate.
- **Walk-in immediate-use exception OPEN:** a genuinely immediate, already-present and fully settled booking may have an explicitly governed exception, with actor, reason, restricted permissions and audit; default should not silently permit name-only future bookings. Whether to allow any exception requires business approval.

### Phone normalization and trust
- Use international parsing/formatting to E.164 where possible, preserve safe raw input if needed, support country selection/default, and report invalid or ambiguous numbers.
- `valid format` != `currently reachable` != `number ownership verified` != `marketing opt-in`. Never label phone verified solely because a parser accepted it.
- Operator-assisted phone bookings may accept syntactically valid, unverified numbers with clear trust status; public self-service/anti-fraud higher-risk flows can require OTP separately.
- **No global phone/email uniqueness:** phones can be shared/reassigned; tenant-scoped duplicate candidate checks and strong typed-identification rules are safer.

## 5. Other workflows: candidate minimums only (not approved)

| Workflow | Required-to-create-party | Required-to-commit-workflow | Not automatically required |
|---|---|---|---|
| CRM initial prospect | Entered Party name if Party is created at all; CRM may capture raw lead before Party creation | One meaningful reply channel before contacting; stronger identity match on conversion | National ID, home address, DOB |
| Venue operator future booking | Typed Person/Organization Party + entered name | Reachable responsible contact with phone by default; associated Booker/Representative for organization | National ID, DOB, home address |
| Venue walk-in immediate session | Typed Person Party | Explicit exception policy vs phone collection to decide | National ID |
| Academy child enrollment | Child Person | Guardian/responsible person + relevant verified relationship/consent + contact and required eligibility fields | Child's own phone, child national ID by default |
| Invoice / B2B contract | Party identity | Billing identity/address/tax fields specifically required by invoice type and jurisdiction | Every Party's tax ID |
| HRMS onboarding | Person Party | HRMS employment-specific details, access link only if account required | CRM Lead |
| SCRIPE HQ SaaS sales | SCRIPE HQ-owned prospect Party as appropriate | Authorized provisioning workflow and normalized commercial data; not every won deal | Arbitrary Customer Tenant for custom solution |

## 6. UX and technical acceptance examples

- Venue Quick Create asks Name, country-aware Phone as default, type. Organization mode asks Responsible Person + that person's phone, with opportunity to link existing person. Search runs by normalized name/phone first and shows candidate matches, including shared numbers; no automatic merge.
- Choosing an existing Party with no qualified contact causes a contextual inline `Complete contact information` action rather than creating another Party.
- Backend rejects confirmed future booking lacking required contact even if client bypasses UI; returns field-specific guidance, no draft/hold side effects if validation occurs at entry gate.
- Tenant A cannot read Tenant B's contact data or match-candidate results; SCRIPE HQ is just a tenant for business Party.
- Offline/retry, case-insensitive names, Arabic digits, phone country-code variations and shared household numbers are covered by tests.
- Sensitive DOB/national/tax IDs are access-controlled and not collected as compulsory venue booking fields without legal/operational need.

## 7. Outstanding decisions (NO AUTOMATIC APPROVAL)

1. For future Venue bookings: should **phone be a hard required default**, with email alternative only by explicit tenant policy? Recommendation: YES.
2. For phone-assisted bookings: is format validation sufficient to proceed when OTP is absent? Recommendation: YES, with trust status, for operator-assisted flows.
3. For corporate bookings: should the named and reachable booker always be required, independently from organization contact info? Recommendation: YES.
4. Which transitions enforce completeness: before draft, hold, confirm, or agreement activation? Recommendation: at latest before hold and all final commitments; validate on direct API paths too.
5. Is a narrowly scoped, audited immediate walk-in exception justified? Operational validation required, cannot silently permit it.
6. Which policies can tenants tighten or adapt, how to version/publish them, and what is the server-side evaluator/permission/override contract?
7. Exact contact model (purpose, ownership, preferred method, format, verified status), schema, indexes and migration to be designed only after the business contract is approved.

## 8. External references (precedents only)

- Odoo Contacts: mandatory person/company name, additional contact data: https://www.odoo.com/documentation/19.0/applications/essentials/contacts.html
- Odoo Appointments: mandatory booking questions may be configured by service: https://www.odoo.com/documentation/19.0/applications/productivity/appointments.html
- Google libphonenumber FAQ: valid range is not proof of reachability: https://github.com/google/libphonenumber/blob/master/FAQ.md
- European Commission GDPR principles: purpose-limited data minimization: https://commission.europa.eu/law/law-topic/data-protection/reform/rules-business-and-organisations/principles-gdpr/overview-principles/what-data-can-we-process-and-under-which-conditions_en

**Implementation state:** no repository changes, tests, or migrations done. All recommendations are OPEN pending explicit user approval.
