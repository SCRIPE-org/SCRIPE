# SCRIPE Party Workspace Wave 1 — Real Backend Contract Matrix

**Document Version:** 1.0.0-FINAL  
**Verified Against:** `SCRIPE-Backend` Controllers, Commands, Validators, and Feature Providers  
**Monorepo Path:** `D:\01_PROJECTS\SCRIPE`  

---

## 1. Endpoint & Operation Contract Matrix

| Operation | HTTP Endpoint | Backend Controller & Handler | Frontend Caller | Required Permissions | Idempotency Support | Quota / Feature Checks |
|---|---|---|---|---|---|---|
| **List Parties** | `GET /api/v1/Parties` | `PartiesController.GetParties` -> `GetPartiesQueryHandler` | `PartyService.getAll` -> `PartyRepository.getAll` | `parties.view` | N/A (Read) | Read-only pagination, max page size 100. |
| **Get Party by ID** | `GET /api/v1/Parties/{id}` | `PartiesController.GetPartyById` -> `GetPartyByIdQueryHandler` | `PartyService.getById` -> `PartyRepository.getById` | `parties.view` | N/A (Read) | Resolves encrypted `PartyId`. |
| **Get Party Profile** | `GET /api/v1/Parties/{id}/profile` | Composite Assembly | `PartyService.getProfile` -> `PartyRepository.getProfile` | `parties.view` | N/A (Read) | Concurrently aggregates sub-entities. |
| **Create Person (Atomic)** | `POST /api/v1/Parties/people` | `PartyPeopleController.CreatePerson` -> `CreatePersonCommandHandler` | `PartyService.createPerson` -> `PartyRepository.createPerson` | `parties.create` AND `party-people.create` | **Durable** via `PartyPersonCreateReceipt` table. Header: `Idempotency-Key` (required, max 200). | `PartyKernel.Parties.MaxPerTenant`. Exceeded -> `ErrorCodes.QuotaExceeded`. |
| **Create Organization (Atomic)** | `POST /api/v1/Parties/organizations` | `PartyOrganizationsController.CreateOrganization` -> `CreateOrganizationCommandHandler` | `PartyService.createOrganization` -> `PartyRepository.createOrganization` | `parties.create` AND `party-organizations.create` | **Deployment-Gated Durable Replay.** Code accepts `Idempotency-Key` header; receipt migration (`20261010170537`) generated, pending DB deployment. | `PartyKernel.Parties.MaxPerTenant`. Exceeded -> `ErrorCodes.QuotaExceeded`. |
| **Update Party Name** | `PUT /api/v1/Parties/{id}` | `PartiesController.UpdateParty` -> `UpdatePartyCommandHandler` | `PartyService.update` -> `PartyRepository.updatePartyName` | `parties.update` | N/A (Put) | Updates `displayName` only; PartyId and Type remain immutable. |
| **Delete Party (Soft/Tombstone)** | `DELETE /api/v1/Parties/{id}` | `PartiesController.DeleteParty` -> `DeletePartyCommandHandler` | `PartyService.delete` -> `PartyRepository.delete` | `parties.delete` | Idempotent delete | Soft-delete with audit tombstone. |
| **Create Contact Point** | `POST /api/v1/ContactPoints` | `ContactPointsController.CreateContactPoint` | `ContactPointRepository.create` | `contact-points.create` | REST create | Secondary non-blocking write per ADR-002. |
| **Create Role** | `POST /api/v1/PartyRoles` | `PartyRolesController.CreatePartyRole` | `PartyRoleRepository.create` | `party-roles.create` | REST create | Sub-module write. |
| **Create Relationship** | `POST /api/v1/PartyRelationships` | `PartyRelationshipsController.CreateRelationship` | `PartyRelationshipRepository.create` | `party-relationships.create` | REST create | Sub-module write. |

---

## 2. Request & Response Payload Shapes

### A. Atomic Person Creation (`POST /api/v1/Parties/people`)
* **Headers:**
  ```http
  Content-Type: application/json
  Idempotency-Key: <UUID-v4>
  ```
* **Request DTO:**
  ```json
  {
    "fullName": "Dr. Fatima Zahra Al-Sayed",
    "displayName": "Dr. Fatima Zahra Al-Sayed",
    "givenName": "Fatima",
    "middleNames": "Zahra",
    "familyName": "Al-Sayed"
  }
  ```
* **Response DTO:**
  ```json
  {
    "id": "enc-p-1010-xyz"
  }
  ```
* **Error Behaviors:**
  * 400 Validation Error: Missing `fullName` or invalid characters.
  * 409 Conflict (`ErrorCodes.AlreadyExists`): Same `Idempotency-Key` reused with different payload parameters.
  * 400/422 Quota (`ErrorCodes.QuotaExceeded`): Tenant profile limit reached.

---

### B. Atomic Organization Creation (`POST /api/v1/Parties/organizations`)
* **Headers:**
  ```http
  Content-Type: application/json
  Idempotency-Key: <UUID-v4>
  ```
  *(Note: Backend accepts `Idempotency-Key` header; durable receipt table migration `20261010170537` is generated, pending DB deployment)*
* **Request DTO:**
  ```json
  {
    "legalName": "Riyadh Falcons Sports Academy LLC",
    "displayName": "Riyadh Falcons"
  }
  ```
* **Response DTO:**
  ```json
  {
    "id": "enc-o-2020-abc"
  }
  ```
* **Error Behaviors:**
  * 400 Validation Error: Missing `legalName` or exceeding 300 chars.
  * 409 Conflict (`ErrorCodes.AlreadyExists`): Same `Idempotency-Key` reused with different payload parameters.
  * 400/422 Quota (`ErrorCodes.QuotaExceeded`): `Maximum party profiles limit reached ({maxParties})`.

---

## 3. Idempotency & Safety Matrix

| Entity | Client Key Stability | Header Sent | Backend Receipt Table | Retry Behavior on Network Timeout |
|---|---|---|---|---|
| **Person** | Yes (state-preserved in dialog across retries) | `Idempotency-Key: <key>` | `PartyPersonCreateReceipt` (SHA256 of Key + Payload) | Returns identical encrypted `PartyId` without duplicate database rows. |
| **Organization** | Yes (state-preserved in dialog across retries) | `Idempotency-Key: <key>` | `PartyOrganizationCreateReceipt` (Migration `20261010170537` generated) | Stable key sent; server replay active upon migration deployment. Client handles 409 safely. |
| **Legacy Generic Party** | N/A | None | None | Deprecated in frontend; calls strictly throw and route through typed endpoints. |
