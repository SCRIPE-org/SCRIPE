# Current Party backend/front-end contract handoff (latest Codex P1)

## Identity create

**Person:** `POST /api/v1/Parties/people`
- Permissions **both** `parties.create` + `party-people.create`; tenant authenticated; `PartyKernel.Enabled`; available `PartyKernel.Parties.MaxPerTenant`; required `Idempotency-Key` length 1–200 (from uploaded contract).
- Payload: `fullName` exact Unicode, optional `displayName`, `givenName`, `middleNames`, `familyName`. No first/last fabrication. Example:
```json
{"fullName":"مريم عبد النور","displayName":"Mariam Abdel Nour","givenName":null,"middleNames":null,"familyName":null}
```
- HTTP 201 with encrypted canonical `id`, type `Person`, display/name; `Location` to safe profile route. Same key/payload same PartyId; changed payload same key 409; same key retry when quota reached still returns original.

**Organization:** `POST /api/v1/Parties/organizations`
- Permissions **both** `parties.create` + `party-organizations.create`, tenant/feature/quota; legalName required, displayName optional:
```json
{"legalName":"شركة النور الرياضية ذ.م.م.","displayName":"Al Nour Sports"}
```
- HTTP 201 encrypted canonical ID. **No durable Organization idempotency** in latest backend report; sending `Idempotency-Key` header client-side is not protection. Don't blindly retry on uncertainty.

**Canonical Profile:** `GET /api/v1/Parties/{encryptedPartyId}/profile`
- Permission `parties.view`. Tenant safe, missing/malformed/foreign => NotFound. Returns encrypted ID, type, display and FullName or LegalName, omits DOB/minor/raw PartyId/tax in canonical DTO.

**Legacy Person detail:** `GET /api/v1/PartyPeople/{encryptedPersonId}`
- requires `party-people.view`; has legacy raw `partyId` plus new additive `encryptedPartyId`. FLS middleware omits configured restricted fields `PartyId`, `DateOfBirth`, `IsMinor`. Default empty restrictions mean authorized reader may see them unless policy configured. Successful HTTP test of restricted/unrestricted reader **not verified** (prior test returned empty 404). Don't remove raw property without consumer inventory.

**Legacy root:** `POST /api/v1/Parties`
- remains root-only and usable with root permissions/feature/quota; can create a canonical root with no child; **system-wide identity invariant not closed**. Party Directory generic `PartyService.create` caller reported. Requires frontend caller cutover + external inventory, not sudden API removal.

## Status semantics

`{statusCode,errorCode,message,errors}` where applicable. 400 model-binding failures, 401 unauthenticated/tenant missing, 403 permissions/feature refusal, 404 invalid/cross-tenant encrypted ID, 409 Person same-key different payload, 422 command validation, missing idempotency, full quota or quota race, 500 unexpected. Frontend should branch on machine code/status, not message string.

## Tenant entitlement defaults

`PartyKernel.Access=false` (workspace), `PartyKernel.Enabled=false` (operations), `PartyKernel.Parties.MaxPerTenant=0` (no creates) with -1 unlimited. Provider/registration existing; actual provisioned tenant runtime values were not verified; seeder can migrate DB so do not rerun on real configs.

## Person/Organization / security integrity

- Party type and subtype PartyId init-only; handler-level coherence and uniqueness indexes, no three-provider cross-table discriminator hard constraint.
- Root soft-delete hides child from list/get, restore returns it; quota slot released; no cross-module cascade/purge implemented.
- Live historic tenant integrity anomaly counts unknown, `GET /api/v1/Parties/integrity-audit` count-only tenant-scoped read exists. No automatic repair.
- Person receipt has tenant + key hash unique, payload hash and Party link; one relational SaveChanges; SQLite rollback. Organization needs separate durable protocol and approved schema.
