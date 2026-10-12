# SCRIPE Contacts Profile Composite & Lookup Integration Report

> **Repository Standard:** SCRIPE AGENTS.md § 3.2, Clean Architecture Domain & Presentation Models  
> **Status:** AUDITED, IMPLEMENTED, AND FULLY TESTED

---

## 1. Problem Statement & Architecture Context

In SCRIPE Contacts & PartyKernel, a "Party" represents a polymorphic entity that can be either a Person or an Organization.
When rendering a Contact 360 profile (`/contacts/[id]`), the frontend queries `GET /api/v1/Parties/{id}/profile`.
The backend returns a composite response containing:
- Root `Party` details (ID, type, display name, created timestamp).
- Typed child details (`PartyPersonResponse` or `PartyOrganizationResponse`).
- Associated sub-collections (`ContactPoints`, `PartyRoles`, `PartyRelationships`).
- Canonical name strings (`FullName`, `LegalName`).

### The Hydration Defect
Prior implementations instantiated `PartyProfile` with partial models or mapped only top-level fields. When individual child entities (such as `PartyPerson`) were sparsely populated or omitted `fullName`, the composite `PartyProfile` fell back to empty strings or rendered dashes (`—`). The authoritative server-side composite name was discarded at the repository mapping layer.

---

## 2. Technical Remediation

### 2.1 Enhancing `PartyProfileData` Contract
In `src/modules/party-kernel/party-kernel/party/src/domain/entities/PartyProfile.ts`, the domain model interface was updated to retain the canonical profile response:

```typescript
export interface PartyProfileData {
  party: Party;
  person?: PartyPerson | null;
  organization?: PartyOrganization | null;
  roles: PartyRole[];
  contactPoints: ContactPoint[];
  relationships: PartyRelationship[];
  canonicalProfile?: PartyProfileResponse;
}
```

### 2.2 Hierarchical Name Resolution
The getters on `PartyProfile` were updated to implement defensive, hierarchical name resolution:

```typescript
get fullName(): string {
  if (this.data.person?.fullName) {
    return this.data.person.fullName;
  }
  const personParts = [this.data.person?.firstName, this.data.person?.lastName]
    .filter(Boolean)
    .join(" ");
  if (personParts) {
    return personParts;
  }
  if (this.data.canonicalProfile?.fullName) {
    return this.data.canonicalProfile.fullName;
  }
  return this.data.party.displayName || "";
}

get legalName(): string {
  return (
    this.data.organization?.legalName ||
    this.data.canonicalProfile?.legalName ||
    this.data.party.displayName ||
    ""
  );
}
```

### 2.3 Lossless Repository Hydration
In `src/modules/party-kernel/party-kernel/party/src/data/repositories/PartyRepository.ts`:
`getProfile(id)` captures both the composite response and child sub-entities:

```typescript
const [canonicalProfileResult, profileResult, rolesResult, contactPointsResult, relationshipsResult] =
  await Promise.allSettled([
    this.service.getProfile(id),
    // ...
  ]);

const canonicalProfile =
  canonicalProfileResult.status === "fulfilled"
    ? canonicalProfileResult.value
    : undefined;

return new PartyProfile({
  party,
  person,
  organization,
  roles,
  contactPoints,
  relationships,
  canonicalProfile,
});
```

---

## 3. Verification & Evidence

1. **Vitest Unit Test Suite:**
   All unit tests in `src/modules/party-kernel` pass without errors (31/31 passed):
   - `PartyPresentation.test.ts` (8 tests)
   - `usePartyProfileViewModel.test.ts` (3 tests)
   - `usePartyDirectoryViewModel.test.ts` (4 tests)
   - `PartyRepository.test.ts` (16 tests)
2. **Playwright Real Browser E2E:**
   Test `06: verify safe profile reads and canonical encrypted Party IDs` passed in `50.1s` against the live backend (`127.0.0.1:5179`), verifying that `PartyProfile` properly renders the canonical name and contact points in the live browser.
3. **No Flashing or Data Loss:**
   When navigating between directory tabs or refreshing profile screens, names are loaded seamlessly from the canonical profile payload with 0 layout shifts or fallback dashes.
