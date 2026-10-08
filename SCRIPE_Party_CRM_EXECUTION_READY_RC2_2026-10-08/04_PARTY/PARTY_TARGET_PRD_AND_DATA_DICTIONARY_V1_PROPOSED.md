# Party Product Requirements + Full Person/Organization Data Dictionary — Draft v1

> **Snapshot:** 2026-10-08. **Status:** DRAFT / discussion-ready, not executable specification until approved. **Truth tags:** `AS_BUILT_CODE`, `TARGET_APPROVED`, `TARGET_PROPOSED`, `VALIDATION_REQUIRED`. No tests, SQL migrations, live data or production runtime were executed for this Phase 1 documentation update. **Security:** sensitive party data never belongs in examples, public logs or uncontrolled indexes.

## 1. Goal, personas and contractual guarantees

The Party Kernel represents a real person or an external organization **within a specific tenant**; SCRIPE HQ itself uses an internal tenant. It must be reusable by CRM, HRMS, Venue, Academy and Finance without embedding their lifecycles inside Party. A Party is not a login, account pipeline, staff job, sports athlete, subscription or invoice.

### Approved business invariants

1. **ADR-001:** SCRIPE HQ is an internal tenant; Control Plane remains separate; reusable business modules have tenant-owned records.
2. **ADR-002:** Create Person/Organization is atomic. `PartyId` and immutable `Type` survive enrichment. No orphan profile or reparent by ordinary CRUD.
3. **ADR-003:** Data-readiness is contextual; business owner enforces required facts at appropriate transition server-side. Founder requires phone for Venue booking; deposit rule is noted for later Venue/Finance work, not designed here.
4. **Names approved in discussion:** preserve entered full name, allow display/structured/alternative names and avoid fabricated splits. Exact new database columns remain a proposal.

### Target users

Tenant sales representative searches/creates Party from CRM; SCRIPE HQ sales operator resolves B2B prospects; HR officer associates StaffMember; Venue receptionist uses reusable customer picker; Academy administrator associates child/guardian; finance operator resolves legal payer; data steward reconciles duplicates; privacy officer manages protected identifiers.

## 2. Person field inventory — TARGET_PROPOSED unless explicitly invariant

| Attribute | Type | Requirement classification | Semantics/risk | Wave |
|---|---|---|---|---|
| Stable PartyId | UUID | SYSTEM | Canonical reference; never reassign or recycle | P0 |
| Type | Person | SYSTEM | Immutable per ADR-002 | P0 |
| FullName | Unicode text | CORE_REQUIRED | Verbatim input; no automatic split | P0 |
| DisplayName | Unicode text | CORE_DERIVED_OVERRIDE | Defaults FullName; user may choose preferred name | P0 |
| GivenName | Unicode text? | OPTIONAL | No requirement of western name order | P1 |
| MiddleNames | Unicode text? | OPTIONAL | Multiple given/intermediate names not required | P1 |
| FamilyName | Unicode text? | OPTIONAL | May be absent for mononyms | P1 |
| PreferredName | Unicode text? | OPTIONAL | Not legal identity | P1 |
| AlternateNames | collection | OPTIONAL | Language/script, alias, period, provenance | P1 |
| NameLocale/Script | BCP47/ISO 15924? | OPTIONAL | Source language/script, not name identity | P1 |
| DateOfBirth | local date? | CONTEXTUAL_SENSITIVE | Required for some youth workflows, not every sale | P1 |
| AgeEvidence/MinorStatus | Unknown/verified? | CONTEXTUAL_SENSITIVE | Never assume false when DOB missing; validation date matters | P1 |
| Nationality | country code list? | CONTEXTUAL_SENSITIVE | Only collect when legitimate purpose exists | P1 |
| Sex/Gender markers | typed protected claims? | CONTEXTUAL_SENSITIVE | Do not require; policy/jurisdiction-sensitive | P2 |
| ContactPoints | collection | CONTEXTUAL_REQUIRED | Workflow sets if any channel required | P0 |
| Addresses | collection | CONTEXTUAL_REQUIRED | Postal/legal/correspondence; no fixed Egyptian layout | P1 |
| Identifiers | collection | CONTEXTUAL_SENSITIVE | Country, type, issuer, validity, protected lookup | P0 DESIGN |
| Relationships | collection | CONTEXTUAL_REQUIRED | Guardian/representative/etc when governed workflow needs them | P1 |
| CreationProvenance | source/ref/actor | SYSTEM | Source module, intake request, imported-from, date | P0 |
| Status | lifecycle enum | SYSTEM | Active/inactive/merged? semantics to decide | P0 DESIGN |
| IdentityUserLink | explicit links | OPTIONAL | Separate login identity and business identity | P1 |
| CustomFields | extension values | TENANT_CONFIGURABLE | No shadow core fields; protected visibility | P1 |

## 3. Organization field inventory — TARGET_PROPOSED

