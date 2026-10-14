# SCRIPE Contacts — Execution & Verification Ledger

## 2026-10-14 — Final Joint C1 Closure (`C1 CLOSED — CRM M1 GO`)

- **Milestone Verdict:** **`C1 CLOSED — CRM M1 GO`** (All earlier `OPEN` / handoff entries in this ledger are reconciled into this final acceptance snapshot).
- **Coordinated Serving Runtime:**
  - Release `API.exe` listening at `http://localhost:5179/api` (`GET http://localhost:5179/health/ready` -> **HTTP 200**).
  - Release `API.dll` (`2026-10-14T18:27:47+03:00`): `SHA256: DB0D940D62D640C1637954A2523F4F28DDE630407AF464C41F850A6ACC329AEE`
  - Release `PartyKernel.Application.dll` (`2026-10-14T18:25:40+03:00`): `SHA256: 4564780411622B2E1EADA0BC494F595DED62A60A16F9098CC7ABAC5B12593A93`
  - Release `PartyKernel.Infrastructure.dll` (`2026-10-14T18:26:16+03:00`): `SHA256: 9DE361FD109A6B726EA0D56FB09B9B11D0322177E147CCC03759A72693057B14`
  - Release `PartyKernel.Domain.dll` (`2026-10-14T18:25:22+03:00`): `SHA256: E770A0EBE46F19ED025F03E7FADF27EC47C169275BFFE4B79756AAFBCB121676`
- **Isolated PostgreSQL 18.6 Database (`SCRIPE_PARTY_E2E_20261013_RUNTIME`):**
  - Base connection and all 19 module connection strings process-pinned via `Database__*` and `SCRIPE_Database__*` to `localhost:5432/SCRIPE_PARTY_E2E_20261013_RUNTIME` with `SeedDatabase__Enabled=false`, `BackgroundJobs__Enabled=false`, and `Email__Provider=Dev`.
  - Post-E2E `pg_stat_activity` check verified **7 active connections** on `SCRIPE_PARTY_E2E_20261013_RUNTIME` and **0 connections** on `SCRIPE_SHARED`.
  - Post-E2E read-only relational integrity audit: `68` active `parties` (`46` `party_people` + `22` `party_organizations`), **`0` `orphan_parties_without_profile`**, `70` `contact_points`, `66` `contact_point_create_receipts`, `8` `party_roles`, and `6` `party_relationships`.
- **Reconciled Test & Architecture Gates:**
  - `PartyKernel.Application.Tests`: **349/349 PASS** (`0 failed, 0 skipped`, including all 3 PostgreSQL relational acceptance tests).
  - `PartyKernelPostgreSqlApiAcceptanceTests`: **10/10 PASS** (`0 failed, 0 skipped`, against `SCRIPE_PARTY_E2E_20261013_RUNTIME`).
  - `PartyIdentityAuthorizationHttpTests`: **32/32 PASS** (`0 failed, 0 skipped`).
  - `PartyApiIdBoundaryTests`: **55/55 PASS** (`0 failed, 0 skipped`).
  - `scripe arch-check --json`: **0 critical/error findings** for `PartyKernel` / `party-kernel` (`FE-018` and `FE-024` resolved).
  - `party-kernel` Vitest suite: **60/60 PASS across 7 test files**.
  - `venue` Vitest suite: **178/178 PASS across 43 test files**.
  - `tsc --noEmit`: **0 errors**.
  - Unmocked Real-Browser E2E (`e2e/contacts.spec.ts`): **4/4 PASS (46.9s)** via real `/login` UI form authentication using the local Windows DPAPI CliXml fixture (`party-kernel-e2e-alpha` and `party-kernel-e2e-beta`) with zero token injection and zero hardcoded credentials.

> **Last Updated:** 2026-10-14  
> **Status:** **`C1 CLOSED — CRM M1 GO`**  
> **Lead Agent:** Antigravity (Frontend Lead) & Codex (Backend Lead)  
> **Tracking Scope:** PartyKernel Backend (`SCRIPE-Backend/src/Modules/PartyKernel/`) & Frontend Submodules (`SCRIPE-Frontend/src/modules/party-kernel/`)

---

## 1. Execution Slices & Deliverable Gates

