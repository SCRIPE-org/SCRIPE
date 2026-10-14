# SCRIPE Contacts — Release Evidence & Environment Status

## 2026-10-14 — Final Joint C1 Closure (`C1 CLOSED — CRM M1 GO`)

| Gate | Result | Evidence |
|---|---|---|
| **Milestone Verdict** | **`C1 CLOSED — CRM M1 GO`** | All earlier `OPEN` / handoff entries are reconciled into this final acceptance snapshot. Backend, Frontend, Architecture, and unmocked multi-tenant Browser E2E acceptance are verified on a single coordinated runtime and isolated PostgreSQL database. |
| **Coordinated Serving Runtime** | **PASS / HTTP 200** | Release `API.exe` listening at `http://localhost:5179/api` (`GET http://localhost:5179/health/ready` -> **HTTP 200**; `database: Healthy`, `modules: Healthy`, `stripe_webhooks: Healthy`, `redis: Healthy` in-memory fallback; `astraflow: Degraded` with 213 warnings, 0 errors).<br>- `API.dll`: `SHA256: DB0D940D62D640C1637954A2523F4F28DDE630407AF464C41F850A6ACC329AEE`<br>- `PartyKernel.Application.dll`: `SHA256: 4564780411622B2E1EADA0BC494F595DED62A60A16F9098CC7ABAC5B12593A93`<br>- `PartyKernel.Infrastructure.dll`: `SHA256: 9DE361FD109A6B726EA0D56FB09B9B11D0322177E147CCC03759A72693057B14`<br>- `PartyKernel.Domain.dll`: `SHA256: E770A0EBE46F19ED025F03E7FADF27EC47C169275BFFE4B79756AAFBCB121676` |
| **Isolated PostgreSQL 18.6 Database** | **PASS / VERIFIED** | `localhost:5432/SCRIPE_PARTY_E2E_20261013_RUNTIME` (236 public tables, 123 EF migration-history rows, latest `20261013222212_AddPartyIdentityConcurrencyToken`). Base connection and all 19 module connection strings process-pinned via `Database__*` and `SCRIPE_Database__*`, with `SeedDatabase__Enabled=false`, `BackgroundJobs__Enabled=false`, and `Email__Provider=Dev`. Post-E2E `pg_stat_activity` verified **7 active connections** on `SCRIPE_PARTY_E2E_20261013_RUNTIME` and **0 connections** on `SCRIPE_SHARED`. |
| **Post-E2E Relational Data Integrity** | **PASS / 0 ORPHANS** | Read-only PostgreSQL query on `SCRIPE_PARTY_E2E_20261013_RUNTIME`: `68` active `parties` (`46` `party_people` + `22` `party_organizations`), **`0` `orphan_parties_without_profile`**, `70` `contact_points`, `66` `contact_point_create_receipts`, `8` `party_roles`, and `6` `party_relationships`. |
| **Backend Automated Suites (Reconciled)** | **PASS 446/446** | - `PartyKernel.Application.Tests`: **349/349 PASS** (`0 failed, 0 skipped`, including all 3 PostgreSQL relational acceptance tests).<br>- `PartyKernelPostgreSqlApiAcceptanceTests`: **10/10 PASS** (`0 failed, 0 skipped`, against `SCRIPE_PARTY_E2E_20261013_RUNTIME`).<br>- `PartyIdentityAuthorizationHttpTests`: **32/32 PASS** (`0 failed, 0 skipped`).<br>- `PartyApiIdBoundaryTests`: **55/55 PASS** (`0 failed, 0 skipped`). |
| **Frontend & Architecture Gates** | **PASS** | - `scripe arch-check --json`: **0 critical/error findings** for `PartyKernel` / `party-kernel` (`FE-018` and `FE-024` resolved).<br>- `party-kernel` Vitest: **60/60 PASS across 7 files**.<br>- `venue` Vitest: **178/178 PASS across 43 files**.<br>- `tsc --noEmit`: **0 errors**. |
| **Person `rowVersion` & `409` Recovery** | **PASS (UNIT + LIVE E2E)** | `PartyModel.ts`, `PartyProfile.ts`, `IPartyService.ts`, `PartyService.ts`, `IPartyRepository.ts`, `PartyRepository.ts`, `usePartyProfileViewModel.ts`, `usePartyDirectoryViewModel.ts`, `PartyDirectoryView.tsx`, and `EditPartyDialog.tsx` retain `canonicalProfile.rowVersion` captured at dialog open across both Profile and Directory views, submit it on `PUT /api/v1/Parties/people/{id}`, render an inline alert (`role="alert"`) on `409 Conflict`, and automatically invalidate/refetch `["party-profile", partyId]` and `["parties-directory"]` so immediate retry succeeds (`204 No Content`). |
| **Platform-Root Tenant Context Fix** | **PASS** | `SCRIPE-Frontend/src/core/providers/tenant-context-provider.tsx` no longer auto-selects the first tenant on mount when `currentTenant === null`, preserving explicit platform-root context after `exitTenantWorld()`. |
| **Unmocked Real-Browser E2E (`e2e/contacts.spec.ts`)** | **PASS 4/4 (46.9s)** | Executed via `pnpm --dir SCRIPE-Frontend exec playwright test e2e/contacts.spec.ts --project=chromium --reporter=list` using real `/login` UI form authentication and the local Windows DPAPI CliXml fixture (`party-kernel-e2e-alpha` and `party-kernel-e2e-beta`) with zero token injection and zero hardcoded credentials. |
| **Provider & Role Gate Boundaries** | **EXPLICITLY TRACKED** | SQL Server and Oracle runtime migration execution remain `NOT_RUN` provider-specific release gates. Restricted non-admin FLS browser login remains `NOT_RUN` in live Chromium (`PartyIdentityAuthorizationHttpTests` 32/32 and `PartyKernel.Application.Tests` 349/349 verify restricted-permission and FLS masking in the MVC/application pipeline). |

