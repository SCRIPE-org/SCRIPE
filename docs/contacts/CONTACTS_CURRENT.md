# SCRIPE Contacts — Current Contract & Architecture Specification

## Latest Runtime & Milestone Status — 2026-10-15 (`C1.1 CLOSED — ENTERPRISE POLISH COMPLETE — CRM M1 GO`)

- **Milestone Verdict:** **`C1.1 CLOSED — ENTERPRISE POLISH COMPLETE — CRM M1 GO`** (All C1 and C1.1 audit items reconciled across backend, frontend, module governance, and live multi-tenant E2E acceptance; C2 Product Excellence scope remains a bounded owner-ranked proposal in §4 and does not block CRM M1).
- **Source of Truth:** `SCRIPE-Frontend/src/modules/party-kernel/` & `SCRIPE-Backend/src/Modules/PartyKernel/`
- **Coordinated Serving Runtime (`http://localhost:5179/api` & `http://localhost:3000`):**
  - Release `API.dll` (`2026-10-15T00:52:38+03:00`): `SHA256: 4C2C44DBA441E13A7786535676FB2AE300091F786B8C1F6438B741BC2B60284F`
  - Release `PartyKernel.Application.dll` (`2026-10-15T00:49:35+03:00`): `SHA256: 8B44B895CC28330A0B6785BF15E7FFC04043A7ABD5DBF274B9CE3444DF27DDA0`
  - Release `PartyKernel.Infrastructure.dll` (`2026-10-15T00:52:10+03:00`): `SHA256: 1697CD8964242318AD9984880BBB93790AA2CE60AEA0F4D52ACD81C30830D1FA`
  - Release `PartyKernel.Domain.dll` (`2026-10-15T00:48:32+03:00`): `SHA256: 35E5863493B664CC6251459E2E0493D85D9D16AB534830C702E75FEFFB919C12`
  - Readiness probe `GET http://localhost:5179/health/ready` returned **HTTP 200** (`database: Healthy`, `modules: Healthy`, `stripe_webhooks: Healthy`, `redis: Healthy` in-memory fallback; `astraflow: Degraded` with 213 diagnostics warnings and 0 errors).
- **Isolated PostgreSQL 18.6 Runtime & Acceptance Target:**
  - Database: `SCRIPE_PARTY_E2E_20261013_RUNTIME` on `localhost:5432` (236 public tables, 123 EF migration-history rows, latest `20261013222212_AddPartyIdentityConcurrencyToken`).
  - Process-only overrides (`Database__*` and `SCRIPE_Database__*`) pinned the base connection and all 19 module connection strings exclusively to `SCRIPE_PARTY_E2E_20261013_RUNTIME`, with `SeedDatabase__Enabled=false`, `BackgroundJobs__Enabled=false`, and `Email__Provider=Dev`.
  - Post-E2E `pg_stat_activity` audit verified **7 active connections** on `SCRIPE_PARTY_E2E_20261013_RUNTIME` and **0 connections** on `SCRIPE_SHARED`.
  - Post-E2E read-only relational integrity audit on `SCRIPE_PARTY_E2E_20261013_RUNTIME`: `154` active `parties` (`124` `party_people` + `30` `party_organizations`), **`0` `orphan_parties_without_profile`**, `96` `contact_points`, `90` `contact_point_create_receipts`, `14` `party_roles`, and `8` `party_relationships`.
- **Reconciled Backend Automated Suites (Same Build & Database):**
  - `PartyKernel.Application.Tests`: **351/351 PASS** (`0 failed, 0 skipped`, including all 3 PostgreSQL relational acceptance tests and new C1.1 Person DOB/isMinor & Organization LegalName/TaxId tests).
  - `PartyKernelPostgreSqlApiAcceptanceTests`: **10/10 PASS** (`0 failed, 0 skipped`, against `SCRIPE_PARTY_E2E_20261013_RUNTIME`).
  - `API.UnitTests`: **225/225 PASS** (`0 failed, 0 skipped`, including 132 Party boundary & authorization HTTP tests).
