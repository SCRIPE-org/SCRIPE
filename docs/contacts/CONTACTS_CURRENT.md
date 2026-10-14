# SCRIPE Contacts — Current Contract & Architecture Specification

## Latest Runtime & Milestone Status — 2026-10-14 (`C1 CLOSED — CRM M1 GO`)

- **Milestone Verdict:** **`C1 CLOSED — CRM M1 GO`** (All earlier `OPEN` / handoff entries are reconciled into this final acceptance snapshot; C2 Product Excellence scope remains a bounded owner-ranked proposal in §4 and does not block CRM M1).
- **Source of Truth:** `SCRIPE-Frontend/src/modules/party-kernel/` & `SCRIPE-Backend/src/Modules/PartyKernel/`
- **Coordinated Serving Runtime (`http://localhost:5179/api` & `http://localhost:3000`):**
  - Release `API.dll` (`2026-10-14T18:27:47+03:00`): `SHA256: DB0D940D62D640C1637954A2523F4F28DDE630407AF464C41F850A6ACC329AEE`
  - Release `PartyKernel.Application.dll` (`2026-10-14T18:25:40+03:00`): `SHA256: 4564780411622B2E1EADA0BC494F595DED62A60A16F9098CC7ABAC5B12593A93`
  - Release `PartyKernel.Infrastructure.dll` (`2026-10-14T18:26:16+03:00`): `SHA256: 9DE361FD109A6B726EA0D56FB09B9B11D0322177E147CCC03759A72693057B14`
  - Release `PartyKernel.Domain.dll` (`2026-10-14T18:25:22+03:00`): `SHA256: E770A0EBE46F19ED025F03E7FADF27EC47C169275BFFE4B79756AAFBCB121676`
  - Readiness probe `GET http://localhost:5179/health/ready` returned **HTTP 200** (`database: Healthy`, `modules: Healthy`, `stripe_webhooks: Healthy`, `redis: Healthy` in-memory fallback; `astraflow: Degraded` with 213 diagnostics warnings and 0 errors).
- **Isolated PostgreSQL 18.6 Runtime & Acceptance Target:**
  - Database: `SCRIPE_PARTY_E2E_20261013_RUNTIME` on `localhost:5432` (236 public tables, 123 EF migration-history rows, latest `20261013222212_AddPartyIdentityConcurrencyToken`).
  - Process-only overrides (`Database__*` and `SCRIPE_Database__*`) pinned the base connection and all 19 module connection strings exclusively to `SCRIPE_PARTY_E2E_20261013_RUNTIME`, with `SeedDatabase__Enabled=false`, `BackgroundJobs__Enabled=false`, and `Email__Provider=Dev`.
  - Post-E2E `pg_stat_activity` audit verified **7 active connections** on `SCRIPE_PARTY_E2E_20261013_RUNTIME` and **0 connections** on `SCRIPE_SHARED`.
  - Post-E2E read-only relational integrity audit on `SCRIPE_PARTY_E2E_20261013_RUNTIME`: `68` active `parties` (`46` `party_people` + `22` `party_organizations`), **`0` `orphan_parties_without_profile`**, `70` `contact_points`, `66` `contact_point_create_receipts`, `8` `party_roles`, and `6` `party_relationships`.
- **Reconciled Backend Automated Suites (Same Build & Database):**
  - `PartyKernel.Application.Tests`: **349/349 PASS** (`0 failed, 0 skipped`, including all 3 PostgreSQL relational acceptance tests).
  - `PartyKernelPostgreSqlApiAcceptanceTests`: **10/10 PASS** (`0 failed, 0 skipped`, against `SCRIPE_PARTY_E2E_20261013_RUNTIME`).
  - `PartyIdentityAuthorizationHttpTests`: **32/32 PASS** (`0 failed, 0 skipped`).
  - `PartyApiIdBoundaryTests`: **55/55 PASS** (`0 failed, 0 skipped`).
