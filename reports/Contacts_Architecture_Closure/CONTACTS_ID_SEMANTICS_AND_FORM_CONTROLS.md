# SCRIPE ID Encryption Semantics & Form Controls Governance

> **Repository Standard:** SCRIPE AGENTS.md § 3.2, § 4.1, and `api-conventions.md`  
> **Status:** ID/API implementation updated; linked-reference regressions compile but have not yet been executed.

---

## 1. Architectural Architecture & Invariant Rules

### 1.1 Invariant: Client-Side Opaque ID Handling
The SCRIPE security architecture requires entity IDs transmitted across external network boundaries to be encrypted tokens (AES-GCM base64url-encoded strings).
- **Rule:** The frontend client **must never** attempt to decrypt or unpack encrypted IDs. To the client, IDs are opaque unique identifiers.
- **Rule:** When the client sends an ID reference (e.g. `partyId`, `sourcePartyId`, `targetPartyId`, `primaryPartyId`), it sends the canonical encrypted token it received from the API.
- **Rule:** The API boundary controller is the single authoritative decryption boundary. It inspects the string token, decrypts it to a domain `Guid`, and supplies that `Guid` to the AstraFlow Application command.

### 1.2 Invariant: Zero Manual ID Text Boxes
No user interface in SCRIPE should ever require a user to manually copy/paste or type a GUID string or an encrypted ID token into an `<input type="text">` element.
- **Rule:** All entity references must provide searchable typeahead dropdowns (`server-select` or `PartyPicker`).
- **Rule:** Searching must be debounced and execute server-side queries via `IRepository.lookup*`.

---

## 2. Backend DTO & Controller Remediation

### 2.1 Boundary DTO Updates (8 DTOs)
Prior to remediation, boundary DTOs defined `Guid PartyId`, which caused ASP.NET Core model binding or JSON deserialization to fail with HTTP 400 whenever a canonical encrypted string ID was passed. All 8 DTOs were converted to accept string IDs:

| Project | File | Property Updated |
|---|---|---|
| `PartyKernel.Application` | `DTOs/CreatePartyPersonRequest.cs` | `string PartyId` |
| `PartyKernel.Application` | `DTOs/UpdatePartyPersonRequest.cs` | `string PartyId` |
| `PartyKernel.Application` | `DTOs/CreatePartyOrganizationRequest.cs` | `string PartyId` |
| `PartyKernel.Application` | `DTOs/UpdatePartyOrganizationRequest.cs` | `string PartyId` |
| `PartyKernel.Application` | `DTOs/CreatePartyRoleRequest.cs` | `string PartyId` |
| `PartyKernel.Application` | `DTOs/UpdatePartyRoleRequest.cs` | `string PartyId` |
| `PartyKernel.Application` | `DTOs/CreateMergeCandidateRequest.cs` | `string PrimaryPartyId`, `string DuplicatePartyId` |
| `PartyKernel.Application` | `DTOs/UpdateMergeCandidateRequest.cs` | `string PrimaryPartyId`, `string DuplicatePartyId` |

### 2.2 Controller Boundary Decryption Implementation
Boundary controllers use `IIdEncryptionService` and accept encrypted tokens only for Party foreign-key references. Raw GUID fallback was removed so the HTTP boundary converts one opaque token to one internal GUID:

```csharp
private bool TryDecryptPartyId(string? token, out Guid partyId)
{
    partyId = Guid.Empty;
    if (string.IsNullOrWhiteSpace(token)) return false;
    var decrypted = _idEncryptionService.TryDecrypt(token);
    if (!decrypted.HasValue || decrypted.Value == Guid.Empty) return false;
    partyId = decrypted.Value;
    return true;
}
```

Controllers updated:
- `PartyPeopleController.cs`
- `PartyOrganizationsController.cs`
- `PartyRolesController.cs`
- `MergeCandidatesController.cs`

The legacy Party root's optional `LinkedAdminId` and `LinkedUserId` references follow the same rule. Their HTTP request/response properties are nullable opaque strings; `PartiesController` decrypts request tokens, the existing commands/readers keep nullable GUIDs, and Party mapping encrypts both fields in detail/list results. Raw GUID request values are rejected. External consumers of the previous raw-GUID contract must migrate.

### 2.3 Concurrency Hardening (`RowVersion`)
To preserve optimistic concurrency semantics (`AGENTS.md` § 3.3), update endpoints were verified and hardened to pass `RowVersion = request.RowVersion` to update commands:
- `PartyPeopleController.cs`
- `PartyOrganizationsController.cs`
- `PartyRolesController.cs`
- `MergeCandidatesController.cs`
- `ContactPointsController.cs`
- `PartyRelationshipsController.cs`

---

## 3. Frontend Form Controls & Lookup Integration

All 6 submodules within `src/modules/party-kernel/party-kernel/` now implement `@core/ui` `server-select` controls:

| Submodule | Form Fields Converted | Search Provider | UI Control |
|---|---|---|---|
| `party-person` | `partyId` | `lookupParties` | `type: "server-select"`, `searchType: "server"` |
| `party-organization` | `partyId` | `lookupOrganizations` | `type: "server-select"`, `searchType: "server"` |
| `party-role` | `partyId` | `lookupParties` | `type: "server-select"`, `searchType: "server"` |
| `contact-point` | `partyId` | `lookupParties` | `type: "server-select"`, `searchType: "server"` |
| `party-relationship` | `sourcePartyId`, `targetPartyId` | `lookupParties` | `type: "server-select"`, `searchType: "server"` |
| `merge-candidate` | `primaryPartyId`, `duplicatePartyId` | `lookupParties` | `type: "server-select"`, `searchType: "server"` |

### 3.1 ViewModel Server-Search Pattern
In each ViewModel (`usePartyRoleViewModel`, `useContactPointViewModel`, `usePartyRelationshipViewModel`, `useMergeCandidateViewModel`), the search handler is cleanly memoized:

```typescript
const lookupParties = useCallback(
  async (query: string) => {
    const res = await partyRepository.lookupContacts({
      search: query,
      type: "all",
      pageSize: 20,
    });
    return (res.items || []).map((p) => ({
      value: p.id,
      label: p.displayName ? `${p.displayName} (${p.id.length > 8 ? `${p.id.slice(0, 8)}…` : p.id})` : p.id,
    }));
  },
  [partyRepository]
);
```

### 3.2 Display Formatting
Table column rendering utilizes `shortId(id)` which displays a legible 8-character monospace token (e.g. `MEYUMELF…`) while maintaining the full canonical ID in the DOM `title` attribute for tooltips and copyability.