| Attribute | Type | Requirement classification | Semantics/risk | Wave |
|---|---|---|---|---|
| Stable PartyId | UUID | SYSTEM | Same canonical identity guarantee | P0 |
| Type | Organization | SYSTEM | Immutable | P0 |
| DisplayName / TradingName | Unicode text | CORE_REQUIRED | Nonempty recognizable organization name | P0 |
| LegalName | Unicode text? | CONTEXTUAL_REQUIRED | Mandatory once contractual/legal workflow requires registered entity | P0 DESIGN |
| AlternateNames / Aliases | collection | OPTIONAL | Brands, abbreviations, Arabic/English spelling | P1 |
| LegalForm | country-scoped code? | CONTEXTUAL_REQUIRED | Sole proprietorship / LLC / etc; do not hard-code Egyptian enum | P1 |
| Jurisdiction/Country | country code? | CONTEXTUAL_REQUIRED | Company registration and invoicing applicability | P1 |
| RegistrationNumbers | identifier collection | CONTEXTUAL_REQUIRED | Issuer/type/jurisdiction, not plain TaxId alone | P0 DESIGN |
| TaxIdentifiers | identifier collection | CONTEXTUAL_REQUIRED | VAT or tax IDs when legal/business operation needs them | P1 |
| ContactPoints | collection | CONTEXTUAL_REQUIRED | Support main company phone/email and direct staff contacts | P0 |
| Addresses | collection | CONTEXTUAL_REQUIRED | HQ/registered/billing/shipping depending scenario | P1 |
| Representatives | PartyRelationships | CONTEXTUAL_REQUIRED | Responsible person, job/contact relationship, validity | P0 DESIGN |
| Branches/Divisions External | relationships | OPTIONAL | External-party hierarchy; do not conflate OrganizationCore internal org | P1 |
| Business classifications | CRM tags/industry claims | CONTEXTUAL | Commercial segment in CRM, stable legal facts in Party | P1 |
| Lifecycle, Provenance & Consent | governed fields | SYSTEM | Dated source, verification, restricted retention | P0 DESIGN |

## 4. Additional reusable objects (design proposed)

| Object | Suggested core properties | Explicit ownership boundary |
|---|---|---|
| `PartyNameVariant` | PartyId, fullText, kind, locale, script, validFrom/to, isPreferred, origin | Party. Derived search tokens are read-only projections, never replace source name. |
| `PartyContactMethod` | PartyId, type, rawValue, normalizedKey, country, label/purpose, priority, verificationState, verifiedAt, consent/usage ref, validFrom/to | Party knows addressable contact facts; Communication owns sends, delivery logs, preferences where applicable. |
| `PartyAddress` | PartyId, structured postal lines, country, region, locality, postal code, normalized/searchable label, type/purpose, validity, provenance | Party owns third-party address; OrganizationCore owns internal sites and locations. |
| `PartyIdentifier` | PartyId, identifier type, country, issuer, protectedValue, lookup token, last4/display mask, verifiedBy/At, dates | Party owns real-world third-party identifiers; Identity owns login security factors, HRMS owns personnel numbers. |
| `PartyRole` | PartyId, roleKey, validFrom/to, source, contextRef? | Need distinguish durable role vs transactional booker/payer recorded on Venue/Finance documents. |
| `PartyRelationship` | SourcePartyId, TargetPartyId, type, purpose, validity, authorization evidence | Party owns canonical connection; Academy owns pickup permission/release-specific safeguarding. |
| `PartySourceLink` | sourceSystem, sourceKey, sourceTenant, partyId, observedAt, matchMethod | Party-owned controlled import/integration provenance with unique source identity per tenant. |
| `PartyResolutionCase` | submitted strings, candidate refs, match evidence, score/decision, actor and timestamp | No hard or automatic merge without approved, reversible reconciliation process. |

## 5. Create vs use — contextual minimums

| Business action | Party-level minimum | Consumer-owned rule | What MUST NOT be assumed |
|---|---|---|---|
| Create person from central directory | FullName and Type=Person; atomic subtype | Additional tenant policy may require phone on a specific creation entrypoint | That DOB, surname, government ID, email or login exist |
| Create external organization | Name and Type=Organization; atomic subtype | Legal/trade name verification as later business operation needs | That registration data is verified |
| SCRIPE HQ public Contact Sales intake | Preserved request/contact channel and lawful intake basis | CRM decides lead minimum, anti-spam, follow-up; no tenant creation | That same name equals an existing customer or tenant |
| Qualify CRM opportunity | Party matched/created per approved Lead conversion policy | CRM validates responsible contact and routeable channel before follow-up | That every lead has become a tenant or customer |
| Venue customer booking | Reuse/create Party with reachable phone for responsible person | Venue validates before required reservation state; deposit/finance rules later | That email alone is acceptable for Venue booking |
| Academy child enrollment | Person Party and guardian/contact when appropriate | Academy enforces age/consent/care policies | That all minors share same surname/phone |
| HRMS staff activation | Person reference for staff and controlled identity | HRMS employment, role and workforce obligations | That staff automatically have login |
| Customer invoice | Party customer/payer, legal requirements by jurisdiction | Finance enforces invoice fields and stores immutable snapshot | That CRM opportunity value equals receivable |

