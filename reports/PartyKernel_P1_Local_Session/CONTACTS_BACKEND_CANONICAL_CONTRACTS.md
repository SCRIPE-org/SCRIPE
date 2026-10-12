# Contacts / Party backend canonical contracts

**Source/runtime baseline:** local backend source and checked-in tests on branch `codex/partykernel-p1-atomic-identity-2026-10-08`, HEAD `0ea3dc0a22797933695b0610e82642788c1adc68`. Authenticated real HTTP verification was completed on dedicated local PostgreSQL `SCRIPE_PARTY_E2E_20261011_RUN2`; details and limits are recorded in `CONTACTS_LOCAL_DB_PREFLIGHT_AND_MIGRATION_EVIDENCE.md` and `CONTACTS_REAL_API_E2E_RESULTS.md`. No remote Git operations or frontend edits were performed. This contract is not CRM readiness approval.

## Status vocabulary

- **IMPLEMENTED_TESTED** — backend code and named local tests cover the contract.
- **CODE_ONLY** — implementation is present; the listed runtime or cross-system evidence is absent.
- **REQUIRES_MIGRATION** — code expects additive schema that is generated but must be deployed before relying on the feature.
- **BLOCKED** — no supported contract exists; callers must not infer one.

## Canonical write contracts

### Person — IMPLEMENTED_TESTED

`POST /api/v1/Parties/people` accepts `CreatePersonRequest` and `Idempotency-Key` (required, 1–200 characters).

```json
{
  "fullName": "مريم عبد النور",
  "displayName": "Mariam Abdel Nour",
  "givenName": null,
  "middleNames": null,
  "familyName": null
}
```

`fullName` is preserved as entered; optional structured fields are never inferred. Omitted/blank `displayName` defaults to the entered full name. The returned `id` is the encrypted canonical Party ID:

```json
{
  "id": "<encrypted-party-id>",
  "type": "Person",
  "displayName": "Mariam Abdel Nour",
  "fullName": "مريم عبد النور",
  "givenName": null,
  "middleNames": null,
  "familyName": null
}
```

The root, exactly one Person subtype, idempotency receipt and quota reservation are persisted by the same scoped PartyKernel DbContext / specialized unit of work. A repeated key with the same effective payload replays the same encrypted Party ID; reusing the key with a different payload returns `409 ENTITY_ALREADY_EXISTS`. ContactPoint creation is outside this transaction and must be shown as a separate save/recovery step.

Authorization requires authentication, `parties.create`, `party-people.create`, a non-empty server-resolved tenant, `PartyKernel.Enabled`, and available `PartyKernel.Parties.MaxPerTenant` quota. Tenant ID is not accepted from the body.

### Organization — REQUIRES_MIGRATION for durable retry; otherwise IMPLEMENTED_TESTED

`POST /api/v1/Parties/organizations` accepts:

```json
{
  "legalName": "شركة النور الرياضية ذ.م.م.",
  "displayName": "Al Nour Sports"
}
```

`legalName` remains the legal identity; `displayName` is the user-facing identity and defaults from legal name when omitted. Success returns `201` with encrypted Party `id`, `type: "Organization"`, `displayName`, and exact `legalName`.

Authorization requires authentication, `parties.create`, `party-organizations.create`, tenant context, `PartyKernel.Enabled`, and quota. `Idempotency-Key` is optional only for compatibility. When supplied, it is bounded to 200 characters and the durable tenant-scoped receipt is written with Party, Organization profile, and quota reservation. Same key/same payload replays; same key/different payload returns `409 ENTITY_ALREADY_EXISTS`. Callers should send a stable key, but must not rely on server replay until the generated receipt migration is applied to their database.

### Legacy root create — CODE_ONLY compatibility exception

`POST /api/v1/Parties` remains live for old clients and accepts the legacy generic Party body. It can still persist a root without a typed profile. Do not use it for any new Person or Organization write and do not describe the system-wide identity invariant as closed. No automatic coercion is safe because an old `displayName` does not supply an Organization legal name or full Person create intent.

## Read and lookup contracts