- **Reconciled Frontend & Architecture Verification:**
  - `scripe arch-check --json`: **0 critical/error findings** across `PartyKernel` / `party-kernel` (`FE-018` cross-submodule imports and `FE-024` `PartyPicker` viewmodel extraction resolved).
  - `party-kernel` Vitest suite: **60/60 PASS across 7 test files** (including Person `rowVersion` propagation from both Profile and Directory views, `initialFullName` pre-population, and `409 Conflict` profile/directory query invalidation tests).
  - `venue` Vitest suite: **178/178 PASS across 43 test files** (including `CustomerPickerService.test.ts` 7/7).
  - TypeScript strict compilation (`tsc --noEmit`): **0 errors**.
- **Frontend Remediations Verified Live:**
  1. **Person Update Concurrency (`rowVersion` & `409 Conflict` across Profile and Directory):** `PartyModel.ts`, `PartyProfile.ts`, `IPartyService.ts`, `PartyService.ts`, `IPartyRepository.ts`, `PartyRepository.ts`, `usePartyProfileViewModel.ts`, `usePartyDirectoryViewModel.ts`, `PartyDirectoryView.tsx`, and `EditPartyDialog.tsx` retain `canonicalProfile.rowVersion` captured when the edit dialog opens, pre-populate `initialFullName`, submit `rowVersion` on `PUT /api/v1/Parties/people/{id}`, render an inline concurrency alert (`role="alert"`) on `409 Conflict`, and automatically invalidate/refetch `["party-profile", partyId]` and `["parties-directory"]` so immediate retry succeeds (`204 No Content`).
  2. **Platform-Root Tenant Context Preservation (`tenant-context-provider.tsx`):** Removed the mount-time auto-discovery `useEffect` that forced platform admins with `tenants.drill_down` into the first tenant whenever `currentTenant === null`, preserving explicit platform-root context after `exitTenantWorld()`.
- **Unmocked Real-Browser E2E Acceptance (`e2e/contacts.spec.ts`):**
  - Executed via `pnpm --dir SCRIPE-Frontend exec playwright test e2e/contacts.spec.ts --project=chromium --reporter=list`: **4/4 PASS (46.9s)** using real `/login` UI form authentication and the local Windows DPAPI CliXml fixture (`party-kernel-e2e-alpha` and `party-kernel-e2e-beta`) with zero token injection and zero hardcoded credentials:
    1. *Tenant A Everyday Lifecycle (18.9s):* Real `/login` UI -> Organization create (`legalName` + `displayName` distinct on `/profile`) & Organization update (`PUT /api/v1/Parties/{id}`) -> Person create -> Person `rowVersion` concurrent update (`409 Conflict` on stale UI submit with inline `role="alert"` banner -> automatic profile refetch -> `204 No Content` on retry) -> ContactPoint Phone UI create + Email `Idempotency-Key` replay (`201`/`200` identical ID) & payload mismatch (`409 Conflict`) + ContactPoint update (`PUT /api/v1/contact-points/{id}`) + ContactPoint delete (`DELETE /api/v1/contact-points/{id}`) -> Role `Customer` assignment -> Relationship `Guardian` via `PartyPicker` -> Integrity audit (`GET /api/v1/Parties/integrity-audit` with `0` anomalies).
    2. *Tenant A/B Multi-Tenant Isolation & Anonymous Guard (7.2s):* Anonymous profile `GET` returns `401`; Tenant B `/login` UI; directory search returns `0` matches for Tenant A records; cross-tenant `GET /profile`, `PUT /Parties/people/{id}`, `PUT /Parties/{id}`, `DELETE /Parties/{id}`, and `GET /contact-points` return `404` and browser route renders `"Party Profile Not Found"`.
    3. *Universal PartyPicker Self-Relationship Guard (10.3s):* Self-relationship rejected in `AddRelationshipDialog` with `"A contact cannot have a relationship with itself."`.
    4. *Responsive Mobile Viewport & Arabic RTL Layout (6.2s):* `390x844` viewport (`scrollWidth <= clientWidth + 2`) and Arabic locale switcher (`dir="rtl"`).