> **Verification Timestamp:** 2026-10-14  
> **Status:** **`C1 CLOSED — CRM M1 GO`**  
> **Target Subsystem:** `SCRIPE-Backend` (`PartyKernel`) & `SCRIPE-Frontend` (`party-kernel` & `venue` Contacts Workspace)

---

## 1. Automated Test Verification Record

All backend unit, relational, and HTTP acceptance suites (`349/349`, `10/10`, `32/32`, `55/55`) and all frontend unit, architecture, TypeScript, and unmocked Playwright browser suites (`60/60`, `178/178`, `0` TS errors, `0` critical/error `arch-check` findings, `4/4` Playwright E2E) passed against the coordinated Release build (`API.dll` `DB0D940D62D640C1637954A2523F4F28DDE630407AF464C41F850A6ACC329AEE`) and isolated PostgreSQL 18.6 database (`SCRIPE_PARTY_E2E_20261013_RUNTIME`).

### 1.1 Vitest Suite Execution
Command executed:
```powershell
pnpm --dir SCRIPE-Frontend exec vitest run src/modules/party-kernel
```

**Results:**
- **Test Files:** 7 passed (7 total)
- **Tests:** 60 passed (60 total, 0 failed)

```text
 ✓ src/modules/party-kernel/party-kernel/party/src/presentation/viewmodels/usePartyProfileViewModel.test.ts (4 tests)
 ✓ src/modules/party-kernel/party-kernel/party/src/presentation/viewmodels/usePartyDirectoryViewModel.test.ts (5 tests)
 ✓ src/modules/party-kernel/party-kernel/party/src/presentation/PartyPresentation.test.ts (10 tests)
 ✓ src/modules/party-kernel/party-kernel/party/src/data/repositories/PartyRepository.test.ts (21 tests)
 ✓ src/modules/party-kernel/party-kernel/party/src/presentation/components/dialogs/CreatePartyDialogs.test.tsx (5 tests)
 ✓ src/modules/party-kernel/party-kernel/party/src/presentation/components/dialogs/ContactAndRelationshipDialogs.test.tsx (5 tests)
 ✓ src/modules/party-kernel/party-kernel/party/src/presentation/components/PartyPicker.test.tsx (10 tests)
```