| Slice | Focus Area | Status | Deliverables & Verification Evidence |
|---|---|---|---|
| **G0** | **Architecture & Boundary Audit** | ✅ Complete | - Verified 7 PartyKernel submodules (`party`, `party-person`, `party-organization`, `contact-point`, `party-role`, `party-relationship`, `merge-candidate`).<br>- Confirmed DI wiring and Clean Architecture MVVM layers.<br>- Identified backend controller endpoints and permission constants. |
| **G1** | **Directory & Core Typed Creation** | ✅ Complete | - Removed partyId fallback from `PartyPerson.displayName` and list views (zero token leakage).<br>- Replaced client-side array filter in `usePartyDirectoryViewModel` with `Promise.allSettled` queries against `getAll`, `lookupPeople`, and `lookupOrganizations` with `pageSize: 1`.<br>- Verified atomic Person and Organization create routing in `PartyRepository`. |
| **G2** | **ContactPoints Reconciliation & Idempotency** | ✅ Complete | - Wired `Idempotency-Key` header into `ContactPointService.create` and `ContactPointRepository.create`.<br>- Implemented derived idempotency keys (`${idempotencyKey}:phone`, `${idempotencyKey}:email`) in `PartyRepository.createPerson`, `createOrganization`, and `addContactPoint`.<br>- Dialogs rotate keys on phone/email changes and forward derived keys on partial-save retry.<br>- Verified non-blocking partial save error handling (`onContactPointFailure`) with user-facing recovery banner and retry button. |
| **G3** | **Universal PartyPicker & Label Sanitization** | ✅ Complete | - Refined `PartyPicker.tsx` with full ARIA combobox pattern (`role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`).<br>- Implemented keyboard navigation (ArrowDown, ArrowUp wrap, Enter, Escape).<br>- Fixed duplicate subtitle rendering when `displayName` is empty or matches legal/full name.<br>- Removed raw token `#slice(0, 8)` leakage from `PartyPicker` trigger and dropdown list.<br>- Fixed token suffix leakage in `lookupParties`/`lookupOrganizations` across all 6 submodule viewmodels.<br>- Confirmed mobile popover containment (`max-w-[420px]`, `w-[calc(100vw-2rem)]`). |
| **G4** | **360° Profile, RTL & Verification Suite** | ✅ Complete | - Verified `PartyProfileView` identity card, completeness tracker, tabbed sections, and dialogs.<br>- Verified RTL search layout (`rtl:right-3`, `rtl:pr-9`) and localized pagination in `PartyDirectoryView`.<br>- Verified 100% EN/AR translation key parity (0 missing keys, 0 undefined keys in `party-kernel`).<br>- Created `PartyPicker.test.tsx` and `CreatePartyDialogs.test.tsx`. |
| **G5** | **Everyday Workflows, Venue Alignment & Contract Parity** | ✅ Complete | - Resolved `SYSTEM_TENANT_ID` circular dependency exception in AdminTransfer / Identity Core.<br>- Implemented Venue `CustomerPickerService` remediation with Organization idempotency key header, derived `${idempotencyKey}:phone` keys, and `PartialCustomerSaveError` / `onContactPointFailure` error propagation.<br>- Integrated Codex Person update contract (`PUT /api/v1/Parties/people/{id}`) into `PartyService`, `PartyRepository`, and `EditPartyDialog`.<br>- Integrated ContactPoint update contract (`PUT /api/v1/contact-points/{id}`) into `ContactPointService`, `PartyRepository`, `usePartyProfileViewModel`, and created `EditContactDialog`.<br>- Integrated `PartyPicker` into `AddRelationshipDialog` eliminating manual ID requirement while preserving manual input toggle fallback. |
| **G6** | **Person `rowVersion` Concurrency, Platform-Root Tenant Context, Clean `arch-check` & Unmocked Browser E2E** | ✅ Complete | - Threaded 16-byte Base64 `rowVersion` from `GET /api/v1/Parties/{id}/profile` through `PartyModel.ts`, `PartyProfile.ts`, `IPartyService.ts`, `PartyService.ts`, `IPartyRepository.ts`, `PartyRepository.ts`, `usePartyProfileViewModel.ts`, `usePartyDirectoryViewModel.ts`, `PartyDirectoryView.tsx`, and `EditPartyDialog.tsx`, with `initialFullName` pre-population and automatic query invalidation/refetch of `["party-profile", partyId]` and `["parties-directory"]` on `409 Conflict`.<br>- Fixed platform-root tenant context auto-discovery in `tenant-context-provider.tsx` so exiting a tenant preserves platform-root context.<br>- Resolved `FE-018` cross-submodule imports and `FE-024` `PartyPicker` viewmodel extraction (`usePartyPickerViewModel.ts`); `scripe arch-check --json` reports **0 critical/error findings** for `PartyKernel`.<br>- Expanded `party-kernel` Vitest suite to **60/60 passing across 7 files** and verified `PartyApiIdBoundaryTests` **55/55 passing**.<br>- Executed unmocked Playwright E2E (`e2e/contacts.spec.ts`) via real `/login` UI authentication using local DPAPI CliXml fixture against Release `API.dll` (`DB0D940D62D640C1637954A2523F4F28DDE630407AF464C41F850A6ACC329AEE`) and `SCRIPE_PARTY_E2E_20261013_RUNTIME`: **4/4 PASS (46.9s)**. |