- **Explicitly Tracked Provider & Role Boundaries:**
  - SQL Server and Oracle runtime migration execution remain **`NOT_RUN`** provider-specific release gates (PostgreSQL 18.6 migrations are runtime-verified).
  - Restricted non-admin FLS browser login remains **`NOT_RUN`** in live Chromium because the local DPAPI fixture provisions tenant administrators (`PartyIdentityAuthorizationHttpTests` 32/32 and `PartyKernel.Application.Tests` 349/349 verify restricted-permission and FLS masking behavior in the MVC/application pipeline).

---

## 1. Executive Summary & Platform Identity

**SCRIPE Contacts** (governed by the `PartyKernel` module) is the foundational multi-tenant identity and relationship platform for SCRIPE. It provides the definitive directory of real-world entities (Individuals and Legal Entities) that interact with sports venues, academies, tournaments, and CRM pipelines.

### 1.1 Separation of Concerns: Contacts vs. CRM

| Capability Domain | Owned by Contacts (`PartyKernel`) | Owned by CRM (`CRM Module`) |
|---|---|---|
| **Identity Core** | Canonical Party ID, Person (multicultural names), Organization (legal & commercial names). | Logical reference `{ TenantId, PartyId }` only. Zero shadow tables. |
| **Contact Methods** | Channels (Phone, Email, Fax, Other), primary flags, field-level access control. | Activity-associated communication logging (calls logged, emails sent). |
| **Business Roles** | Domain roles (`Customer`, `Booker`, `Payer`, `Partner`, `Vendor`, `AcademyOrganization`). | Sales stage categorization, lead temperature, pipeline status. |
| **Affiliations** | Structural relationships (`Guardian`, `EmergencyContact`, Person↔Org affiliation). | Account team hierarchy, deal stakeholders, buying committee roles. |
| **Commercial Lifecycle** | None. Pure party and contact persistence. | Leads, Opportunities, Pipelines, Conversion stages, Deal value. |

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

## 3. C1 Core Acceptance Scope & Contract

### 3.1 Contacts Directory (`PartyDirectoryView`)
- **Dual View Modes:** Responsive Table view with column truncation and responsive Grid card view.
- **Accurate Server Counts:** Stats chips (`All`, `People`, `Organizations`) consume server-side totals via `Promise.allSettled` queries against `getAll`, `lookupPeople`, and `lookupOrganizations` with `pageSize: 1`. Zero in-memory array filtering distortion.
- **Sorting & Filtering:** Client and server-aligned sorting (`name_asc`, `name_desc`, `newest`), search by name, and type filter tabs.
- **Empty & Error States:** Clear, honest guidance for empty search results and query recovery.

### 3.2 Typed Atomic Creation
- **Person (`POST /api/v1/Parties/people`):**
  - Requires verbatim `fullName` (multicultural support for single-token, Arabic, hyphenated, and complex honorifics).
  - Optional `displayName` (defaults to `fullName`).
  - Never forces or infers `givenName`/`middleNames`/`familyName`.
  - `Idempotency-Key` is optional for compatibility. Clients must generate one stable key per user intent and reuse it on uncertain retry; each new key or omitted key is a distinct create.
  - Phone/email are separate `POST /api/v1/contact-points` operations, not part of the Party+Person database transaction.
- **Organization (`POST /api/v1/Parties/organizations`):**
  - Requires `legalName`.
  - Optional `displayName` (commercial name).
  - The create DTO does not accept `taxId`; legal name and display name remain distinct. Phone/email are separate ContactPoint operations.
  - `Idempotency-Key` is optional for compatibility; clients should reuse a stable key for retries.
  - The create response `id` is the encrypted canonical `Party.Id`. Organization profile CRUD uses the separate encrypted `PartyOrganization.Id`: resolve it from `GET /v1/party-organizations?page=1&pageSize=100&search=...` (`item.partyId` matches the canonical Party ID), then call `PUT /v1/party-organizations/{organizationProfileId}` with `{ "partyId": "<canonical encrypted Party ID>", "legalName": "...", "taxId": null }`. Do not pass the Party ID as the route's organization profile ID.
- **Legacy create adapter (`POST /api/v1/Parties`):** Requires a supported `type` (`Person` or `Organization`) and matching subtype-create permission. It forwards to the atomic typed command and cannot create a root-only Party. The response carries `Deprecation: true`; keep the route until usage metrics and external consumers are reviewed.