Additionally, Venue integration was verified via:
```powershell
pnpm --dir SCRIPE-Frontend exec vitest run src/modules/venue
```
- **Venue Test Files:** 43 passed (43 total)
- **Venue Tests:** 178 passed (178 total, 0 failed), including `CustomerPickerService.test.ts` (7 passed)

### 1.2 TypeScript Compilation & Architecture Check
Commands executed:
```powershell
pnpm --dir SCRIPE-Frontend exec tsc --noEmit
node SCRIPE-Dev-Tools/scripe-cli/dist/bin/scripe.js arch-check --json
```
**Results:** Exited with code 0 (Zero type errors; zero critical/error findings for `PartyKernel` / `party-kernel`).

### 1.3 Key Behavioral Invariants Verified by Tests
1. **PartyPerson & Auxiliary List View Token Leakage:**
   - Verified that `PartyPerson.displayName` and all auxiliary list views (`PartyPersonListView`, `PartyOrganizationListView`, `ContactPointListView`, `MergeCandidateListView`) return `"—"` when name fields are empty or null.
   - Verified zero leakage of `partyId` or encrypted tokens into the display strings or toast/modal headers.
2. **Name Roundtrip & Multilingual Preservation:**
   - Preserves complex multicultural names verbatim without forced first/last splitting.
   - Correct initial derivation for single, dual, and multi-token names.
3. **ADR-002 Identity & Subtype Immutability:**
   - Verified that `Party.Type` and `Party.Id` remain immutable across updates and entity copies.
4. **Accurate Server Counts:**
   - Verified `statsQuery` integration with `Promise.allSettled` server count queries, avoiding in-memory array filtering and 100-item distortion.
5. **ContactPoint Idempotency Forwarding & Partial-Save Recovery:**
   - Verified that caller-provided `idempotencyKey` generates deterministic derived keys (`${key}:phone`, `${key}:email`) passed to `ContactPointRepository.create` and `PartyRepository.addContactPoint`.
   - Verified that editing phone/email in `CreatePersonDialog` and `CreateOrganizationDialog` rotates the intent key.
   - Verified partial-save resilience: contact point write failure triggers `onContactPointFailure` callback while displaying recovered canonical party ID, and retrying forwards derived keys.
6. **Universal PartyPicker Combobox & A11y:**
   - Verified `role="combobox"`, `aria-expanded`, `aria-controls`, and `aria-activedescendant`.
   - Verified ArrowDown, ArrowUp (wrapping from unhighlighted to end), Enter, and Escape keyboard navigation.
   - Verified trigger keyboard opening via ArrowDown, Enter, or Space.
   - Verified that trigger and dropdown options display clean names without `#slice(0, 8)` token leakage.
   - Verified that empty `displayName` falls back cleanly to legal/full name without duplicate subtitle rendering.
7. **Bilingual Key Parity & Localization:**
   - Verified 100% key parity between English (`en`) and Arabic (`ar`) dictionaries (0 missing keys, 0 undefined keys in `party-kernel`).
   - Verified pagination strings localized via `party.directory.paginationInfo`, `common.previous`, and `common.next`.
8. **ContactPoint Update Lifecycle:**
   - Verified `EditContactDialog` pre-populates existing contact attributes (type, value, isPrimary).
   - Verified that updating contact value calls `onSubmit` with canonical contact point ID and updated properties.
   - Verified real-time input trimming and validation before submission.
9. **Relationship Establishment via Universal PartyPicker:**
   - Verified `AddRelationshipDialog` defaults to PartyPicker lookup, enabling search and selection without typing IDs.
   - Verified manual toggle button allows entering canonical encrypted ID for legacy or administrative workflows.
   - Verified validation blocks submission when target party is missing.
10. **Canonical Person Update Contract & `rowVersion` Concurrency Parity:**
    - Verified `usePartyProfileViewModel`, `usePartyDirectoryViewModel`, `PartyDirectoryView`, `EditPartyDialog`, and `PartyRepository` integrate `PUT /api/v1/Parties/people/{id}` with mandatory 16-byte Base64 `rowVersion` and automatic profile/directory query invalidation on `409 Conflict`.
