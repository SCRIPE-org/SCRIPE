# Mandatory ID / Identifier Semantics Protocol — SCRIPE Contacts

The user's explicit concern is architectural, not a blanket demand to encrypt everything named `Id` or `PartyId`. A field name is not enough to determine its transport representation. **Inspect the actual type, origin, storage schema, public DTO, and consumer before changing it.** Current authoritative code and repo security rules trump older reports and generic examples.

## Field-by-field classification before implementation
For each Contacts-related API input/output field and affected entity, list:

| Inspect | Questions to answer |
|---|---|
| C# / TypeScript property | Exact name, type, nullability, owning aggregate/entity? |
| DB mapping | Primary key `Id`? Internal FK `PartyId`? Business/public string identifier? External integration ref? Subtype ID? Unique constraints? |
| Semantics | Internal database identity, canonical Party root reference, immutable domain reference, human-readable/business code, slug, lookup key, idempotency key, tenant identity, encrypted wire token, or privacy-sensitive value? |
| Boundary contract | Which controller + DTO exposes it? Is wire `id` encrypted, plain business string, masked, or not exposed? Is it required to be stable? |
| Existing converter | Which sanctioned `IIdEncryptionService` / typed mapper / API model binder handles it? Does it decrypt/validate exactly once? |
| Consumer | Where in frontend repository, picker, route, cache key or adjacent module is it used? Is it accidentally treated as subtype ID, raw GUID or physical FK? |
| Security proof | Authenticated tenant, PBAC, FLS, feature/quota; NotFound/malformed behavior; no ID enumeration. |

**Important illustrative distinctions — verify their presence in current code:**
1. `Party.Id` of type `Guid` as a database primary key may be stored as `Guid` and represented publicly as an encrypted opaque string. Internal `PartyPerson.PartyId`, `PartyOrganization.PartyId`, `ContactPoint.PartyId` **may** be `Guid` FKs in DB/Application; being named `PartyId` does **not** mean the DB itself stores ciphertext.
2. A genuinely separate business/external identifier **of type `string`**, even if named `PartyId`/`PartyCode`/`ExternalPartyId`, may deliberately remain a normal plain string according to its existing contract, uniqueness, privacy and access rules. Do **not** encrypt such identifiers automatically just because their name contains `Id`; do not change to `Guid` merely because a similarly named internal FK exists.
3. The encrypted canonical Party ID used in public Party create/read/lookup is a *wire representation* of internal root identity. `party.person` and `party.organization` generic lookup keys can return subtype IDs and are not interchangeable with the canonical Party root ID.
4. A token returned from a public API must not become an internal relational DB foreign key just because the frontend calls it `partyId`. Confirm a stable internal mapping/resolution architecture for cross-module long-lived references; do not redesign CRM in this closure.
5. Never decrypt in React, Domain entities, EF configurations or arbitrary repositories. Use established transport-boundary conversion and server-side access checks. Never re-encrypt an already encrypted string or serialize raw GUIDs by accident.
6. Verify key rotation/versioning/stability properties from **current source**; prior architecture examples differ on nonce/deterministic behavior. Do not assume identical encrypted strings are stable without a tested contract. Do not change the encryption primitive or rotate keys in this task.

## Mandatory matrix / regression tests
- Cover `Parties`, `People`, `Organizations`, `ContactPoints`, `PartyRoles`, `PartyRelationships` (both SourcePartyId/TargetPartyId and RelationshipId), safe Profile, typed Lookups and relevant DTOs, paginated results, update/delete routes.
- Include different **kinds** of IDs: DB root GUID, internal Party FK, subtype ID, existing string business code (if present), encrypted transport token, malformed token, foreign-tenant valid token, empty/nullable reference, idempotency header.
- Test HTTP input/output mapping, no accidental double encrypt/decrypt, no raw GUID/PII leakage, stable compatibility with actual existing clients, and expected authorized conversions.
- Where a supposed `string PartyId` cannot be found in source, report that fact; do not invent the field or force a rule.
- Report before/after evidence with concrete path+line+test, and mark unresolved cross-module or platform-wide concerns separately.