- **Reconciled Frontend & Architecture Verification:**
  - `scripe arch-check --target frontend`: **0 Errors, 0 Info issues** across `party-kernel`.
  - `scripe validate-locales`: **0 missing EN/AR keys, 0 undefined keys** in `party-kernel`.
  - `party-kernel` Vitest suite: **67/67 PASS across 8 test files** (including `useContactsOverviewViewModel.test.ts`, Person `dateOfBirth`/`isMinor` roundtrip, Organization `legalName`/`taxId` roundtrip, `?partyId=` server-side sub-resource filtering, and `rowVersion` `409 Conflict` recovery).
  - `venue` Vitest suite: **178/178 PASS across 43 test files** (including `CustomerPickerService.test.ts` 7/7).
  - TypeScript strict compilation (`tsc --noEmit`): **0 errors**.
- **C1.1 Enterprise Product Polish Deliverables Verified Live:**
  1. **Contacts Overview Workspace (`/party-kernel`):** Replaced the `/party-kernel` redirect stub with `ContactsOverviewView.tsx` + `useContactsOverviewViewModel.ts` displaying live server-backed KPI cards (`Total Contacts`, `People`, `Organizations`, `Duplicate Alerts`), recent contacts list, attention/duplicate alerts panel, and quick-create Person/Organization actions.
  2. **Person `DateOfBirth` & `IsMinor` End-to-End Roundtrip:** Extended `CreatePersonCommand`/`CreatePersonRequest`, `UpdatePersonProfileCommand`/`UpdatePersonRequest`, `GetPartyProfileQuery` (`PartyPersonProfileDto` includes `DateOfBirth`, `IsMinor`, `CreatedAt`, `ModifiedAt`), `PartyService`, `PartyRepository`, `CreatePersonDialog`, and `EditPartyDialog`. Fixed `PartyProfileView` so authorized null DOB displays `"Not provided"` instead of a false privacy-restriction banner.
  3. **Organization `LegalName` & `TaxId` Atomic Roundtrip:** Extended `CreateOrganizationCommand`/`CreateOrganizationRequest` and `UpdateOrganizationCommand`/`UpdateOrganizationRequest` (`PUT /api/v1/Parties/organizations/{id}` alongside `PUT /api/v1/Parties/{id}`) to persist and update `LegalName`, `DisplayName`, and `TaxId` atomically with `RowVersion` concurrency and FLS preservation when `taxId` is masked.
  4. **Server-Side `?partyId=` Sub-Resource Filtering & >150 Contact Scale:** Added `PartyId` filtering to `GetContactPointsQuery`, `GetPartyRolesQuery`, `GetPartyRelationshipsQuery` (matching `SourcePartyId == PartyId || TargetPartyId == PartyId`), and `GetMergeCandidatesQuery`, plus controller `[FromQuery] string? partyId` decryption in `ContactPointsController`, `PartyRolesController`, `PartyRelationshipsController`, and `MergeCandidatesController`. Eliminated the 100-row client-side truncation ceiling in `PartyRepository.getProfile`.
  5. **Bidirectional Relationship Rendering & Party-Type Guard:** `PartyProfileView` renders direction-aware `Outbound`/`Inbound` badges, resolves the counterpart party ID (`isOutbound ? rel.targetPartyId : rel.sourcePartyId`), and navigates to the counterpart profile. `AddRelationshipDialog` enforces client-side `Guardian` Person-to-Person compatibility prior to submission.