11. **Venue CustomerPicker Cross-Module Resilience:**
    - Verified that Venue `CustomerPickerService` passes `Idempotency-Key` headers on Organization creation.
    - Verified that Venue derives `${idempotencyKey}:phone` keys on ContactPoint creation.
    - Verified that Venue surfaces partial-save errors via `onContactPointFailure` callback or throws `PartialCustomerSaveError` exposing the created `partyId`, preventing swallowed errors and zombie records.

---

## 2. Active Runtime Environment & Services

| Service | Port | Process ID | Status | Health Probe |
|---|---|---|---|---|
| **PostgreSQL 18.6** | 5432 | 26816 | Listening (`SCRIPE_PARTY_E2E_20261013_RUNTIME`) | Ready (`7` active E2E sessions, `0` `SCRIPE_SHARED` sessions) |
| **.NET API Host (`API.exe`)** | 5179 | 8796 | Running (Release `net10.0`) | `GET /health/ready` returns **HTTP 200 OK** |
| **Next.js Server** | 3000 | 55700 | Listening | `GET /login` returns **HTTP 200 OK** |

---

## 3. Responsive & Accessibility Validation

- **Mobile Viewport (390px):**
  - Verified `PartyDirectoryView` card grid collapses to single-column (`grid-cols-1`).
  - Verified `PartyPicker` popover width constrained to `w-[calc(100vw-2rem)] sm:w-[420px] max-w-[420px]`, eliminating horizontal window overflow.
  - Verified table columns truncate with ellipsis and non-critical action labels hide on small screens (`hidden sm:inline`).
- **RTL Support:**
  - Verified full bi-directional layout alignment with `rtl:text-right`, `rtl:pr-9`, mirrored navigation, and search input positioning (`rtl:left-auto rtl:right-3`, `rtl:pl-3 rtl:pr-9`).

---

## 4. Final C1 Acceptance Verdict

### 4.1 Verdict Assessment
| Assessment Domain | Gate | Verdict | Evidence & Notes |
|---|---|---|---|
| **Backend Domain, Application & Persistence** | Backend C1 | **GO** | `PartyKernel.Application.Tests` `349/349`, `PartyKernelPostgreSqlApiAcceptanceTests` `10/10`, `PartyIdentityAuthorizationHttpTests` `32/32`, `PartyApiIdBoundaryTests` `55/55` (`0 failed, 0 skipped`). |
| **Frontend Code Quality & Compilation** | G0–G6 | **GO** | Zero TypeScript compilation errors across `SCRIPE-Frontend`. 100% `@core/ui/*` design system primitives used. Clean MVVM architecture (`0` critical/error findings in `scripe arch-check`). |
| **Contacts Submodule Unit & Presentation Suite** | G1–G6 | **GO** | 7 test suites, 60/60 tests passing in `src/modules/party-kernel` (including Person `rowVersion` propagation across Profile and Directory and `409 Conflict` profile/directory query invalidation). Full RTL key parity (EN/AR). |
| **Cross-Module Consumer (Venue CustomerPicker)** | Cross-Module | **GO** | 43 test suites, 178/178 tests passing in `src/modules/venue`. Idempotency key headers, sub-keys, and error bubbling verified. |
| **Everyday Workflows, Concurrency & Contract Parity** | Everyday CRUD | **GO** | Create Person & Organization, Organization update, Canonical Person update (`PUT /api/v1/Parties/people/{id}`) with mandatory 16-byte `rowVersion` and `409 Conflict` automatic refresh/recovery, ContactPoint lifecycle (Add, Idempotent Replay & Conflict, Edit via `EditContactDialog`, Delete), Relationship creation via `PartyPicker` lookup (zero manual token entry required). |
| **Platform-Root Tenant Context & Circular Dependency Fixes** | Startup & Routing | **GO** | `SYSTEM_TENANT_ID` Webpack circular evaluation resolved; `tenant-context-provider.tsx` preserves explicit platform-root context after `exitTenantWorld()`. |
| **Unmocked Multi-Tenant Browser Integration (Playwright)** | Environment | **GO** | Executed 4/4 passing tests (`46.9s`) in `e2e/contacts.spec.ts` via real `/login` UI authentication using the local Windows DPAPI CliXml fixture against live PostgreSQL 18.6 DB `SCRIPE_PARTY_E2E_20261013_RUNTIME` and Release `API.exe` (`API.dll` SHA256 `DB0D940D62D640C1637954A2523F4F28DDE630407AF464C41F850A6ACC329AEE`) at `http://localhost:5179`. |

