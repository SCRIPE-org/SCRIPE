# PartyKernel backend contracts verified (local P1 handoff)

Verified from the local API controllers, command/query handlers, DTOs, permission providers, and SQLite/API tests on branch `codex/partykernel-p1-atomic-identity-2026-10-08`.

## Typed create

### Person

`POST /api/v1/Parties/people` requires authentication, `parties.create`, `party-people.create`, an authenticated tenant context, the `PartyKernel.Enabled` feature, available `PartyKernel.Parties.MaxPerTenant` quota, and `Idempotency-Key` (1–200 characters).

```json
{
  "fullName": "مريم عبد النور",
  "displayName": "Mariam Abdel Nour",
  "givenName": null,
  "middleNames": null,
  "familyName": null
}
```

The exact entered FullName is stored; optional structured fields remain optional and are not split or inferred. Success is `201 Created` with an encrypted canonical Party `id`, `type: "Person"`, `displayName`, `fullName`, and optional structured names. Same key + same canonical payload replays the same ID. Same key + different payload returns `409` (`ENTITY_ALREADY_EXISTS`).

### Organization

`POST /api/v1/Parties/organizations` requires authentication, `parties.create`, `party-organizations.create`, tenant context, feature and quota gates. `Idempotency-Key` is optional during compatibility transition; new callers should send a stable 1–200 character key. When present, it is stored in a tenant-scoped receipt in the same transaction as Party, Organization profile and quota reservation.

```json
{
  "legalName": "شركة النور الرياضية ذ.م.م.",
  "displayName": "Al Nour Sports"
}
```

Success is `201 Created` with encrypted canonical Party `id`, `type: "Organization"`, the supplied/defaulted `displayName`, and the exact `legalName`. Legal identity and user-facing display identity remain separate. Repeating the same key and effective payload replays the encrypted Party ID; reusing the key with a different payload returns `409 ENTITY_ALREADY_EXISTS`. Requests without a key retain legacy behavior and do not have replay protection.

## Safe read and selector

- `GET /api/v1/Parties/{encryptedPartyId}/profile` requires `parties.view` plus the matching `party-people.view` or `party-organizations.view` permission and valid tenant context. It returns the encrypted canonical Party ID, type, display name, and only the typed `fullName` or `legalName` projection. DOB, minor status, tax identifiers, contact data, and raw linked-account IDs are omitted. FLS-restricted names are masked without leaking them through an identical display-name alias.
- `GET /api/v1/Parties/people/lookup?page=1&pageSize=20&search=...` requires `parties.view` + `party-people.view`.
- `GET /api/v1/Parties/organizations/lookup?page=1&pageSize=20&search=...` requires `parties.view` + `party-organizations.view`.
- Lookup response is a `PagedResult` with `{ id, type, displayName, fullName, legalName }`; `id` is the encrypted canonical Party ID. Person selector omits DOB/minor status; Organization selector omits TaxId. Page size is capped at 100, search is capped at 300 characters, and the application rejects invalid paging/type.
- Tenant is taken only from `ICurrentUser.TenantId`. Missing/empty tenant returns `401 AUTH_NOT_AUTHENTICATED`. The SQL/EF query also explicitly requires non-deleted and active Party and subtype, matching Party type, and both root and subtype `TenantId` equal to that tenant. Cross-tenant and orphan/mismatched rows are not returned. Search is a bounded substring query over display/canonical/optional structured names, with case behavior following the configured database collation; this is a lightweight Party-owned selector, not CRM fuzzy/global search.
- Generic shared entity lookup keys `party.person` and `party.organization` remain subtype-reference contracts (subtype IDs). They are not canonical Party selector IDs; CRM/consumer code must use the typed Party lookup routes above.
- Name lookup fails closed before querying if relevant Party root/profile name fields are restricted by FLS; masking after the query alone could leak matching IDs or counts. No email/phone/ContactPoint value search exists.

## Relationship compatibility

Supported relationship types are only `Guardian` and `EmergencyContact`. `Representative` and company affiliation are not persisted contracts. HTTP relationship input/output uses encrypted canonical Party IDs for source/target, and tenant-scoped handlers verify the relationship and both Parties belong to the current tenant. Actual route is `/api/v1/party-relationships`. Do not send enum value `2` or frontend-only `Representative`.

## Error mapping

The host maps Result errors as: `400` request/model-binding validation where applicable; `401` unauthenticated or missing tenant; `403` permission/feature refusal; `404` invalid, absent, or foreign-tenant identity; `409` idempotency payload conflict; `422` request validation or quota exhaustion; `500` unexpected persistence/system failure. Branch on HTTP status and stable `errorCode`, not localized message text.

## Atomicity, name schema and compatibility

- Person root, profile, idempotency receipt, and quota reservation use the same scoped PartyKernel DbContext and the specialized unit-of-work save transaction. Organization root, profile, optional idempotency receipt, and quota reservation use that same scoped context and save mechanism.
- The only new schema is an additive Organization create-receipt table; it stores hashes and Party IDs, not request PII. Existing FullName columns and migrations remain as they are; legacy FirstName/LastName have not been backfilled or fabricated. See `ADR-PARTY-PERSON-FULL-NAME-STORAGE.md` and `PARTY_SCHEMA_APPROVAL_REQUESTS.md`.
- Legacy `POST /api/v1/Parties` remains compatible and can still create a root-only Party. System-wide typed identity invariant is therefore not closed until caller cutover and a separately approved deprecation/retirement transition.
- See `PARTY_LEGACY_CREATE_CALLER_MATRIX.md` for known caller contract and staged cutover.