- **Unmocked Real-Browser E2E Acceptance (`e2e/contacts.spec.ts`):**
  - Executed via `pnpm --dir SCRIPE-Frontend exec playwright test e2e/contacts.spec.ts --project=chromium --reporter=list`: **5/5 PASS (1.9m)** using real `/login` UI form authentication and the local Windows DPAPI CliXml fixture (`party-kernel-e2e-alpha` and `party-kernel-e2e-beta`) with zero token injection and zero hardcoded credentials:
    1. *Tenant A Everyday Lifecycle (28.0s):* Real `/login` UI -> Organization create (`legalName` + `displayName` distinct on `/profile`) & Organization update -> Person create -> Person `rowVersion` concurrent update (`409 Conflict` on stale UI submit with inline `role="alert"` banner -> automatic profile refetch -> `204 No Content` on retry) -> ContactPoint Phone UI create + Email `Idempotency-Key` replay (`201`/`200` identical ID) & payload mismatch (`409 Conflict`) + ContactPoint update + ContactPoint delete -> Role `Customer` assignment -> Relationship via `PartyPicker` -> Integrity audit (`GET /api/v1/Parties/integrity-audit` with `0` anomalies).
    2. *Tenant A/B Multi-Tenant Isolation & Anonymous Guard (6.3s):* Anonymous profile `GET` returns `401`; Tenant B `/login` UI; directory search returns `0` matches for Tenant A records; cross-tenant `GET /profile`, `PUT /Parties/people/{id}`, `PUT /Parties/{id}`, `DELETE /Parties/{id}`, and `GET /contact-points` return `404` and browser route renders `"Party Profile Not Found"`.
    3. *Universal PartyPicker Self-Relationship Guard (9.3s):* Self-relationship rejected in `AddRelationshipDialog` with `"A contact cannot have a relationship with itself."`.
    4. *Responsive Mobile Viewport & Arabic RTL Layout (6.6s):* `390x844` viewport (`scrollWidth <= clientWidth + 2`) and Arabic locale switcher (`dir="rtl"`).
    5. *C1.1 Enterprise Product Polish & 150+ Scale Pagination (32.9s):* Contacts Overview (`/party-kernel`) live KPI cards & navigation -> Person create & edit roundtrip (`givenName`, `middleNames`, `familyName`, `dateOfBirth` `2012-05-14` -> `2011-08-20`, `isMinor`) -> Organization create & edit roundtrip (`legalName`, `displayName`, `taxId`) -> `Guardian` Organization guard alert + Person-to-Person `Outbound`/`Inbound` relationship navigation -> `154` active contacts seeded across pages with deep-page `?partyId=` ContactPoint and PartyRole hydration.
- **Explicitly Tracked Provider & Role Boundaries:**
  - SQL Server and Oracle runtime migration execution remain **`NOT_RUN`** provider-specific release gates (PostgreSQL 18.6 migrations are runtime-verified; no schema migration was required for C1.1 because `date_of_birth`, `is_minor`, and `tax_id` columns already existed in PostgreSQL).
  - Restricted non-admin FLS browser login remains **`NOT_RUN`** in live Chromium because the local DPAPI fixture provisions tenant administrators (`API.UnitTests` 225/225 and `PartyKernel.Application.Tests` 351/351 verify restricted-permission and FLS masking behavior in the MVC/application pipeline).

---

## 1. Executive Summary & Platform Identity

**SCRIPE Contacts** (governed by the `PartyKernel` module) is the foundational multi-tenant identity and relationship platform for SCRIPE. It provides the definitive directory of real-world entities (Individuals and Legal Entities) that interact with sports venues, academies, tournaments, and CRM pipelines.

### 1.1 Separation of Concerns: Contacts vs. CRM

| Capability Domain | Owned by Contacts (`PartyKernel`) | Owned by CRM (`CRM Module`) |
|---|---|---|
| **Identity Core** | Canonical Party ID, Person (multicultural names, DOB, minor status), Organization (legal & commercial names, Tax/CR ID). | Logical reference `{ TenantId, PartyId }` only. Zero shadow tables. |
| **Contact Methods** | Channels (Phone, Email, WhatsApp, Website, LinkedIn, Other), primary flags, field-level access control. | Activity-associated communication logging (calls logged, emails sent). |
| **Business Roles** | Domain roles (`Customer`, `Booker`, `Payer`, `Partner`, `Vendor`, `AcademyOrganization`). | Sales stage categorization, lead temperature, pipeline status. |
| **Affiliations** | Structural relationships (`Guardian`, `EmergencyContact`, Person↔Org affiliation). | Account team hierarchy, deal stakeholders, buying committee roles. |
| **Commercial Lifecycle** | None. Pure party and contact persistence. | Leads, Opportunities, Pipelines, Conversion stages, Deal value. |

