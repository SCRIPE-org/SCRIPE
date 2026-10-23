# Party Person & Organization — Canonical Attributes and Minimum Data Discussion

**Truth type:** PROPOSED + AS_BUILT evidence; **lifecycle:** DISCUSSION OPEN  
**Date:** 2026-10-08  
**Approved prerequisite:** ADR-2026-10-08-002 (atomic create, immutable type, stable PartyId, progressive enrichment)  
**Not approved:** This proposed field model is NOT yet the SCRIPE ERD, migration plan or production requirement.

## As-built data (read from GitHub backend main)

| Record | Existing fields of interest | Observation |
|---|---|---|
| `Party` | `TenantId?`, `Type`, `DisplayName`, `LinkedAdminId?`, `LinkedUserId?` | Few canonical attributes; category currently writable in ordinary handler (to be fixed under ADR-002). |
| `PartyPerson` | `PartyId`, `FirstName` REQUIRED, `LastName` REQUIRED, `DateOfBirth?`, `IsMinor` | Compulsory given/family split conflicts with minimum full-name-only creation; sensitive youth flag needs reliable derivation/policy. |
| `PartyOrganization` | `PartyId`, `LegalName` REQUIRED, `TaxId?` | No legal-form/jurisdiction/registration identifiers, alternative names or website here. |
| `ContactPoint` | `PartyId`, `Type`, `Value`, `IsPrimary` | No normalization/verification/purpose/consent/uniqueness policy. |
| `PartyRelationship` | source/target Party IDs, enum, valid time | Relationship semantics are separate Group D decisions. |
| Venue quick create | just `displayName` and `type` | Creates root without subtype, now contradicted by approved ADR-002. |

## Architecture principle to debate

**Canonical stable facts live in Party; contextual business roles and operations live in the owning module.** Avoid making Party a dumping ground or forcing every tenant/vertical to collect all possible PII. Shared Party attributes may carry source, verification status, jurisdiction and effective-date rules when needed; these are data-governance requirements, not proof they exist.

## Candidate design inventory (proposals only)

| Area | Party candidate attributes / entities | Default capture | Ownership cautions |
|---|---|---|---|
| Party identity | `PartyId`, immutable Person/Organization category, owner tenant, record lifecycle, display label | system fields + label | Unique PartyId; don't equate status with CRM lead or HRMS employment. |
| Person name | user-entered `FullName`, optional given/middle/family names, preferred/display name, native-script/alternate names, aliases | one entered name | W3C advises against mandatory global first/last split; don't invent parts. |
| Person personal identity | birthdate, birthplace/citizenship/nationality if needed, pronouns/salutation if relevant | optional, workflow policy | Keep sensitive/minor indicators controlled; do not force unrelated attributes onto venue bookings. |
| Person identifiers | typed national/passport/residency/member IDs, issuer, jurisdiction, validity, verification/provenance | only when legally/business required | Secure exact matching; type+issuer+jursidiction uniqueness may differ; never assume single universal ID. |
| Organization identity | user-facing name, legal name, trading names, name variants, legal form, incorporation jurisdiction, registration IDs, tax identifiers, official website | one organization name | Business activities and selling status generally CRM/context-specific. |
| Contact channels | multiple phone numbers/emails with raw/normalized values, country, purpose, primary, verification, usage consent | optional unless workflow requires | Shared family phone; no universal phone/email uniqueness. Communication owns sending/delivery. |
| Addresses | many addresses, types/usage, structured lines, country/region/postal, validity, preferred address | optional until needed | One legal entity can have several delivery/billing/contact addresses; no invented 'one address only' rule. |
| Person ↔ Organization | employed by/representative/associated person as typed relationship with role/validity | when needed | HRMS owns employment records; Party expresses identity-level relationship only if generic and useful. |
| Roles | customer/partner/vendor or qualifying Party role as dated context | none at minimal create | CRM opportunity, payer-on-booking and Academy pickup permissions are not intrinsically permanent Party identity facts. |
| Privacy/provenance | source system, evidence, verified status per attribute, user consent, retention/legal holds | system-generated minimum | Consent is purpose/channel-aware and needs Compliance/Communication coordination. |
| Custom data | registered CustomFields with validation/versioning/permissions | opt-in | Do not dynamically redefine key integrity fields or cross-module authority. |

