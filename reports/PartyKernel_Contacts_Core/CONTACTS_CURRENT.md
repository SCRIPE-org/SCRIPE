# Contacts current contract

This is the living C1 backend contract for PartyKernel. Current source, API tests, and the local SCRIPE Contacts handoff pack outrank historical reports. CRM is out of scope here.

## Canonical identity and IDs

- `Party.Id` is the canonical internal identity. Person and Organization profiles are keyed by that same `PartyId`; ordinary profile updates cannot reassign it, and `Party.Type` is immutable.
- Store `{ TenantId, PartyId }` as a logical CRM reference, without a cross-module EF foreign key. Resolve it through `IPartyReader.GetByIdAsync(tenantId, partyId)` on writes and tenant-scoped reads. Do not store the encrypted API token as a database key.
- API routes and Party/ContactPoint response IDs use `IIdEncryptionService`. Decrypt once at the controller boundary, then verify ownership with the authenticated tenant. Raw GUID route/body IDs are rejected. EntityLookup subtype IDs and arbitrary business strings are not canonical Party IDs.
- Current ID tokens are AES-GCM tokens tied to the configured key; they are not durable identifiers across key rotation. Persist GUIDs internally and reissue tokens at API boundaries. Key rotation must be coordinated as an API compatibility operation.

## Create, lookup, profile, and contact contracts

All routes below are under `/api/v1` and require authentication plus the listed server permissions.

| Purpose | Route | Permissions |
|---|---|---|
| Create Person atomically | `POST /Parties/people` | `parties.create`, `party-people.create` |
| Create Organization atomically | `POST /Parties/organizations` | `parties.create`, `party-organizations.create` |
| Compatibility create | `POST /Parties` | `parties.create` and the matching subtype create permission |
| Typed name lookup | `GET /Parties/people/lookup`, `/Parties/organizations/lookup` | `parties.view` and matching subtype view permission |
| Typed profile | `GET /Parties/{encryptedPartyId}/profile` | `parties.view`; handler also requires the matching subtype view permission |
| ContactPoint list/detail | `GET /contact-points`, `GET /contact-points/{encryptedContactPointId}` | `contact-points.view` |
| ContactPoint create/update/delete | `POST /contact-points`, `PUT /contact-points/{encryptedContactPointId}`, `DELETE /contact-points/{encryptedContactPointId}` | matching `contact-points.create/update/delete` permission |

Person create accepts `fullName` (required and preserved verbatim), optional `displayName`, and optional `givenName`, `middleNames`, and `familyName`. No structured name is inferred. Organization create accepts `legalName` (required) and optional `displayName`; omitted display name defaults to legal name.

```json
POST /api/v1/Parties/people
Idempotency-Key: person-intent-123
{
  "fullName": "أحمد",
  "displayName": "أحمد",
  "givenName": null,
  "middleNames": null,
  "familyName": null
}
```

```json
POST /api/v1/Parties/organizations
Idempotency-Key: org-intent-123
{
  "legalName": "Northstar Trading LLC",
  "displayName": "Northstar"
}
```

Successful create returns `201` with `{ "id": "<encrypted canonical Party ID>" }`. `Idempotency-Key` is optional on all three create commands. Without it, each accepted request creates an independent identity/contact. With the same tenant/key/payload, retry returns the original encrypted ID; reusing a key with a different payload returns `409` (`ALREADY_EXISTS`). Clients should send one stable key per create intent and reuse it for retries.

ContactPoint `partyId` is the encrypted canonical Party ID. Current enum names are `Email`, `Phone`, `Fax`, `Other`. ContactPoint values are field-level masked in list/detail responses when the actor lacks `Value` access; a restricted value also disables value search. Create and retry are one `SaveChanges` transaction for the contact row and receipt.

Standard `ErrorResponse` is `{ "statusCode": number, "errorCode": string, "message": string, "errors": string[] | null }`: validation `422`, unauthenticated `401`, forbidden `403`, invalid/missing/cross-tenant IDs `404`, idempotency conflict `409`. Malformed or raw IDs are rejected at the API boundary with `404`/`INVALID_ID`.

## Compatibility and consumer handoff