### Safe profile — IMPLEMENTED_TESTED

`GET /api/v1/Parties/{encryptedPartyId}/profile` requires authentication, `parties.view`, tenant context and the matching subtype permission (`party-people.view` or `party-organizations.view`). It returns a safe typed projection:

```json
{
  "id": "<encrypted-party-id>",
  "type": "Person",
  "displayName": "Mariam Abdel Nour",
  "fullName": "مريم عبد النور",
  "legalName": null
}
```

For an Organization, `fullName` is null and `legalName` contains its legal name. DOB, minor status, TaxId, contacts, linked IDs and subtype database IDs are omitted. Restricted identity-name fields fail closed for the lookup; profile read masks restricted fields and does not echo an identical restricted name via `displayName`. Cross-tenant/missing identities use NotFound semantics.

### Typed identity selectors — IMPLEMENTED_TESTED; no contact-channel search

- `GET /api/v1/Parties/people/lookup?page=1&pageSize=20&search=...` requires `parties.view` + `party-people.view`.
- `GET /api/v1/Parties/organizations/lookup?page=1&pageSize=20&search=...` requires `parties.view` + `party-organizations.view`.

Both return bounded `PagedResult<PartyContactLookupResponse>` pages. `id` is the encrypted canonical Party ID, not a Person/Organization row ID. Projection fields are `id`, `type`, `displayName`, `fullName`, `legalName`. Search matches only authorized name fields in the authenticated tenant and fails closed when relevant root/profile names are FLS-restricted. Page size is capped at 100. There is no search over `ContactPoint.Value`, email, or phone; no fuzzy matching/global search was added.

The shared entity lookup keys `party.person` and `party.organization` identify subtype rows and are **not** canonical Party IDs. Do not store them as Party references.

## Relationships

The supported stored relationship enum is exactly `Guardian` and `EmergencyContact`. `Representative` and company affiliation have no PartyKernel persisted contract; the frontend's former Representative default must be removed/disabled by its owner before sending relationship writes.

Routes use the current slugged controller route `/api/v1/party-relationships`. Relationship source/target request fields are encrypted canonical Party IDs; the controller decrypts them at the boundary. Detail/list responses return encrypted relationship IDs and encrypted canonical source/target Party IDs. Create requires `party-relationships.create`; read requires `.view`; update `.update`; delete `.delete`. Handlers require a tenant, and verify the relationship and both endpoint parties belong to that same tenant. Missing/cross-tenant rows return NotFound. Invalid enum values are rejected; don't send integer `2` or string `Representative`.

This models only Guardian/EmergencyContact. CRM representative, employer/company affiliation and lifecycle are **BLOCKED** pending a CRM-owned relationship decision; do not overload these existing types.

## IDs, retry and tenant semantics

Party API IDs are authenticated AES-GCM URL-safe Base64 tokens. The current configured key deterministically produces the same token for the same GUID, but tokens are not tenant-bound and are not physical cross-module foreign keys. Authorization always re-resolves the token in the server-derived tenant. The configured key is not versioned in the token and changing it invalidates existing references unless a key-rotation strategy is added. CRM may treat the encrypted string as a logical reference only while key stability and API authorization are maintained; never substitute raw database GUIDs.

For Person creates, preserve one idempotency key across retries of the same user action and payload. A new user action gets a new key; same-name people are allowed. Organization callers should also preserve one key, but backend replay is deployment-gated on the receipt migration. A changed payload with a prior key is a conflict, not a retry.

## Errors

The API error envelope is `{ "statusCode": number, "errorCode": string, "message": string, "errors": [...] }` where applicable. Branch on HTTP status and `errorCode`, never localized message text.

| Status | Contract cases |
|---|---|
| 400 | Binding/request-shape validation where MVC returns model errors |
| 401 | Missing authentication or effective tenant context |
| 403 | Missing permission, disabled feature, or FLS refusal |
| 404 | Invalid encrypted token, absent identity, or cross-tenant identity |
| 409 | Idempotency key reused with a different payload |
| 422 | Fluent validation or quota capacity/concurrent last-slot rejection |
| 500 | Unexpected persistence/system failure; retry only with the original stable key |