### 1.2 Module Governance, Permissions, Features & Edition Matrix

| Governance Pillar | Provider / Source | Registered Keys & Defaults |
|---|---|---|
| **Navigation Menu** | `PartyKernelMenuProvider.cs` | Group `party-kernel-group` (`Order: 10`, Key: `party-kernel`, FeatureFlag: `PartyKernel.Access`):<br>- **Contacts Overview:** `/party-kernel` (`contacts-overview`, permission `parties.view`)<br>- **Contacts Directory:** `/party-kernel/parties` (`parties`, permission `parties.view`)<br>*(Internal subtype/join CRUD tables remain unexposed in customer sidebar).* |
| **Permissions & FLS** | `PartyKernelPermissionProvider.cs` | 7 resources (`parties`, `party-people`, `party-organizations`, `contact-points`, `party-roles`, `party-relationships`, `merge-candidates`) with `view/create/update/delete` + Field-Level Security (`fls.party-people.dateOfBirth`, `fls.party-organizations.taxId`, `fls.contact-points.value`). Note: `merge-candidates` governs candidate review, not merge execution. |
| **Feature Flags & Quotas** | `PartyKernelFeatureProvider.cs` | - `PartyKernel.Access` (Boolean, default `false`, group `Modules`)<br>- `PartyKernel.Enabled` (Boolean, default `false`, group `Modules`)<br>- `PartyKernel.Parties.MaxPerTenant` (Quota, default `0`, group `Quotas`)<br>*(Note: No `PartyKernel.MergeEngine` feature flag is defined; merge execution is deferred to C2).* |
| **Edition Seeding** | `EditionSeeder.cs` | - **Free:** `PartyKernel.Access=false`, `PartyKernel.Enabled=false`, `Quota=0`<br>- **SportsStarter:** `PartyKernel.Access=true`, `PartyKernel.Enabled=true`, `Quota=50`<br>- **SportsPro:** `PartyKernel.Access=true`, `PartyKernel.Enabled=true`, `Quota=500`<br>- **SportsUltra:** `PartyKernel.Access=true`, `PartyKernel.Enabled=true`, `Quota=2500`<br>- **SportsEnterprise:** `PartyKernel.Access=true`, `PartyKernel.Enabled=true`, `Quota=-1` (unlimited)<br>- **Standard (Platform):** `PartyKernel.Access=true`, `PartyKernel.Enabled=true`, `Quota=500`<br>- **Enterprise (Platform):** `PartyKernel.Access=true`, `PartyKernel.Enabled=true`, `Quota=-1` (unlimited) |
| **Runtime Enforcement** | `CreatePersonCommandHandler`, `CreateOrganizationCommandHandler` | Enforces `PartyKernel.Parties.MaxPerTenant` via `_featureChecker.GetLimitAsync` and `IPartyTenantUsageStore` with atomic reservation and optimistic concurrency (`Revision`). |


---

## 2. Canonical Identity & ID Encryption Invariants

1. **Party.Id as Internal Anchor:**
   - Every individual and legal entity has a single internal GUID `Party.Id`. Subtypes (`PartyPerson`, `PartyOrganization`) share this exact identity.
   - `Party.Type` (`"Person"` or `"Organization"`) is **strictly immutable** once created (ADR-002).