### 3.2.1 Canonical Person Update
- `PUT /api/v1/Parties/people/{encryptedPartyId}` replaces the required `fullName` and optional `displayName`, `givenName`, `middleNames`, and `familyName`; omitted optional name parts are cleared. The Party type and tenant ownership are immutable. It also requires `rowVersion`, the 16-byte Base64 value returned by the current profile read.
- Requires both `parties.update` and `party-people.update`. A custom display label is preserved when the full name changes; a default display label follows the new full name. Success is `204`; invalid/cross-tenant identity is `404`, stale version or wrong type is `409`, and missing/malformed version or other validation failures are `422`.
- The legacy `PUT /api/v1/PartyPeople/{id}` remains available for legacy profiles and demographic updates. It cannot rename canonical FullName profiles through FirstName/LastName fields; those callers must use the typed route.

### 3.3 Universal PartyPicker (`PartyPicker`)
- **Enterprise Combobox:** Full ARIA compliance (`role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`).
- **Keyboard Navigation:** ArrowDown, ArrowUp, Enter to select, Escape to close.
- **Zero Token Leakage:** Renders clean display names and optional secondary legal/full names when different. Zero `#slice(0, 8)` token strings.
- **Responsive Viewport Containment:** Popover width set to `w-[calc(100vw-2rem)] sm:w-[420px] max-w-[420px]` to ensure zero horizontal scroll on mobile devices down to 390px (and 320px).
- **Inline Creation:** Quick-create modal access for Person and Organization within the picker popover.

### 3.4 360-Degree Contact Profile (`PartyProfileView`)
- **Identity Hero:** Initials badge, verified display name, immutable subtype indicator, and quick-copy canonical ID badge.
- **Completeness Tracker:** Dynamic score based on verified profile attributes (Full name, phone, email, active roles/affiliations).
- **Tabbed Workspaces:**
  1. *Contact Points:* Grouped view of phone numbers, emails, addresses with primary badges and direct actions.
  2. *Roles:* Business roles assigned to the party.
  3. *Affiliations & Relationships:* Guardians, emergency contacts, and corporate representatives.
  4. *Merge Candidates:* Review candidates flagged for potential duplication.

### 3.4.1 Everyday Contact Point & Relationship Workflows
- **ContactPoint Management (Add, Edit, Delete):**
  - Create via `POST /api/v1/contact-points` with optional idempotency key.
  - Update via `PUT /api/v1/contact-points/{id}` with `{ partyId, type, value, isPrimary, rowVersion? }` requiring `contact-points.update`. `partyId` is the encrypted canonical Party ID and is required by the current backend DTO; the backend validates that the target Party exists in the caller's tenant before saving.
  - Delete via `DELETE /api/v1/contact-points/{id}` requiring `contact-points.delete`.
- **Relationship Creation without Manual ID Entry:**
  - `AddRelationshipDialog` embeds `PartyPicker` for intuitive type-ahead directory search (Person / Organization) and selection.
  - Eliminates mandatory manual entry of encrypted tokens for everyday users.
  - Includes a secondary toggle to "Enter ID Manually" for edge-case recovery or cross-system lookup.

### 3.5 ContactPoint Idempotency & Partial-Save Resilience
- `POST /api/v1/contact-points` accepts an optional `Idempotency-Key`; same tenant/key/payload replays the canonical encrypted ContactPoint ID, while same key with a different payload returns `409`.
- A ContactPoint create persists the ContactPoint and its retry receipt in one PartyKernel save. It is a separate transaction from Party identity creation.
- **Venue CustomerPickerService Remediation (Closed):**
  - Organization creates forward caller-supplied `idempotencyKey` via `Idempotency-Key` HTTP header.
  - ContactPoint creation derives deterministic sub-keys (`${idempotencyKey}:phone`).
  - Swallowed errors eliminated: failures invoke `options.onContactPointFailure` or throw `PartialCustomerSaveError` exposing the created `partyId`, enabling safe recovery without ghost entities.

### 3.6 Internationalization & Responsive Design
- 100% key parity between English (`en`) and Arabic (`ar`) translation dictionaries.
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
