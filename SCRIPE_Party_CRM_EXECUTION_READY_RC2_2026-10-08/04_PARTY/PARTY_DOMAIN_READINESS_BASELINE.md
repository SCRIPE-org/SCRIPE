# Party Kernel — CRM Critical-Path Domain Dossier (initial snapshot)

**State:** `AS_BUILT_CODE` + `TARGET_APPROVED` + `OPEN` (not release-certification).  
**Current owner:** PartyKernel, not CRM, HRMS, Venue or OrganizationCore.

## Business job

Maintain one durable, tenant-owned representation of a real person or organization, independent of whether that entity is currently a prospect, customer, employee, athlete, vendor, guardian, booker or payer. Consumers own contextual operations; Party owns stable identity facts, safely governed contact and relationship details. This model must work in SCRIPE HQ and any tenant, including business verticals other than sports.

## Actual current entities

| Entity | Observed source fields/semantics | Principal gap or unresolved target |
|---|---|---|
| `Party` | Nullable TenantId; Person/Organization Type; DisplayName; LinkedAdminId/LinkedUserId | Mutable Type; insufficient canonical lifecycle; actor link policy open |
| `PartyPerson` | PartyId, FirstName/LastName mandatory, DOB optional, IsMinor boolean | No atomic root; forced name split; youth field safety |
| `PartyOrganization` | PartyId, LegalName, TaxId optional | Incomplete jurisdictional identifier/address and legal/trading names |
| `ContactPoint` | PartyId, Email/Phone/Fax/Other type, raw Value, IsPrimary | No normalization/verification/usage policy; no general multiple-field resolver |
| `PartyRole` | PartyId, RoleType, ValidFrom/To | Global vs contextual role meaning and integrity unresolved |
| `PartyRelationship` | SourcePartyId, TargetPartyId, RelationshipType, ValidFrom/To | Cardinality, authority, relationships to organizations and Academy policy unresolved |
| `MergeCandidate` | Candidate pair, score, status, reason | Candidate row ≠ executed reconciliation; no production-safe merge contract demonstrated |

## Approved invariants to implement

- Exactly one `Party` and matching typed detail per successful Create Person/Create Organization action, in the same transaction.
- `Party.Type` and child `PartyId` immutable through ordinary update APIs; stable canonical PartyId remains cross-module reference.
- Progressive enrichment; no fabricated surname/IDs/verification just to satisfy technical schema. The founder endorsed user-entered full-name semantics during the prior name discussion, but detailed field-level schema remains open.
- SCRIPE HQ's ordinary parties owned by its internal tenant; provider control-plane entities remain separate.
- Contextual readiness is not global completeness. Examples: Party can exist without phone for a particular CRM discovery use case; a Venue booking cannot proceed without the business-required phone.

## Critical engineering gates before CRM migration/lead resolution

| Gate | Must prove | Why |
|---|---|---|
| P0 Party aggregate create/type integrity | Two-phase old API replaced/fenced, atomic typed create, DB constraints where appropriate, migration for old partial parent records | Stops phantom customer identities |
| P0 Tenant safety and cross-module lookup | Existing reader correct, newly added resolvers scoped by owning tenant and caller privilege | Prevents cross-tenant leakage |
| P0 Contact retrieval + normalization | A controlled contact model supports exact normalized phone/email, canonical source values, purpose/verification | Enables reliable lead capture, follow-ups and duplicate cues |
| P0 Identity candidate matching | Explicit statuses `NO_MATCH`, `ONE_CONFIDENT`, `AMBIGUOUS`, manual resolution; no auto-merge by name | Avoids wrong party association |
| P0 Existing merge candidate false success | Status-only `Merged` does not masquerade as real merge | Prevents irreversible inconsistencies |
| P0 Policy-aware authorization | Do not expose DOB, government ID, private phone broadly in convenience search | Protects PII and minors |
| P1 Rich profile name/address/identifier | Design approved with extension points, essential CRM fields available | Prevents patchwork identity schema |
| P1 Consumer contract tests | CRM, Venue, HRMS, Finance references are tenant scoped and no cross-module EF FK | Maintains modular decomposition |

## Design work still open — no assumed answer

- Entity naming schema for names (FullName, preferred display, aliases, scripts, variants).
- What constitutes a legal person or org; company trade/legal registration identifiers, country, issuer and type.
- ContactPoint model (person-owned vs organization-owned contact, contact-purpose, shared numbers, consent, verification and preferred route).
- Universal unique Party ID vs namespace-limited identifier uniqueness. Name/phone/email MUST NOT be globally hard unique by default.
- Search implementation strategy across providers; text normalization for Arabic/English including Arabic digits, transliteration and exact secure identifier lookup.
- Controlled remediation of duplicate or deleted parties referenced by immutable invoice/reservation history.
- StaffMember and Identity user linking/cardinality; HRMS-specific employment never migrates into Party.
- Roles, temporal party relationships, person-to-company contact affiliation, legal guardianship and account representatives.
- Contextual policy evaluator ownership, override model, versioning, performance and field-level messages.

## Negative scope

Party does **not** own CRM stage/pipeline, Finance money, HRMS employment, Venue reservation or platform subscriptions. Do not require every Party to possess an account, National ID, mobile number, CRM status, taxable organization or employee record.

## Test matrix (required later, not executed)

- Create parent+Person/Organization with induced failure: neither row persisted.
- Mutation attempt Person to Organization: server denies, persisted identity remains consistent.
- Existing orphan Party after migration: detected, reconciled with documented action; no silent role or cross-module loss.
- Tenant A exact ID / phone query cannot read Tenant B matches; SCRIPE HQ internal workspace does not bypass policy.
- Phone variants (Egyptian national format, E.164, Arabic digits) and shared family phone: matches possible, no incorrect automatic merge.
- Arabic/English diacritics, hamzas, spacing, normalization and honest fuzzy-ranking behavior: explainable candidate results and no unauthorized disclosure.
- Business required-data requests return actionable structured errors; bypassing the UI does not bypass the rule.
- Consent/purpose and sensitive fields authorization; no DOB/National ID in broad default lists.
- SQL Server/PostgreSQL/Oracle migration and index parity; deterministic paging; concurrency and retry tests.

## Implementation caution

Do not start a mass edit of all seven Party CRUD forms before target APIs and aggregate invariants are approved. Retain backwards-compatible reads or mapped transition endpoints while integrating the composite business workflows. The current `PartyKernel` UI is a generic administrative scaffold, not proof of feature-complete Customer 360.