2. **Encrypted Token at API Boundary:**
   - API endpoints consume and return AES-GCM encrypted tokens via `IIdEncryptionService`.
   - Raw GUIDs, encrypted tokens, and substring hashes (e.g. `#c3f8a12e…`) are **strictly forbidden** from appearing in user-facing UI labels, breadcrumbs, or options.
3. **Decoupled Cross-Module References:**
   - External modules (Venue, Academy, CRM) store `{ TenantId, PartyId }` logical pairs. Direct database foreign keys across module boundaries are prohibited.

---

## 3. C1 & C1.1 Core Acceptance Scope & Contract

### 3.0 Contacts Overview (`ContactsOverviewView` at `/party-kernel`)
- **Live Operational KPIs:** Displays `Total Contacts`, `People`, `Organizations` (clickable cards navigating to `/party-kernel/parties` with type filter), and `Duplicate Alerts` (`merge-candidates` server total).
- **Recent Contacts & Quick Actions:** Shows the 6 most recent contacts with primary phone/email and direct profile navigation, alongside quick-create Person and Organization dialogs.

### 3.1 Contacts Directory (`PartyDirectoryView` at `/party-kernel/parties`)
- **Dual View Modes:** Responsive Table view with column truncation and responsive Grid card view.
- **Accurate Server Counts:** Stats chips (`All`, `People`, `Organizations`) consume server-side totals via `Promise.allSettled` queries against `getAll`, `lookupPeople`, and `lookupOrganizations` with `pageSize: 1`. Zero in-memory array filtering distortion.
- **Full Subtype Editing from Directory:** Clicking Edit on any directory row fetches the full `PartyProfile` (`getProfile(party.id)`) so `EditPartyDialog` pre-populates and updates Person (`fullName`, `displayName`, `givenName`, `middleNames`, `familyName`, `dateOfBirth`, `isMinor`, `rowVersion`) and Organization (`legalName`, `displayName`, `taxId`, `rowVersion`) identically to Profile view.

### 3.2 Typed Atomic Creation & Canonical Subtype Updates
- **Person (`POST /api/v1/Parties/people` & `PUT /api/v1/Parties/people/{encryptedPartyId}`):**
  - Requires verbatim `fullName` (multicultural support for single-token, Arabic, hyphenated, and complex honorifics).
  - Optional `displayName` (defaults to `fullName`), `givenName`, `middleNames`, `familyName`, `dateOfBirth` (`DateOnly?`), and `isMinor` (`bool`).
  - `PUT /api/v1/Parties/people/{encryptedPartyId}` requires 16-byte Base64 `rowVersion`. When `fls.party-people.dateOfBirth` is not granted to the caller, existing `DateOfBirth` is preserved on update rather than wiped to `null`.
- **Organization (`POST /api/v1/Parties/organizations` & `PUT /api/v1/Parties/organizations/{encryptedPartyId}` / `PUT /api/v1/Parties/{encryptedPartyId}`):**
  - Requires `legalName`; optional `displayName` (commercial name) and `taxId` (Tax / CR registration number).
  - Canonical update atomically updates `Party.DisplayName` and `PartyOrganization.LegalName` / `TaxId` in a single unit of work. When `fls.party-organizations.taxId` is not granted, existing `TaxId` is preserved on update.
- **Legacy create adapter (`POST /api/v1/Parties`):** Requires a supported `type` (`Person` or `Organization`) and matching subtype-create permission. It forwards to the atomic typed command and cannot create a root-only Party. The response carries `Deprecation: true`.

### 3.3 Universal PartyPicker (`PartyPicker`)
- **Enterprise Combobox:** Full ARIA compliance (`role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`), keyboard navigation (ArrowDown, ArrowUp, Enter, Escape), zero token leakage, mobile viewport containment (`w-[calc(100vw-2rem)] sm:w-[420px] max-w-[420px]`), and inline quick-create modals.

