# Contacts Frontend local test handoff

Contract authored 2026-10-11; runtime reverified 2026-10-12. Backend state is local and uncommitted. Real API checks use the dedicated local PostgreSQL database `SCRIPE_PARTY_E2E_20261011_RUN2`.

## Verified backend contract

Base URL: `http://127.0.0.1:5179`. The API currently runs on this loopback address with all 19 configured module connections overridden in-process to RUN2 and startup seeding disabled. The `.env.local` default still points at the shared development DB; use the pinned launcher and never target `SCRIPE_SHARED`.

### Create Person

`POST /api/v1/Parties/people`

Required headers for an authenticated mutation:

- `Idempotency-Key`: required for Person and stable across retries of the same request (1–200 characters); optional but recommended for Organization retry replay.
- `X-Request-Timestamp`: Unix epoch milliseconds.
- `X-Request-Nonce`: a fresh UUID for each HTTP attempt, including retries.

Example request:

```json
{
  "fullName": "ليلى",
  "displayName": "ليلى",
  "givenName": null,
  "middleNames": null,
  "familyName": null
}
```

`fullName` is the entered full name. Do not split a one-token or Arabic name automatically. `displayName` is optional and defaults to `fullName`; optional structured name fields are accepted without inventing values.

Successful response is `201 Created` with an encrypted canonical Party ID:

```json
{
  "id": "<encrypted-party-id>",
  "type": "Person",
  "displayName": "ليلى",
  "fullName": "ليلى",
  "givenName": null,
  "middleNames": null,
  "familyName": null
}
```

### Create Organization

`POST /api/v1/Parties/organizations`, with the same three headers.

```json
{
  "legalName": "Acme Legal Holdings LLC",
  "displayName": "Acme Sports"
}
```

Successful response is `201 Created`:

```json
{
  "id": "<encrypted-party-id>",
  "type": "Organization",
  "displayName": "Acme Sports",
  "legalName": "Acme Legal Holdings LLC"
}
```

Legal and display names are distinct fields. Both new create paths persist the Party root and exactly one matching profile with a single relational save transaction and idempotency receipt.

### Read and safe lookup

- Profile: `GET /api/v1/Parties/{encryptedPartyId}/profile`.
- Person lookup: `GET /api/v1/Parties/people/lookup?page=1&pageSize=20&search=...`.
- Organization lookup: `GET /api/v1/Parties/organizations/lookup?page=1&pageSize=20&search=...`.

The lookup contract is tenant-scoped and returns encrypted canonical Party IDs with only selection-safe identity fields. Name lookup fails closed when required display/name fields are restricted by FLS. The profile projection masks restricted names, including a duplicated Party display name that equals restricted Person FullName.

## Error and authorization behavior

- `401`: no valid authenticated admin context.
- `403`: missing required Party and subtype permissions; FLS-restricted name lookup also returns 403.
- `404`: missing or cross-tenant Party/profile IDs return the same tenant-scoped not-found behavior.
- `409`: idempotency key reused with a changed payload; attempted Party type change; attempted child `PartyId` reassignment.
- Validation and quota failures use the standard API error envelope. Five concurrent creates against a quota of one yielded exactly one success and four rejections.
- Authenticated mutations require timestamp/nonce replay headers. The timestamp is milliseconds, not seconds. Each retry must use a new nonce while reusing the same idempotency key and payload.

Permissions are server-side. Person create requires `parties.create` and `party-people.create`; Organization create requires `parties.create` and `party-organizations.create`. Profile and lookup also require the corresponding view permissions. Tenant ID is taken from the authenticated tenant role/token context; it is not accepted as request-body authority.

Current RUN2 Entitlements overrides (read-only check 2026-10-12) enable `PartyKernel.Access` and `PartyKernel.Enabled` for both E2E tenants. `PartyKernel.Parties.MaxPerTenant` is 500 for Tenant A (31 used, 469 remaining) and 1 for Tenant B (1 used, exhausted). Do not use Tenant B for additional creates. Values resolve by tenant override, active subscription edition, then feature default. Authenticated mutations require `X-Request-Timestamp` in Unix epoch milliseconds and a fresh UUID `X-Request-Nonce` per HTTP attempt; retries must retain the same idempotency key and payload while generating a fresh timestamp and nonce.

## Legacy caller cutover

Legacy `POST /api/v1/Parties` remains available for compatibility. Real HTTP verification confirmed that `{ "type": "Person", "displayName": "…" }` still returns 201 while creating no Person profile; subsequent typed profile GET returns 404. This is the one known orphan in RUN2 and proves the system-wide invariant is not closed while old callers remain.

Antigravity / Party Frontend next steps:

1. Replace typed Person/Organization writes to generic `POST /api/v1/Parties` with the atomic endpoints above. Preserve display-name fields and send stable idempotency keys plus fresh replay headers.
2. Venue Quick Create already uses the atomic typed Person/Organization endpoints. It still needs an always-present, retry-stable idempotency key for Person (today it is omitted when `crypto.randomUUID` is unavailable and generated anew per method call), and an Organization idempotency key. Its phone ContactPoint write is separate and its current catch is non-blocking; show a recoverable partial-save state. Keep Venue business data out of this backend handoff.
3. Party Directory `PartyService.create(data)` still posts to generic `POST /api/v1/Parties`; migrate that path and remove the generic repository fallback after callers move. Add a caller inventory check showing active new Person/Organization UI paths use typed routes.
4. Venue search currently uses the generic Parties list; switch it to the typed safe lookup routes in P2 so selectors persist encrypted canonical Party IDs and receive the field-safe projection.
5. Run real browser journeys for Arabic/English/one-token names, retry and changed-payload conflict, profile FLS, safe lookup, cross-tenant not-found, quota exhaustion, and validation/error display. Record whether any ContactPoint save succeeds separately from identity creation; do not describe the two requests as atomic.
6. Keep the generic route during P1/P2 consumer cutover. Retire or harden it only after every caller is migrated and an orphan/mismatch audit plus reversible remediation plan is reviewed. Do not mass-repair/delete legacy data.

Relationship endpoints remain `/api/v1/party-relationships`; supported relationship types are `Guardian` and `EmergencyContact`. ContactPoint is a separate API write with its own persistence boundary. Real authenticated browser/API tests for those flows were NOT_RUN in this backend verification.

## Local runtime and remaining limits

As of 2026-10-12, the API is running at `http://127.0.0.1:5179` (PID 50952), with process-scoped overrides for all 19 configured module connections to `SCRIPE_PARTY_E2E_20261011_RUN2` on PostgreSQL port 5432 and startup seeding disabled. `/health/live`, `/health/startup`, and `/health/ready` returned HTTP 200. A read-only query found 28 other active RUN2 sessions and zero `SCRIPE_SHARED` sessions.

The existing DPAPI CurrentUser auth fixture passed real Tenant A and Tenant B admin login checks, and Organization receipt replay returned the same encrypted Party ID for both attempts. The fixture is ignored by the backend `.gitignore` and has one explicit full-control ACL rule for the current Windows account. Reproduce those checks with the commands in `BACKEND_READY_FOR_REAL_BROWSER_E2E.md`; never paste credentials or tokens into chat. The actual frontend browser journey remains **NOT_RUN**.

PostgreSQL migration application and E2E: PASS. SQL Server and Oracle runtime migration validation: NOT_RUN. Full solution build: blocked by missing restore assets for unrelated test projects; PartyKernel suite (335/335) and PartyKernel API integration filter (17/17) passed.