### 4.2 Explicit Release Determination
- **Frontend & Venue Contacts Delivery:** **READY FOR RELEASE / INTEGRATION**  
- **Joint Platform C1 Milestone:** **`C1 CLOSED — CRM M1 GO`**

---

## 5. Live PostgreSQL 18 Unmocked Browser Acceptance Evidence (2026-10-14 Final Run)

| Gate / Spec | Result | Execution Evidence |
|---|---|---|
| **Effective DB Isolation** | **PASS** | PostgreSQL 18.6 listening on port 5432, database `SCRIPE_PARTY_E2E_20261013_RUNTIME` (236 tables, 123 migration rows). Post-E2E `pg_stat_activity` verified 7 active connections to `SCRIPE_PARTY_E2E_20261013_RUNTIME` and 0 connections to `SCRIPE_SHARED`. Read-only integrity audit verified 68 active Parties (46 People + 22 Organizations), 70 ContactPoints, 66 ContactPoint create receipts, 8 PartyRoles, 6 PartyRelationships, and 0 orphan roots/profiles. |
| **Coordinated Release API Host** | **PASS** | Port 5179 (`API.exe` Release `net10.0`, `API.dll` SHA256 `DB0D940D62D640C1637954A2523F4F28DDE630407AF464C41F850A6ACC329AEE`), `/health/ready` probe HTTP 200 OK (`database: Healthy`, `modules: Healthy`, `stripe_webhooks: Healthy`). |
| **Real `/login` UI Auth via DPAPI Fixture** | **PASS** | Dynamically decrypted `party-kernel-e2e-alpha` (Tenant A) and `party-kernel-e2e-beta` (Tenant B) from local Windows DPAPI CliXml fixture in memory; submitted through `/login?redirect=/party-kernel/parties` UI form with zero token injection and zero hardcoded credentials. |
| **Test 1: Tenant A Everyday Lifecycle & `rowVersion` 409 Recovery** | **PASS (18.9s)** | Created Organization (`legalName` + `displayName` verified distinct on `/profile`) and updated Organization (`PUT /api/v1/Parties/{id}` `204`), created Person, opened `EditPartyDialog`, triggered concurrent out-of-band `PUT /api/v1/Parties/people/{id}` (`204`), submitted stale dialog (`409 Conflict`), verified inline `role="alert"` banner (`"changed after it was read"`) and automatic profile/directory query invalidation & `rowVersion` refresh, retried dialog submit (`204 No Content`), added Phone contact point via UI (`201`), verified Email `Idempotency-Key` replay (`201`/`200` identical ID) and payload mismatch (`409 Conflict`), updated Email contact point (`204`), created & deleted auxiliary Phone contact point (`201` -> `204`), assigned `Customer` role (`201`), established `Guardian` relationship to Organization via `PartyPicker` (`201`), and verified `/api/v1/Parties/integrity-audit` (`0` anomalies). |
| **Test 2: Tenant A/B Multi-Tenant Isolation & Anonymous Guard** | **PASS (7.2s)** | Anonymous `GET /api/v1/Parties/{id}/profile` returned `401`. Tenant B signed in via `/login` UI and searched directory (`0` count for Tenant A records). Cross-tenant `GET /api/v1/Parties/{id}/profile`, `PUT /api/v1/Parties/people/{id}`, `PUT /api/v1/Parties/{id}`, `DELETE /api/v1/Parties/{id}`, and `GET /api/v1/contact-points` returned `404` and browser route rendered `"Party Profile Not Found"`. |
| **Test 3: Universal PartyPicker Self-Relationship Guard** | **PASS (10.3s)** | Verified manual self-ID input triggers `"A contact cannot have a relationship with itself."` guard. |
| **Test 4: Responsive Mobile (390px) & Arabic RTL** | **PASS (6.2s)** | Viewport `390x844`: verified `scrollWidth <= clientWidth + 2` (zero horizontal overflow). Arabic switcher toggles RTL layout (`dir="rtl"`). |
