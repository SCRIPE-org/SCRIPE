# ContactPoint Canonical ID and API Contract

## ID semantics

| Value | Wire contract | Internal contract |
|---|---|---|
| Party root ID | Opaque encrypted string from Party create/profile/lookup | `Guid` primary key |
| ContactPoint ID | Opaque encrypted string from ContactPoint create/list/detail | `Guid` primary key |
| ContactPoint `partyId` request | Required opaque encrypted Party ID | Controller decrypts once, command/entity receives `Guid` FK |
| ContactPoint detail/list `partyId` | Opaque encrypted Party ID | Mapping uses `IIdEncryptionService` / `SecureIdMapper` |
| `Idempotency-Key` | Opaque client key, stable across retries of one logical request | Only SHA-256 key/request hashes are stored in the tenant receipt; the key itself and contact value are not stored in the receipt |

Raw GUID body values are rejected at the ContactPoint API boundary as 404 `ENTITY_INVALID_ID`; they are never forwarded to the mediator. Cross-tenant parent IDs resolve through tenant-scoped queries and return NotFound when a caller has the route permission. Detail route permission can stop the request earlier with 403.

The same opaque Party ID contract now applies to PartyPerson, PartyOrganization, PartyRole, and MergeCandidate Party foreign keys. Their detail DTOs return encrypted FK values. Existing Person `partyId` and `encryptedPartyId` fields both carry the encrypted canonical ID; `partyId` is nullable for the existing FLS restriction behavior. Legacy consumers that treated those detail values as raw GUIDs must migrate.

## Create and read routes

### Person

`POST /api/v1/Parties/people`

Headers:

```http
Authorization: Bearer <access-token>
Idempotency-Key: <stable-key-for-this-create-and-its-retries>
```

Request:

```json
{
  "fullName": "ليان",
  "displayName": "ليان",
  "givenName": null,
  "middleNames": null,
  "familyName": null
}
```

`fullName` is required and preserved as entered. Structured name parts are optional and never inferred. `displayName` is a separate optional identity label and defaults to `fullName`.

Success: HTTP 201, canonical opaque Party ID:

```json
{
  "id": "<encrypted-party-id>",
  "type": "Person",
  "displayName": "ليان",
  "fullName": "ليان",
  "givenName": null,
  "middleNames": null,
  "familyName": null
}
```

Safe profile read: `GET /api/v1/Parties/{encryptedPartyId}/profile`. It returns encrypted `id`, `type`, permitted `displayName`, `fullName` or `legalName`; sensitive Person/Organization facts remain on their dedicated permission/FLS routes.

### Organization

`POST /api/v1/Parties/organizations`

Use the same authorization header as Person. `Idempotency-Key` is optional for Organization at the current API boundary, but clients should supply and retain it across retries. Request:

```json
{
  "legalName": "Northstar Sports LLC",
  "displayName": "Northstar"
}
```

`legalName` is the legal fact. Optional `displayName` is the Party identity label and defaults to `legalName`; the values remain distinct when supplied separately.

Success: HTTP 201:

```json
{
  "id": "<encrypted-party-id>",
  "type": "Organization",
  "displayName": "Northstar",
  "legalName": "Northstar Sports LLC"
}
```

### ContactPoint

`POST /api/v1/contact-points`

```http
Authorization: Bearer <access-token>
Idempotency-Key: <same-key-for-retries-of-this-contact-create>
```

```json
{
  "partyId": "<encrypted-party-id>",
  "type": "Email",
  "value": "person@example.invalid",
  "isPrimary": false
}
```

Use `type: "Phone"` with an entered phone value for phone records. `partyId` must be the canonical encrypted Party string returned by the Party API; do not send a database GUID. Success: HTTP 201 `{ "id": "<encrypted-contact-point-id>" }`. Readback: `GET /api/v1/contact-points/{encryptedContactPointId}` returns encrypted `id` and `partyId` plus the authorized ContactPoint projection.

## Authorization, tenant, validation, and retry behavior

- All routes require bearer authentication; tenant comes from authenticated server context, never the request body.
- Person create requires `parties.create` **and** `party-people.create`; Person profile additionally checks `parties.view` and `party-people.view`.
- Organization create requires `parties.create` **and** `party-organizations.create`; profile checks the corresponding view permissions.
- ContactPoint create/read/update/delete require `contact-points.create/view/update/delete`; the controller declares FLS resource `contact-points` and applies the per-user rate limit.
- Invalid/malformed/raw GUID Party IDs return a NotFound-style `ENTITY_INVALID_ID`, avoiding a raw-ID existence oracle. Tenant-filtered missing/foreign IDs return NotFound when the caller is authorized to reach the handler.
- Reusing a key with the same tenant and same canonical request replays the original encrypted result. Reusing it with a different payload returns HTTP 409 `ALREADY_EXISTS`. Keep the key stable across network retries; generate a new one only for a new logical create.
- Person create requires a non-empty idempotency key. Organization and ContactPoint currently allow omission; without a key, retry deduplication is not provided for that request.
- Model validation returns the API's standard validation response. Authentication is 401; permission denial is 403; quota exhaustion is 422 `QUOTA_EXCEEDED`; unexpected infrastructure failure is handled by the global exception behavior.
- ContactPoint has no product quota today. Person/Organization use `PartyKernel.Enabled` and `PartyKernel.Parties.MaxPerTenant`.

## Transaction, storage, and migration

The CreatePerson/CreateOrganization handlers stage root, exactly one matching subtype, idempotency receipt, and quota usage through repositories sharing one scoped `PartyKernelDbContext`. One `SaveChangesAsync` runs inside EF Core's relational transaction. Any FK/unique/child failure rolls all staged rows and quota usage back. SQLite failure-injection tests verify this for Person and Organization. PostgreSQL authenticated HTTP exercised a successful Person create/retry and profile read.

