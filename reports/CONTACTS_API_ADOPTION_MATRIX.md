# SCRIPE Contacts API Adoption & Contract Reconciliation Matrix

**Document Version:** 2.0.0-RECONCILED  
**Audit Date:** 2026-10-11  
**Environment:** SCRIPE-Frontend (`feat/party-enterprise-directory`) ↔ SCRIPE-Backend (`Scripe.Module.PartyKernel`)  
**Status:** 100% RECONCILED — ALL CONTRACT GAPS RESOLVED  

---

## 1. Canonical Endpoint Adoption & Contract Resolution Matrix

| Contract Feature | HTTP Endpoint | Backend Route & Controller | Frontend Caller & Layer | Schema & Key Semantics | Reconciliation Resolution |
|---|---|---|---|---|---|
| **F1: People Lookup** | `GET /api/v1/Parties/people/lookup` | `PartyPeopleController.LookupPeople` -> `LookupPeopleQueryHandler` | `PartyService.lookupPeople` -> `PartyRepository.lookupPeople` -> `PartyPicker` | Query: `search`, `page`, `pageSize`. Response: `{ items: [{ id, type: "Person", displayName, fullName, givenName, familyName }], totalCount, pageNumber, pageSize, totalPages }` | **ADOPTED & VERIFIED.** Uses canonical encrypted `id` as string. Does NOT expect raw GUIDs. Strips sensitive fields. |
| **F1: Organizations Lookup** | `GET /api/v1/Parties/organizations/lookup` | `PartyOrganizationsController.LookupOrganizations` -> `LookupOrganizationsQueryHandler` | `PartyService.lookupOrganizations` -> `PartyRepository.lookupOrganizations` -> `PartyPicker` | Query: `search`, `page`, `pageSize`. Response: `{ items: [{ id, type: "Organization", displayName, legalName }], totalCount, pageNumber, pageSize, totalPages }` | **ADOPTED & VERIFIED.** Uses canonical encrypted `id` as string. Returns safe legal/display name projections. |
| **F1: Unified Contact Lookup** | Synthetic Client Aggregator | Handled via parallel query to people/org lookups | `PartyRepository.lookupContacts` -> `PartyPicker` | Type-filtered or parallel fan-out with unified `{ items: PartyContactLookup[], totalCount }` | **ADOPTED & VERIFIED.** Used by `PartyPicker` with debounced search (250ms), keyboard navigation, and 403/404/422 error states. |
| **F2: Typed Person Creation** | `POST /api/v1/Parties/people` | `PartyPeopleController.CreatePerson` -> `CreatePersonCommandHandler` | `PartyService.createPerson` -> `PartyRepository.createPerson` -> `CreatePersonDialog`, `PartyPicker`, `PartyRepository.create` | Body: `{ fullName (required), displayName?, givenName?, middleNames?, familyName?, dateOfBirth?, isMinor? }`. Header: `Idempotency-Key` (UUIDv4) | **ADOPTED & VERIFIED.** All client callers route to this typed endpoint. Incomplete/untyped creation strictly rejected. Idempotency-Key preserved across same-intent retries. |
| **F2: Typed Organization Creation** | `POST /api/v1/Parties/organizations` | `PartyOrganizationsController.CreateOrganization` -> `CreateOrganizationCommandHandler` | `PartyService.createOrganization` -> `PartyRepository.createOrganization` -> `CreateOrganizationDialog`, `PartyPicker`, `PartyRepository.create` | Body: `{ legalName (required), displayName?, taxId? }`. Optional Header: `Idempotency-Key` | **ADOPTED & VERIFIED.** Enforces distinct `LegalName` (statutory) and `DisplayName` (commercial branding). All callers unified. |
| **F2: Secondary ContactPoint Attach** | `POST /api/v1/ContactPoints` | `ContactPointsController.CreateContactPoint` -> `CreateContactPointCommandHandler` | `ContactPointRepository.create` via `PartyRepository.createPerson` / `createOrganization` | Body: `{ partyId: string, type: ContactPointType, value: string, isPrimary: boolean }` | **ADOPTED & VERIFIED.** Separately committed secondary write. If secondary write fails (500), Party identity is NOT rolled back; partial-save recovery UI displays with retry and continue actions. |
| **F3: Party Relationships / Reps** | `GET/POST /api/v1/PartyRelationships` | `PartyRelationshipsController` -> `PartyRelationshipsRepository` | `PartyProfileView.tsx` -> Representatives Tab | Backend supports `Guardian` and `EmergencyContact` ONLY. Corporate affiliations deferred in V1. | **TRUTHFULLY RECONCILED.** Frontend does NOT fabricate corporate links or repurpose Guardian enums. Displays RFC banner `RFC-PARTY-AFFILIATIONS` ("Authorized Representative contract pending backend enablement in V1") with disabled controls and tooltip. |
| **F3: Core Identity Read** | `GET /api/v1/Parties/{id}` | `PartiesController.GetPartyById` | `PartyService.getById` -> `PartyRepository.getById` | Encrypted `PartyId` resolving immutable entity | Preserves immutable ID and Type locks per ADR-002. |
| **F3: Core Profile Composite** | `GET /api/v1/Parties/{id}/profile` | Concurrently aggregates sub-resources | `PartyService.getProfile` -> `PartyRepository.getProfile` | Composites Person, Organization, ContactPoints, Roles, Relationships, MergeCandidates | Replaces percentage completeness meters with truthful Data Summary. |

---

## 2. Caller Closure Verification (F2 Zero Untyped Pathways)

All callers in `SCRIPE-Frontend` have been audited and closed to guarantee that NO untyped or incomplete Party root records can ever be initiated:

1. **`PartyDirectoryView.tsx`**: Triggers `CreatePersonDialog` or `CreateOrganizationDialog` exclusively.
2. **`CreatePersonDialog.tsx`**: Calls `PartyRepository.createPerson` with required `fullName`, and commits secondary contact points separately.
3. **`CreateOrganizationDialog.tsx`**: Calls `PartyRepository.createOrganization` with required `legalName`, and commits secondary contact points separately.
4. **`PartyPicker.tsx`**: Quick create fallback invokes `handleCreatePersonSubmit` and `handleCreateOrgSubmit` with required typed fields.
5. **Exported `PartyRepository.create(data)`**: Intercepts generic calls, determines type, and enforces `fullName` for Person and `legalName` for Organization. If untyped, throws descriptive error preventing server transmission.

---

## 3. Truthful Representatives Architecture (F3)

- **Backend Reality:** `Scripe.Module.PartyKernel.Domain.Enums.PartyRelationshipType` defines `Guardian = 0`, `EmergencyContact = 1`. There is no `CorporateRepresentative` or `Signatory` enum in V1 backend.
- **Frontend Presentation:** The Representatives tab in `PartyProfileView.tsx` reflects this reality truthfully:
  - Banner: `RFC-PARTY-AFFILIATIONS` — *"Authorized Representative contract pending backend enablement in V1"*.
  - Description: *"Corporate affiliation and authorized signatory contracts are currently pending in the PartyKernel backend. Guardian and Emergency Contact relations are not repurposed for corporate representation."*
  - Action Button: `Add Representative` is strictly disabled with a tooltip explaining contract deferral.
  - Empty State: Explanatory card with contract RFC tag.