## Database / deployment status

The local accepted `ADR-PARTY-PERSON-FULL-NAME-STORAGE.md` selects additive Option A: add FullName and optional Given/Middle/Family columns on PartyPerson, keep Party.DisplayName separate/editable, and make legacy FirstName/LastName nullable without copying, splitting, defaulting or rewriting existing data. The physical FullName is nullable to tolerate historical rows; the create API requires nonblank FullName. Person-name and existing Person receipt migrations are generated for all three providers (`20261009032538_AddPartyPersonCanonicalNameAndCreateReceipt` SQL Server; corresponding `20261009032619` PostgreSQL and `20261009032559` Oracle). Person receipt linkage and tenant quota tables are also additive migration entries. Organization durable idempotency adds a separate receipt table with hashes and Party ID (no request PII) in migrations `20261010170537` SQL Server, `20261010170555` PostgreSQL, and `20261010170545` Oracle. No historical name backfill was run. PostgreSQL Identity, Entitlements and PartyKernel migrations, including Organization receipt, are applied and directly verified on `SCRIPE_PARTY_E2E_20261011_RUN2`; EF reports no pending PartyKernel model changes. SQL Server and Oracle are NOT RUN. See the migration evidence document before relying on runtime behavior.

No `scripe db status` output is used as evidence because the CLI parser reported inconsistent migration counts. The sanctioned `scripe db update` command was run against only the dedicated local test database; direct PostgreSQL migration-history evidence is in `CONTACTS_LOCAL_DB_PREFLIGHT_AND_MIGRATION_EVIDENCE.md`. No shared or production database was accessed. SQL Server and Oracle runtime parity remains NOT RUN.

## Test evidence and unresolved integration gates

Source/tests include `CreateOrganizationRelationalAtomicityTests`, Party application tests, `PartyIdentityAuthorizationHttpTests`, `PartyContactLookupRelationalTests`, `PartyProfileSecurityTests`, `PartyRelationshipMappingRuleTests`, and selector provider tests. The current command/evidence matrix is in `CONTACTS_REAL_API_E2E_RESULTS.md`. The PartyKernel application suite passed 335/335; the PartyKernel API integration filter passed 17/17; real authenticated PostgreSQL HTTP verified atomic typed creation, retry/conflict, concurrent idempotency, one-slot quota concurrency, profile FLS, permissions, lookup, cross-tenant NotFound and immutable identity rejection. The legacy generic route was also confirmed to create a root without a subtype. SQL Server, Oracle and browser journeys remain NOT_RUN; CRM-ready acceptance is not claimed.

The legacy create route remains a root-only path. Known Party Directory and Venue caller cutover is documented in `PARTY_LEGACY_CREATE_CALLER_MATRIX.md`; no frontend files were changed. The frontend owner must migrate live generic writes, retain idempotency keys across retries, stop sending unsupported `Representative`, and display ContactPoint partial-save outcomes honestly. Unknown external API consumers require usage measurement and a deprecation window before legacy route retirement.

## Antigravity next steps

1. For every new Person/Organization, call the typed create endpoint; never create through generic `POST /api/v1/Parties`.
2. Keep the Person `Idempotency-Key` stable over retries of one action. Add the same behavior to Organization clients, but gate replay expectations on provider migration deployment.
3. Use the typed lookup endpoints and persist only their encrypted canonical Party IDs. Do not use `party.person` / `party.organization` lookup row IDs.
4. Use the safe profile route for preview. Keep contact values and sensitive Person/Organization facts out of selectors.
5. Do not send `Representative` or infer company affiliation from current Guardian/EmergencyContact APIs.
6. Treat ContactPoint persistence as a separate action with a visible retry/recovery state.
7. Migrate the Party Directory's generic create path; keep the legacy route until known and external callers have a measured cutover plan.
8. Before CRM uses Organization idempotency, confirm the additive receipt migrations are applied and tested on PostgreSQL, SQL Server, and Oracle independently.