---

## 2. Submodule Implementation & Quality Status

| Submodule | Layer Completeness | Token Leak Audit | Test Coverage | Status |
|---|---|---|---|---|
| **`party`** | Domain, Data, Presentation (Directory, Profile, Picker, Sheets, Dialogs) | ✅ Verified (Zero tokens in names/labels/pagination) | 60 tests passing across 7 suites | **PRODUCTION READY** |
| **`party-person`** | Domain, Data, Presentation (ViewModel, CRUD List, Mappers) | ✅ Fixed (`displayName` fallback, list view, and `lookupParties` label) | Tested via Entity, Dialog, and Repository suites | **PRODUCTION READY** |
| **`party-organization`** | Domain, Data, Presentation (ViewModel, CRUD List, Mappers) | ✅ Fixed (`legalName` fallback, list view, and `lookupOrganizations` label) | Tested via Entity, Dialog, and Repository suites | **PRODUCTION READY** |
| **`contact-point`** | Domain, Data, Presentation (Service, Repo with Idempotency) | ✅ Fixed (list view fallback and `lookupParties` label) | Tested via Repository sub-writes, Dialog retries, and API contract | **PRODUCTION READY** |
| **`party-role`** | Domain, Data, Presentation (ViewModel, CRUD List) | ✅ Fixed (`lookupParties` label) | Tested via Composite Profile suite | **PRODUCTION READY** |
| **`party-relationship`** | Domain, Data, Presentation (ViewModel, CRUD List) | ✅ Fixed (`lookupParties` label) | Tested via Composite Profile suite | **PRODUCTION READY** |
| **`merge-candidate`** | Domain, Data, Presentation (ViewModel, Review List) | ✅ Fixed (list view fallback and `lookupParties` label) | Tested via Composite Profile suite | **PRODUCTION READY** |

---

## 3. Specific Defects Remediated

1. **PartyPerson & Auxiliary List View Token Leakage:**
   - *Files:* `PartyPerson.ts`, `PartyPersonListView.tsx`, `PartyOrganizationListView.tsx`, `ContactPointListView.tsx`, `MergeCandidateListView.tsx`
   - *Fix:* Removed `partyId` and `primaryPartyId` fallbacks. Empty names and descriptions now safely resolve to localized `"—"`.
2. **Stats Chip Count Distortion:**
   - *File:* `usePartyDirectoryViewModel.ts`
   - *Fix:* Replaced 100-item in-memory filter with `Promise.allSettled` server count queries (`pageSize: 1`), providing exact server counts regardless of directory scale.
3. **ContactPoint Idempotency Omission & Dialog Retry Key Drift:**
   - *Files:* `ContactPointService.ts`, `ContactPointRepository.ts`, `PartyRepository.ts`, `CreatePersonDialog.tsx`, `CreateOrganizationDialog.tsx`
   - *Fix:* Added `idempotencyKey?: string` to interfaces, passed `Idempotency-Key` HTTP header to backend, wired derived keys (`${key}:phone`, `${key}:email`) into atomic creation and `addContactPoint`. In dialogs, included phone/email in intent payload hashing and forwarded derived keys on partial-save retry.
4. **PartyPicker Subtitle Duplication & Accessibility:**
   - *File:* `PartyPicker.tsx`, `usePartyPickerViewModel.ts`
   - *Fix:* Guarded secondary subtitle condition so it only renders when `displayName` is truthy and distinct from `fullName`/`legalName`. Added ARIA combobox pattern, ArrowUp wrap, trigger keyboard opening, mobile viewport constraint, and removed `#slice(0, 8)` token strings.
5. **Auxiliary ViewModel Token Leakage:**
   - *Files:* `usePartyPersonViewModel.ts`, `usePartyOrganizationViewModel.ts`, `useContactPointViewModel.ts`, `usePartyRoleViewModel.ts`, `usePartyRelationshipViewModel.ts`, `useMergeCandidateViewModel.ts`
   - *Fix:* Replaced `${displayName} (${id.slice(0, 8)}…)` pattern with sanitized `displayName || fullName || "—"`.
6. **Directory RTL Alignment & Localized Pagination:**
   - *File:* `PartyDirectoryView.tsx`
   - *Fix:* Added RTL directional classes (`rtl:left-auto rtl:right-3`, `rtl:pl-3 rtl:pr-9`) to search input and wired localized strings for `party.directory.paginationInfo`, `common.previous`, and `common.next`.
7. **`SYSTEM_TENANT_ID` Circular Webpack Evaluation Exception:**
   - *Files:* `src/modules/admin/identity/core/index.ts`, `useAdminTransferViewModel.ts`, `AdminTransferDialog.tsx`
   - *Fix:* Broken the circular evaluation chain between AdminTransferDialog and Identity Core by moving Tenant entity exports above view exports and importing `Tenant` directly from its submodule domain entity path.