### 3.4 360-Degree Contact Profile (`PartyProfileView`) & Server-Side Sub-Resource Hydration
- **Server-Side `?partyId=` Sub-Resource Queries:** `PartyRepository.getProfile(id)` fetches `/api/v1/Parties/{id}/profile` and queries `/api/v1/contact-points?partyId={id}`, `/api/v1/party-roles?partyId={id}`, `/api/v1/party-relationships?partyId={id}`, and `/api/v1/merge-candidates?partyId={id}` with server-side `PartyId` filtering, ensuring zero truncation even when a tenant has thousands of contacts.
- **Truthful DOB & Address Rendering:** Authorized null `DateOfBirth` displays `"Not provided"` (`party.profile.notProvided`); the privacy-restricted message renders only when `fls.party-people.dateOfBirth` is actually restricted. Unbacked `Address` contact type options are removed from `AddContactDialog`/`EditContactDialog` in favor of a clear V1 deferral notice (`RFC-PARTY-ADDRESSES`).
- **Direction-Aware Relationships & Party-Type Guard:** `PartyProfileView` displays `Outbound` (`sourcePartyId === partyId`) and `Inbound` (`targetPartyId === partyId`) badges, resolves the counterpart party's display name and ID, and navigates to the counterpart profile. Both frontend `AddRelationshipDialog` and the Backend Domain/Application handlers (`CreatePartyRelationshipCommandHandler` and `UpdatePartyRelationshipCommandHandler`) strictly enforce the `Guardian` Person-to-Person invariant: any attempt to create or update a `Guardian` relationship where either party is an `Organization` is rejected with `ValidationFailed` ("A Guardian relationship requires both parties to be of type Person.").


### 3.5 ContactPoint Idempotency & Partial-Save Resilience
- `POST /api/v1/contact-points` accepts an optional `Idempotency-Key`; same tenant/key/payload replays the canonical encrypted ContactPoint ID, while same key with a different payload returns `409`.
- Venue `CustomerPickerService` forwards `Idempotency-Key` headers, derives `${idempotencyKey}:phone` sub-keys, and surfaces partial-save errors via `onContactPointFailure` or `PartialCustomerSaveError`.

### 3.6 Internationalization & Responsive Design
- 100% key parity between English (`en`) and Arabic (`ar`) translation dictionaries (`0` missing keys, `0` undefined keys).
- Full RTL layout alignment (`rtl:text-right`, `rtl:pr-9`, mirrored icons).
- Customer-facing nomenclature unified to **Contacts** / **جهات الاتصال**.

### 3.7 Exact Backend Response and Authorization Contract
- Typed create routes return `201` with an encrypted canonical `Party.Id` in `id`; profile reads use `GET /api/v1/Parties/{encryptedPartyId}/profile`.
- ContactPoint create returns `201` with an encrypted ContactPoint entity ID; `partyId` in the request and response is the encrypted canonical Party ID.
- Person create requires `parties.create` and `party-people.create`; Organization create requires `parties.create` and `party-organizations.create`. Profile reads require `parties.view` plus the matching subtype view permission. ContactPoint routes require their corresponding `contact-points.view/create/update/delete` permission.
- Error statuses: `401` missing authentication/tenant context, `403` missing permission or FLS, `404` invalid/missing/cross-tenant ID, `409` idempotency payload mismatch or immutable identity/concurrency conflict, `422` validation or quota rejection.
- Internally, persist GUIDs and tenant-scoped `{ TenantId, PartyId }` logical references. Never persist encrypted tokens or use subtype EntityLookup IDs as canonical Party IDs. AES-GCM tokens are transport values and can be invalidated by coordinated key rotation.

---

## 4. C2 Product Excellence & Feature Decision Matrix

These are implementation-ready proposals, not approved or shipped scope. Product/consumer owners must rank the finite first three before backend implementation. C2 does not block CRM M1 on deferred items.

