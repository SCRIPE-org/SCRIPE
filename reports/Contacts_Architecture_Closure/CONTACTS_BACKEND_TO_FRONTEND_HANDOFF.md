# PartyKernel Contacts Backend → Frontend Handoff

## Consume typed identity routes

New Person and Organization identity writes must use the typed atomic routes:

- Person: `POST /api/v1/Parties/people` with `fullName` required; optional `displayName`, `givenName`, `middleNames`, `familyName`.
- Organization: `POST /api/v1/Parties/organizations` with `legalName` required; optional `displayName`.
- Person requires an `Idempotency-Key`; Organization currently accepts it optionally. The frontend should provide a stable key for both and retain it unchanged for retries of the same logical create. Do not submit repeated creates with a new key after an ambiguous network timeout.
- Both return HTTP 201 with the canonical encrypted Party ID at `id`; pass that exact string into ContactPoint create and subsequent profile URLs.

Do not create a Party first and then call a second API to attach the Person/Organization subtype. The typed API persists root, subtype, and receipt atomically. Contact methods remain a separate Party-owned write; they are optional and do not make identity creation fail when absent.

## ContactPoint contract

Route: `POST /api/v1/contact-points`.

```json
{
  "partyId": "<encrypted-party-id-from-typed-create>",
  "type": "Phone",
  "value": "+12025550142",
  "isPrimary": false
}
```

Use `type: "Email"` for email. Header `Idempotency-Key` is optional today but should remain stable for an individual ContactPoint and its retries; without it, retries can create duplicates. Success returns `201 { "id": "<encrypted-contact-point-id>" }`. Detail route is `GET /api/v1/contact-points/{encryptedContactPointId}`. The response `partyId` is an encrypted canonical Party ID, not a raw UUID. Do not derive a new Party ID from a ContactPoint detail response when the original typed create result is already available.

The current frontend service already passes the typed create response `id` as `partyId` for Party and Venue quick-create flows. Preserve that behavior and ensure API DTOs remain strings end-to-end. The frontend's default per-call idempotency header is insufficient for replay after a new transport call; the repository/service should retain one key per logical create and supply it for retry.

## Permissions and errors

- Person create needs `parties.create` plus `party-people.create`.
- Organization create needs `parties.create` plus `party-organizations.create`.
- ContactPoint create/detail need `contact-points.create` / `contact-points.view`.
- Profile reads use `/api/v1/Parties/{id}/profile`, requiring `parties.view` and the matching subtype view permission.
- Tenant is derived from authentication. Never supply a tenant ID from frontend form data as authority.
- Treat API error envelopes as the source of truth: 400 validation/model binding, 401 authentication, 403 permission denial, 404 invalid/foreign IDs, 409 same idempotency key with a different request, 422 quota exhaustion, 5xx unexpected server failure. Show validation/quota errors; do not retry 409 with the same changed payload.
- Sensitive subtype facts remain behind their dedicated FLS/permission routes; the safe profile summary is not a replacement for contact permission checks.

## Party ID responses

All Party IDs and Party foreign keys are opaque strings at API boundaries. Person detail `partyId` and legacy `encryptedPartyId` now both contain the encrypted canonical token; Organization/Role/MergeCandidate details likewise return encrypted Party FK strings. PartyPerson, PartyOrganization, PartyRole, and MergeCandidate create/update request FKs must be encrypted. Raw GUIDs are rejected at those routes.

Party root `LinkedAdminId` / `LinkedUserId` are nullable opaque encrypted strings in create/update request and detail/list response contracts. The API controller decrypts them to internal GUIDs before dispatch; the backend preserves tenant-scoped Admin/User validation. Raw GUIDs are rejected. The frontend model already types these fields as strings but has no UI consumer; any external caller using raw GUIDs must migrate.

For a linked reference, send the token returned by the corresponding Admin/User API, for example:

```json
{
  "type": "Person",
  "displayName": "Mina",
  "linkedAdminId": "<encrypted-admin-id>",
  "linkedUserId": null
}
```

Malformed or raw-GUID reference values return the standard invalid-ID 404 response before mediator dispatch; values longer than 128 characters fail DTO validation with 400. Omit or send `null` for an unassigned reference. Party detail/list responses return encrypted strings for non-null references and `null` otherwise.

## Caller inventory and cutover

| Consumer | Current behavior | Required frontend follow-up |
|---|---|---|
| Party Directory frontend | Generic Party service still calls `POST /api/v1/Parties` for `{displayName,type}`. `PartyRepository` uses typed endpoints for supported complete payloads but retains a generic root-only fallback. | Migrate the generic form/service and remove the fallback. Use full entered Person name or distinct Organization LegalName/DisplayName, pass a stable key, and verify lookup/profile flows use encrypted canonical IDs. |
| Venue CustomerPicker | Uses typed Person/Organization endpoints and passes the returned ID to ContactPoint create. Person key generation is per action; Organization key is currently not passed. ContactPoint errors are caught before profile refetch. | Keep typed flow; supply stable keys to Person and Organization, retain keys across retries, and surface ContactPoint failure/recovery instead of presenting partial save as complete. |
| Other backend callers | Repository-wide backend source search found no internal HTTP caller of the legacy create route. External/API consumers have not been measured. | Continue monitoring external usage and retain the P1 deprecation window before route retirement. |

No frontend/Venue files were edited in this closure. The legacy root-only endpoint is an explicit platform invariant blocker until caller migration and a separate gated retirement release.

## Suggested frontend acceptance

1. Create a one-token Arabic Person; verify returned `id` is opaque and profile shows exact `fullName`/default displayName.
2. Create Organization with distinct legal/display values; verify both remain distinct.
3. Add phone and email using encrypted Party ID. Simulate a timeout and retry with the same idempotency key; verify one row and same ID.
4. Load profile and contact detail with view permissions; verify no raw GUID is rendered/consumed.
5. Exercise 401/403, invalid token 404, idempotency payload conflict 409, and quota 422 messages.
6. Confirm no new caller persists a root Party through legacy `POST /api/v1/Parties`.

## Backend security continuation — 2026-10-12

- Lookup `id` remains an encrypted opaque string. A lookup row with no Person name or Organization legal name now returns a generic safe `displayName` (`Unnamed person` or `Unnamed organization`); do not treat labels as identifiers or parse UUID-like text from them.
- Party Person/Organization/Relationship/Role/MergeCandidate/Party create and update commands now use fail-closed FLS enforcement. A field restriction on the command's resource rejects the whole create/update request, including default-valued fields. On typed Organization creation the FLS resource is `party-organizations`, matching that endpoint's explicit resource metadata. Existing update APIs remain full replacements; clients that receive FLS 403 should not silently retry after dropping values unless the user has permission for that full write.
- Verification: current PartyKernel Application tests passed 370/370; current-source PartyKernel HTTP/API integration slice passed 21/21. The full backend test suite remains red for unrelated Core/Entitlements/API integration failures, and Docker-dependent integration setup is unavailable. No frontend code was changed.