## Concrete use-case requirements to preserve

### Venue — walk-in/telephone booking
Create a minimally valid Party Person atomically with an accurately entered name in generic Party-only workflows. **Operational correction (OPEN PROPOSAL, 2026-10-08):** future/remote Venue bookings should default to requiring a named reachable Booker/Responsible Contact and a valid phone before business commitment; see `PARTY_CONTEXTUAL_REQUIRED_DATA_AND_VENUE_CONTACT_POLICY_PROPOSAL_2026-10-08.md`. Phone remains optional for a Party at rest but not necessarily for every transaction. Search for existing person first; do not reject the booking just because identity document/DOB/last name/email is missing. Never manufacture a last name. Party type cannot later change. Customer/Booker/Payer are booking roles, not three individuals by default.

### SCRIPE HQ — enterprise prospect
Lead inquiry may supply company, person, business email and sales preferences. Party should represent canonical prospect person/company only when matching/onboarding policies call for it. CRM owns the lead/opportunity; the SCRIPE HQ tenant owns the resulting Party, not Platform Control Plane.

### Academy — minor/guardian
PartyPerson can be a minor with guardian-related data, but age signals are jurisdiction/time-dependent and sensitive; do not conflate `IsMinor` with authoritative legal custody, permission to pick up, consent or login. Guardian Party and Academy authorization policies remain distinct.

### Tenant operating other industries
The same Party kernel must support clients in fields outside sports; financial/tax or regulatory fields may be required at the time of specific business processes, not globally at Person creation.

## Domain vs display distinction

- Stable `PartyId` and category are authoritative identity keys.
- Display labels and names change over time; preserve user-entered values and maintain relevant history, including original-language spelling.
- `FirstName`/`LastName` are OPTIONAL structured components in the proposed future model; they are not reliable substitutes for canonical full-name capture for every culture.
- DisplayName can be a deliberate preferred presentation field or a derived projection; it should not silently overwrite the legal/full name. This choice is still OPEN.
- Future profiles should show completeness/verification explicitly without blocking unrelated operations.

## First decision to discuss next

**NAME-001:** Should Person creation require one **entered Full Name** (allowing one-word and culturally diverse names), retain any additional given/family name components as optional structured fields, and maintain DisplayName as a separate editable preferred presentation label? Or should DisplayName itself be the only required canonical text with separate legal/full name optional?

**Trade-off:** Requiring FullName creates a durable entered name distinct from nickname/UI label and reduces ambiguity; using DisplayName alone minimizes migration and Quick Create complexity but blurs evidence of real-world name with how a record is presented. A third possibility is a separate `PartyName` alias/history child model, which adds flexibility and complexity. Do NOT close without founder approval.

**Next topics:** Organization name/legal/trade fields; identifiers and jurisdiction uniqueness; contact point purpose/verified/preferred; addresses; completeness/context-required policies; privacy/access; search and merge. Each requires its own evidence and ADR entry, not guesswork.

## External sources (design evidence only, not proof of SCRIPE or universal standards)

- SAP Business Partner roles and central data: https://learning.sap.com/courses/customizing-core-settings-in-financial-accounting-in-sap-s4hana/managing-business-partners
- Odoo Contacts person/company and contact/address variants: https://www.odoo.com/documentation/19.0/applications/essentials/contacts.html
- Salesforce Contact standard fields/field-level security: https://help.salesforce.com/s/articleView?id=sf.contacts_fields.htm&language=en_US&type=5
- W3C personal names around the world: https://www.w3.org/International/questions/qa-personal-names

**Validation:** Static source inspections only. No live runtime, migration execution, tests or customer research in this document. No repository changes.