8. **Venue CustomerPickerService Swallowed Secondary Write Errors & Missing Idempotency Keys:**
   - *Files:* `ICustomerPickerService.ts`, `CustomerPickerService.ts`, `ICustomerRepository.ts`, `CustomerRepository.ts`
   - *Fix:* Added `CustomerCreateOptions` (`idempotencyKey?: string`, `onContactPointFailure?: (error, partyId) => void`). Wired `Idempotency-Key` header for Organization creates and derived `${idempotencyKey}:phone` for contact point creation. Replaced swallowed exceptions with `onContactPointFailure` callback invocation or thrown `PartialCustomerSaveError` preserving the created `partyId`.
9. **Person Canonical Update Route Parity:**
   - *Files:* `party.endpoints.ts`, `IPartyService.ts`, `PartyService.ts`, `IPartyRepository.ts`, `PartyRepository.ts`, `usePartyProfileViewModel.ts`, `EditPartyDialog.tsx`
   - *Fix:* Integrated `PUT /api/v1/Parties/people/{id}` route accepting `{ fullName, displayName, givenName, middleNames, familyName, rowVersion }` with `parties.update` and `party-people.update` permissions, avoiding 409 conflict from legacy endpoint.
10. **ContactPoint Update Missing in Presentation Layer:**
    - *Files:* `IPartyRepository.ts`, `PartyRepository.ts`, `usePartyProfileViewModel.ts`, `PartyProfileView.tsx`, `EditContactDialog.tsx`
    - *Fix:* Integrated `PUT /api/v1/contact-points/{id}`. Created `EditContactDialog` using `@core/ui/*` primitives, wired edit button into contact cards, and exposed `handleUpdateContact` in ViewModel.
11. **Relationship Creation Required Raw Encrypted IDs:**
    - *Files:* `AddRelationshipDialog.tsx`
    - *Fix:* Integrated `PartyPicker` for target party selection, allowing operators to search and select contacts without knowing or pasting encrypted tokens, while maintaining a manual entry fallback toggle.
12. **Person Update Concurrency (`rowVersion`) & Stale `409 Conflict` Recovery across Profile and Directory:**
    - *Files:* `PartyModel.ts`, `PartyProfile.ts`, `IPartyService.ts`, `PartyService.ts`, `IPartyRepository.ts`, `PartyRepository.ts`, `usePartyProfileViewModel.ts`, `usePartyDirectoryViewModel.ts`, `PartyDirectoryView.tsx`, `EditPartyDialog.tsx`
    - *Fix:* Retained 16-byte Base64 `rowVersion` from `GET /api/v1/Parties/{id}/profile` when opening `EditPartyDialog` from either Profile or Directory, pre-populated `initialFullName`, required `rowVersion` in `PUT /api/v1/Parties/people/{id}`, matched canonical backend 409 conflict error messages (`"changed after it was read"`), and invalidated/refetched `["party-profile", partyId]` and `["parties-directory"]` on `409 Conflict` so immediate retry succeeds with the updated `rowVersion`.
13. **Platform-Root Tenant Context Auto-Discovery Redirect (`tenant-context-provider.tsx`):**
    - *Files:* `src/core/providers/tenant-context-provider.tsx`
    - *Fix:* Removed mount-time auto-discovery `useEffect` that forced platform admins with `tenants.drill_down` into the first tenant whenever `currentTenant === null`, preserving explicit platform-root context after `exitTenantWorld()`.
14. **PartyKernel Frontend Architecture Boundary Cleanliness (`FE-018` & `FE-024`):**
    - *Files:* `PartyProfile.ts`, `PartyRepository.ts`, `PartyRepository.test.ts`, `usePartyProfileViewModel.ts`, `EditContactDialog.tsx`, `ContactAndRelationshipDialogs.test.tsx`, `PartyPresentation.test.ts`, `PartyPicker.tsx`, `usePartyPickerViewModel.ts`
    - *Fix:* Replaced cross-submodule `@modules/party-kernel/...` imports with relative submodule imports and extracted `PartyPicker` query/mutation logic into `usePartyPickerViewModel.ts`, achieving **0 critical/error findings** in `scripe arch-check --json`.
15. **Backend `PartyApiIdBoundaryTests` Legacy `PartiesController.Create` `HttpContext` Initialization:**
    - *File:* `SCRIPE-Backend/tests/API.UnitTests/PartyKernel/PartyApiIdBoundaryTests.cs`
    - *Fix:* Assigned `ControllerContext = new ControllerContext { HttpContext = new DefaultHttpContext() }` in `CreateLegacyParty` so `Response.Headers["Deprecation"] = "true"` in `PartiesController.Create` executes cleanly in unit tests (**55/55 PASS**).