The legacy generic `POST /Parties` remains available, but its handler routes Person/Organization creates into the typed atomic commands; it has no root-only success path in current source. Keep this compatibility route during the external-consumer review. The PartyKernel frontend repository now supplies create-intent idempotency and reports/retries partial ContactPoint failures (current source plus focused tests verified). Venue's separate `CustomerPickerService` still supplies no idempotency key for Organization or ContactPoint writes and swallows ContactPoint failures; its current tests do not assert those guarantees. Antigravity should correct that consumer, then run readback/reconciliation in the actual UI. Do not delete the legacy route until external use is measured and a sunset window is agreed.

## CRM consumption contract and bounded C2 backend work

CRM stores `TenantId` and raw internal `PartyId` as its logical reference, has no shadow Party table/FK, and resolves current display facts through a tenant-scoped Party reader. The API accepts/returns encrypted tokens only. Current `IPartyReader` returns `{ PartyId, TenantId, DisplayName }` and indistinguishable NotFound for absent/foreign IDs; it does not return `PartyType` or contact values. Use PartyKernel lookup endpoints when a user needs a typed selector. CRM owns lead, opportunity, and customer lifecycle data.

Current supported Party roles are `Customer`, `Booker`, `Payer`, `Partner`, `Vendor`, `AcademyOrganization`; relationship types are only `Guardian` and `EmergencyContact`. MergeCandidate CRUD is not a merge operation. Do not represent Company Representative/affiliation with Guardian/EmergencyContact or claim merge execution exists.

Bounded C2 backend requirements for product/CRM decision: (1) privacy-safe tenant/FLS-scoped phone/email candidate lookup with ambiguity handling and no global uniqueness; (2) owned Person↔Organization affiliation/representative relationship contract; (3) address value plus purpose only if CRM/quoting consumers approve ownership; (4) tenant-scoped tags/filter dimensions if Contacts users need classification; (5) permissioned import/export with preview, dry run, field governance, and row-level results; (6) duplicate review and any merge as an explicit audited workflow, not the existing candidate CRUD. Activities, communication timelines, taxonomy, and hierarchy remain consumer-owned or later unless approved.

## Evidence status

- Backend source contract and typed create/identity behavior: implemented; focused PartyKernel suite passed 321/321 against local PostgreSQL after the ContactPoint tenant-guard fix.
- ContactPoint Email and Phone persistence/readback: covered by isolated PostgreSQL acceptance test; tenant-cross-read is denied. Update/Delete now also reject missing/empty tenant context before repository access; negative tests verify no mutation.
- Party HTTP authorization, route ID, safe profile, and typed/legacy create boundary: 29 API integration tests passed from a fresh isolated build. The fixture uses a test mediator and does not prove database writes through the HTTP host.
- Frontend PartyKernel plus Venue `CustomerPickerService` targeted tests: 53 passed in a serial Vitest run. The dialog suite passed alone; an earlier combined run showed transient failures before the serial rerun passed all 53.
- Current loopback runtime: API liveness and PostgreSQL readiness passed; AstraFlow reports 213 warnings.
- Real authenticated browser journey: Tenant A normal login, Unicode Person create (201), Person profile read (200), and Tenant B Party lookup (404) passed against the pinned local API/database. The ContactPoint UI write/readback/retry path remains NOT RUN; local Next dev fails compiling `/login` under both Turbopack and Webpack. Do not label C1 closed until ContactPoint UI completion, ACL/FLS/quota negatives, and provider/runtime gates are addressed.
- SQL Server/Oracle runtime migration: not run; no parity claim.

## Latest configured-app check (2026-10-13)

The actual local `.env.development` database is `SCRIPE_SHARED`. Platform superadmin UI login succeeds there; the tenant list is empty. Both DPAPI test-admin fixtures return HTTP 401. The app's tenant wizard did not persist a tenant (still 0 after submit) and left no contact data. Its secure onboarding keeps new admins locked until the one-time email flow completes. Do not claim ContactPoint UI E2E closure from the earlier Party/Person browser test or PostgreSQL handler tests. The dev API and frontend listeners are stopped. See `CONTACTS_RELEASE_EVIDENCE.md` for the request/status evidence and report-folder inventory.