| Slice | Backend contract proposal | Owner / decision boundary | Acceptance evidence |
|---|---|---|---|
| **C2.1 Contact candidate resolution — recommended first** | Read-only tenant-scoped lookup by phone and/or email. Proposed `POST /v1/Parties/match-candidates`; request values are normalized server-side with documented locale-aware rules. Return zero, one, or multiple safe candidates with encrypted canonical Party IDs and permitted display fields. Do not persist a match, auto-merge, or assume global phone/email uniqueness. | PartyKernel owns Party and ContactPoint facts; the consuming module owns conversion/lifecycle. Product must approve normalization and match disclosure rules. | Exact and normalized matches; formatting variants; duplicate same-tenant candidates; zero results; cross-tenant isolation; FLS-hidden fields omitted; 401/403/422 behavior; no uniqueness constraint. |
| **C2.2 Person–Organization affiliation — owner decision required** | Add a new typed relationship contract for representative/employee/affiliation only after deciding relationship direction, type catalogue, effective dates, duplicate policy, and termination semantics. Existing `Guardian` and `EmergencyContact` remain unchanged. | PartyKernel may own reusable identity relationships; CRM owns customer/account lifecycle; HRMS owns employment facts. Product and module owners must decide the boundary before schema/API work. | Supported types only; tenant equality; self-link rejection; effective-date validation; duplicate/concurrency behavior; permissions, audit and FLS; SQL Server/PostgreSQL/Oracle migration review. |
| **C2.3 Postal addresses with purpose — consumer driven** | Model multiple tenant-owned addresses with an explicit purpose and structured country-aware validation. Keep address data in PartyKernel only if Venue/CRM/Finance confirm it is shared identity/contact data; transaction-specific billing/delivery snapshots stay with the owning module. | PartyKernel owns reusable Party contact facts; each consumer owns its transaction snapshots. Product must select purposes and required fields. | Person and Organization CRUD/readback; Arabic/international postal input; tenant/FLS checks; purpose filtering; audit; provider migrations and rollback tests. |
| **C2.4 Saved filters/tags — defer absent named consumer** | Prefer bounded server-side filters over a generic search engine. Add tenant-scoped tags only with a named owner and permission model; CRM segments remain CRM-owned. | Contacts owns directory presentation; CRM owns sales segmentation. | Page-size cap; tenant isolation; query plan/performance; tag authorization; no cross-module FK or global taxonomy. |
| **Deferred beyond the initial C2 slice** | Import/export and actual Party merge execution. `MergeCandidate` CRUD is review metadata, not a merge. Do not implement irreversible identity consolidation without a consumer-reference repair protocol. | PartyKernel owns identity consistency; each consumer owns repair of its `(TenantId, PartyId)` references. | Approved scope, dry-run/reversible plan, audited outbox, idempotent jobs, concurrency and rollback tests before implementation. |

**Recommended bounded order:** C2.1 first; C2.2 only after the named ownership decision; C2.3 only after a concrete shared address consumer; leave C2.4 and bulk/merge deferred until a named owner ranks them. Activity timelines, leads, deals, and consumer-specific lifecycle data stay outside PartyKernel.

### 4.1 CRM M1 Party Reference Contract
CRM persists the logical `(TenantId, PartyId)` GUID pair in its own aggregate with **no EF cross-module FK**. It obtains Party IDs only from typed PartyKernel create/lookup/profile contracts; the encrypted token is an HTTP transport value, not a permanent stored foreign key. CRM resolves the tenant-owned Party through PartyKernel's application/API boundary for reads and validates the caller tenant. Encryption-key rotation therefore does not rewrite CRM references. CRM does not create a shadow customer identity table.

### 4.2 Legacy Compatibility Cutoff
`POST /v1/Parties` is retained as a deprecated typed adapter: supported Person/Organization requests forward to atomic typed create and never return root-only success. Known Venue CustomerPicker and Contacts create flows use typed routes. The generic `PartyService.create` helper remains in frontend source but has no current callsite found in the Contacts module. Unknown external consumers remain a compatibility risk; collect route/status telemetry and consumer inventory for two releases, announce a dated Sunset, then remove only after measured zero use and owner signoff.