## 6. Canonical record lifecycle — proposed finite-state behavior

`Draft/Incomplete` is not permission to create an orphan subtype. An atomically created Party with a minimal identity is a valid **structurally complete** Party that may be **business-incomplete** for certain actions. Separating `structural_validity` from `business_readiness` is essential.

- `Active` means not suppressed for normal use; it does not certify all fields.
- `Inactive` should preserve history and remain resolvable under authorized contexts.
- `MergeRedirected`/`Superseded` requires documented survivor and alias; target merge semantics are **open**.
- `PrivacyRestricted`/erasure request handling must coordinate Compliance and financial-retention duties; physical deletion requires legal verification.
- Every state transition must carry actor, timestamp, reason and a concurrency policy. Do not invent universal hard-delete semantics.

## 7. Canonical name policy

Preserve raw `FullName` and provided components independently. Support Arabic/English name order, diacritics and international scripts without splitting the name into first/last automatically. A display alias may be chosen, but never overwrite verified legal name or the original entry on silent normalization. For organizations, distinguish trade/display name from registered legal name and aliases. Normalization applies to **search keys only**, not authoritative source identity.

## 8. Contact policy

- One Party may have many emails, mobiles, phones and addresses; each value may be shared by multiple Parties. No global per-person unique phone or email.
- A contact has `type`, `purpose`, `isPreferred`, `status`, `source` and `verification evidence`. `Valid format` ≠ `contact ownership verified` ≠ `recently reachable`.
- Primary/preferred rules should be scoped by Party + contact-type + purpose with declared validity. Prevent multiple active preferred values per scope using database-safe enforcement where possible.
- Do not assume all countries use Egypt phone rules; normalized E.164 when possible and preserve raw value/country input provenance.
- Important: phone and email match **candidate identity**; a shared phone must never auto-merge two persons.

## 9. Identifier and uniqueness rules — open to ADR

`National ID`, `passport`, `residency card`, `tax registration`, `company registration` have different issuing authorities and scopes. Any uniqueness rule must consider `(tenant, identifierType, issuer, jurisdiction, normalizedIdentifier, validity)` and verified-vs-claimed state. Use strong encryption and approved searchable tokens, never plaintext SHA or raw identifier in logs/analytics; clarify multi-provider encryption and key rotation. Country-specific validation is modular, not permanently encoded in Party schema. Duplicate detection is advisory unless identifier ownership is sufficiently certain and policy allows hard blocking.

## 10. Privacy, security and internationalization requirements

- Field-level read restrictions: standard list should not reveal DOB, national ID, minor status or full sensitive contact without need/privilege; masked and authorized detail views.
- Tenant isolation not just query filter: command guards, read projection checks, controlled imports, background job scope, no cross-tenant merge/search.
- Audit: who modified contact/identifier/relationship, when, source, old/new redaction policy. Consent and retention separately governed with Compliance.
- Support accessible RTL/LTR, Arabic letter forms, bidi text, search across alternate spellings, international postal addresses, optional mononyms.
- Optimistic concurrency for destructive identity changes and controlled merge/identifier changes; recoverable retries for creation.

## 11. Acceptance scenarios

1. Name-only minimally valid person is creatable as an atomic Party + Person and NOT bookable where phone required.
2. Arabic full name is preserved exactly, independent of derived search representation; English alternative searchable.
3. Organization with trade name but incomplete legal registration is creatable, and Finance may withhold invoice until its own legal readiness passes.
4. Two siblings legitimately share guardian phone; no false hard uniqueness constraint.
5. User attempts to change Type, subtype PartyId or other tenant's PartyId and receives predictable denial.
6. Simultaneous create retries using same idempotency key return one structural Party.
7. Public search never returns raw government IDs or youth protected attributes.
8. Authorized data steward sees matching candidates and independent source histories, not guessed legal field values.
9. Deleted/inactive Party's historic payment/invoice references retain an authorized identity snapshot and non-corrupt receipt.
10. SQL Server, PostgreSQL, Oracle migrations and protected indexes pass real provider tests before release.

## 12. Unresolved decisions

`Open-P01`: Person/Org legal name attribute semantics and verification requirements; `Open-P02`: contact purpose/preferred/ownership policy; `Open-P03`: typed identifier uniqueness; `Open-P04`: addresses; `Open-P05`: role taxonomy vs transaction roles; `Open-P06`: relationship evidence and youth authority; `Open-P07`: soft-delete/merge legal retention; `Open-P08`: data projection and query visibility. None should be silently converted to an approved ADR.