ContactPoint create stages the ContactPoint and, when a key is provided, the tenant receipt in one `SaveChangesAsync` on the same context. A database unique index on `(tenant_id, key_hash)` is the concurrency arbiter. PostgreSQL migration `20261012084923_AddContactPointCreateReceipt` adds only the receipt table, unique indexes, and same-module FK; it was applied to local RUN2. SQL Server and Oracle have corresponding additive generated migrations and model snapshots. No ContactPoint facts are rewritten and no provider-specific SQL was introduced.

The separate Person name migration changes historical `FirstName`/`LastName` columns from required to nullable and adds nullable `FullName` (300), `GivenName` (150), `MiddleNames` (300), and `FamilyName` (150). It runs no data update: existing first/last values remain untouched; historical `FullName` and new structured parts remain null until an explicit user edit. New Person create requires nonblank `FullName` and stores it exactly; optional structured parts are never split or inferred. `Party.DisplayName` stays a separate editable identity field and defaults from entered full name only at create. Oracle empty-string behavior is why blank optional structured names normalize to null, not a fabricated field value. The name migration's `Down()` deliberately throws rather than discard entered names or synthesize old fields; application rollback must retain the expanded schema. This ContactPoint receipt migration does not alter name fields.

## Remaining legacy boundary

`POST /api/v1/Parties` still accepts the legacy `{displayName,type}` contract and can create a root-only Party. It remains for P1 consumer compatibility, so the whole-system typed identity invariant is still open. The Venue and Party Frontend cutover contract is in [CONTACTS_BACKEND_TO_FRONTEND_HANDOFF.md](CONTACTS_BACKEND_TO_FRONTEND_HANDOFF.md). Do not retire the legacy route until every caller has moved to the typed Person/Organization route and integration coverage confirms no root-only success.

## Lookup ID label hardening — 2026-10-12

`GET /api/v1/entity-lookup/{entityTypeKey}` and its resolve route return `EntityLookupItemResponse.Id` as an encrypted token. The controller encrypts the primary key at the wire boundary. Party Person and Organization providers previously repeated the raw subtype GUID in `DisplayName` when all name fields were blank, which bypassed the encrypted-ID property while leaving the response `Id` encrypted. The providers now return generic unnamed labels instead. Picker clients must always submit the `Id` token and must never infer identity from `DisplayName`.

PartyKernel create/update writes now enforce FLS with `IBlanketRestrictedWrite` because their request shapes are full replacement commands. A configured restriction denies the entire write, including intentional null/false/default values. Typed Organization create resolves restrictions against `party-organizations` to match the endpoint's `ResourceAttribute`; legacy subtype routes retain their controller-inferred resource keys.

## Field-by-field identifier semantics

| Field / surface | Internal meaning and storage | HTTP representation and conversion |
|---|---|---|
| `Party.Id`; Person/Organization/ContactPoint/Role/Relationship/MergeCandidate `Id` | Primary entity keys are `Guid`; subtype rows have their own `Guid` plus immutable/canonical Party FK as modeled. | Opaque encrypted `string` in detail/list/create results. Each mapping rule calls `IIdEncryptionService.Encrypt`. Route IDs are strings, decrypted with `TryDecrypt`; malformed, empty, or raw GUID tokens fail closed. |
| Child `PartyId` values; Relationship `SourcePartyId`/`TargetPartyId`; MergeCandidate `PrimaryPartyId`/`DuplicatePartyId` | Same-module/internal relational FKs are `Guid`, not business identifiers. | Request DTOs use encrypted string tokens; the relevant controller decrypts once before dispatch. Child response mappings encrypt Party FK fields. |
| `Party.LinkedAdminId` / `LinkedUserId` | Nullable cross-module reference GUIDs held by Party; existing tenant-scoped Admin/User readers retain validation. | Nullable encrypted strings on create/update/detail/list contracts. `PartiesController` converts at boundary; `PartyMappingRule` encrypts output. |
| `EntityLookupItem.Id` | In-process `Guid` identity from the owning provider. | `EntityLookupController.ToResponse` encrypts it. `DisplayName` is descriptive only; Party providers no longer embed a raw GUID in unnamed labels. |
| `TenantId` | Tenant ownership GUID on entities and authenticated user context. Repository filters and handlers use it for isolation. | Not accepted as tenant authority in Party create/update DTOs. It is not exposed in ordinary Party profiles/list projections. |
| `Idempotency-Key`, `EntityTypeKey`, `Type`, contact value, TaxId, name | Request token, lookup discriminant, enum, or business data; not an internal PK/FK by type or semantics. Idempotency keys are hashed before receipt persistence. | Remain strings/enums/business values according to their endpoint contracts. Do not encrypt them as if they were entity IDs. |
| `RowVersion` | Optimistic concurrency token (`byte[]`), not an identifier. | Transported as the API concurrency token; never passed through ID encryption/decryption. |
| Party identity audit | Tenant-scoped aggregate counts only; reader disables query filters only to detect ownership/type mismatches and reapplies authenticated tenant predicates explicitly. | Response contains counts and no entity IDs/names/contact data. |

Source path anchors: `PartyKernel.Application/Mapping/*MappingRule.cs`, `Host/API/Controllers/PartyKernel/*Controller.cs`, `Host/API/Controllers/CustomFields/EntityLookupController.cs`, and `PartyKernel.Infrastructure/Persistence/PartyIdentityAuditReader.cs`. Primary keys were classified from domain entity/property declarations and foreign-key configuration, not from `Id`/`PartyId` property names alone. Independent strings such as idempotency tokens, entity type keys, TaxId, email, and phone retain their business semantics.
