# SCRIPE PartyKernel Contacts Core — Local Session Summary

Date: 2026-10-13 (Africa/Cairo)  
Workspace: `D:\01_PROJECTS\SCRIPE`  
Backend: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
Branch: `codex/partykernel-p1-atomic-identity-2026-10-08`  
HEAD observed: `10807dfefe26a881666fea0b3a7fdb210dc3e80a`

## Scope and delivery state

This folder collects the Contacts contract, execution ledger, and verification evidence created for the local PartyKernel work. The raw Codex conversation is not available as a workspace export; this file records its decisions and implementation status rather than claiming a verbatim transcript.

All work stayed local. No GitHub operation, remote Git operation, commit, push, PR, branch switch, reset, stash, or monorepo gitlink change was made. The pre-existing API process was left untouched. No credentials or connection strings are included here.

The existing branch contains the PartyKernel typed identity, idempotency, tenant, and API work. This continuation added database-backed coverage for legacy Party create dispatch, replay, payload mismatch conflict, and subtype coherence; the real PostgreSQL API fixture passes 3/3. The PartyKernel application suite passes 317/317 against the isolated local PostgreSQL database. No PartyKernel production source file was edited during this continuation.

## Backend contract for Frontend / Antigravity

- `POST /api/v1/Parties/people`: `{ "fullName": "أحمد", "displayName": "أحمد", "givenName": null, "middleNames": null, "familyName": null }`
- `POST /api/v1/Parties/organizations`: `{ "legalName": "Northstar Trading LLC", "displayName": "Northstar" }`
- Both return `201 { "id": "<encrypted canonical Party ID>" }`. Send a stable `Idempotency-Key` for each user intent and reuse it on retry.
- The legacy `POST /api/v1/Parties` remains temporarily compatible and dispatches Person/Organization creates to the typed atomic commands; current source has no root-only success path.
- Profile: `GET /api/v1/Parties/{encryptedPartyId}/profile`. Typed lookups: `/api/v1/Parties/people/lookup` and `/api/v1/Parties/organizations/lookup`.
- Contact methods are separate `POST /api/v1/contact-points` writes with encrypted `partyId`; Email/Phone values do not join the identity create transaction. Venue must retain the identity if contact creation fails, surface the partial result, and reconcile on retry.
- Permissions: Person create requires `parties.create` + `party-people.create`; Organization create requires `parties.create` + `party-organizations.create`; profile requires `parties.view` plus the matching subtype view permission; ContactPoint writes use `contact-points.create/update/delete`.
- Error status contracts: validation/quota `422`, unauthenticated `401`, forbidden `403`, invalid/missing/cross-tenant ID `404`, reused idempotency key with a different payload `409`.
- API IDs are encrypted at the boundary. Persist raw `PartyId` with `TenantId` internally; do not store encrypted tokens. The API does not accept request-body tenant authority.

## Enforced identity behavior

Person and Organization handlers stage Party root, matching profile, idempotency receipt, and quota usage on repositories that share the scoped PartyKernel DbContext. One EF `SaveChanges` call uses the relational transaction, so the identity and receipt commit together. ContactPoint and its receipt likewise commit in one save. Person full names are preserved; optional structured names are not fabricated. Organization legal name remains distinct from its Party display name. Type and subtype PartyId are immutable through ordinary update commands.

## Verification run

- PartyKernel `API.IntegrationTests` HTTP identity/contact authorization class: **29 passed, 0 failed** from a fresh isolated build. This fixture uses a test mediator and proves MVC/authentication/authorization/ID-boundary behavior.
- Combined API authorization and actual-handler PostgreSQL API acceptance: **32 passed, 0 failed** (29 HTTP authorization/ID-boundary tests plus 3 PostgreSQL-backed HTTP scenarios). The latter persists typed Person and Organization profiles and a ContactPoint, checks profile and foreign-tenant reads, and verifies legacy `POST /api/v1/Parties` creates exactly one matching subtype for both types, replays the same encrypted Party ID for the same idempotency key, and returns 409 for a different payload under that key.
- `PartyKernel.Application.Tests`: **317 passed, 0 failed, 0 skipped** against local loopback PostgreSQL database `SCRIPE_PARTY_E2E_20261012`.
- That suite includes PostgreSQL identity-create failure injection: when the Person subtype insert fails, Party root, Person row, idempotency receipt, and quota usage are rolled back; it also verifies same-key concurrency replay and Arabic one-token name preservation without fake structured names.
- Focused `CreateContactPointPostgreSqlAcceptanceTests`: **1 passed** against that isolated DB. It verifies Email and Phone readback, same-key concurrent replay, foreign-tenant invisibility, and receipt-insert rollback leaving no ContactPoint/receipt while preserving the Party.
- Full backend Release build passed earlier in an isolated output directory; the fresh API integration test build also rebuilt its project references successfully. The only reported warnings were unrelated lowercase Integrations migration type names (`CS8981`).
- SCRIPE CLI PartyKernel architecture scan: **98/100**, 0 critical, 0 warnings, 14 informational. CLI local PartyKernel migration status: **9 applied, 0 pending**.
- SQL Server and Oracle runtime migration validation: **NOT RUN**. The earlier API health observation is historical. A fresh normal host launch against the isolated PartyKernel E2E database failed during host-wide Identity auto-migration/seeding (duplicate inbox index, then missing `admins` table) and did not bind. A `MODULE_NAME=PartyKernel` host attempt also failed DI validation for handlers belonging to inactive modules before binding. No cross-module core fix was made. The isolated database may now have partial Identity schema and should not be described as pristine. The pre-existing API process observed holding Release binaries exited without being terminated by this work; no listener is currently available.

The first sandboxed VSTest attempt timed out because the child `testhost.exe` could not connect over local loopback. With local test-host IPC permitted, the fresh isolated test run discovered and passed all 29 tests. An intermediate test-only rebuild reused stale dependencies and failed before tests; rebuilding all project references into the isolated output resolved that mismatch.

## Release decision and next action

**Backend C1 API/database tests pass; joint C1 remains NO-GO.** Backend unit/relational tests, HTTP authorization tests, actual-handler API/PostgreSQL tests, and targeted PartyKernel/Venue frontend tests pass. Missing evidence is normal login and a browser journey across two tenant admin accounts against the pinned API/database, plus external legacy-consumer review. PartyKernel's frontend repository now handles partial-contact retries, but Venue's separate quick-create service still lacks Organization/ContactPoint idempotency keys and suppresses ContactPoint failures. Do not claim the complete Contacts module or joint C1 is finished.

Antigravity should use `CONTACTS_CURRENT.md` as the API contract, patch only its owned Venue/Party frontend paths, then run create → safe profile read → contact write/readback → retry → cross-tenant NotFound against the pinned local API/database. Report a contact-write failure without deleting or silently duplicating the Party. Keep generic legacy `POST /Parties` until external consumers are inventoried and a sunset is agreed.

CRM remains out of scope. Bounded Contacts Product Excellence backend requirements are in `CONTACTS_CURRENT.md` and require a separate product decision before schema or CRM work.

## Verification continuation (2026-10-13)

- Current isolated PostgreSQL API filter: **35 passed, 0 failed**. This adds persisted-DB race coverage for same-key encrypted-ID convergence and last-slot quota enforcement, plus failure-injection rollback of the Party, Person profile, idempotency receipt, and quota increment.
- Current PartyKernel application filter: **317 passed, 0 failed, 0 skipped**. Direct Release solution build: **0 warnings, 0 errors**.
- The same-key and quota tests use independent HTTP requests against PostgreSQL and passed; both use random tenant IDs with fixture cleanup.
- No Playwright spec exists in the configured frontend `e2e` directory. A normal-login browser run is still NOT RUN. SQL Server/Oracle runtime migration validation remains NOT RUN.
- Removed the generated build-output folder under `reports/PartyKernel_Contacts_Core`; the folder now contains only five Markdown reports.

## Live browser evidence superseding earlier status (2026-10-13)

- Manual Playwright against the user's local frontend/API: Tenant A and Tenant B normal logins returned HTTP 200; Tenant A's existing Person profile returned HTTP 200.
- Tenant B's attempt to navigate to Tenant A's encrypted Party route produced HTTP 404 from `GET /api/v1/Parties/{id}` before the frontend issued `/profile`. This is a tenant-hidden root lookup in the browser. Direct profile-path denial was not observed in this browser run; API integration tests provide the separate authorization evidence.
- The existing disposable Person was reused; the latest browser run created no records. No frontend source or Playwright spec changed. The reports folder remains five Markdown files only.
- The API is reachable on local port 5035 when tested with local-network permission. `GET /health` returns 401. The DB process target was isolated `SCRIPE_PARTY_E2E_20261013_RUNTIME`; no shared DB was targeted.
- SQL Server/Oracle runtime validation, the browser ContactPoint write/readback/retry flow, and external legacy-consumer review remain open. Joint C1 remains NO-GO. The previous report statement that browser execution was entirely NOT RUN is superseded by the limited results above.

## Final Person browser acceptance superseding the previous partial result (2026-10-13)

- Manual Playwright real-browser flow: Tenant A login **200**, actual Unicode Person create **201**, safe profile read **200**; Tenant B login **200**, same encrypted Party root lookup **404**. Result **PASS**.
- One synthetic Person remains in the isolated test DB `SCRIPE_PARTY_E2E_20261013_RUNTIME`. No shared/production DB, frontend file, or Playwright spec was changed.
- ContactPoint UI write/readback/retry was not verified. The direct Contact Points page and Add dialog rendered Party ID, Type, Value, and Primary fields, but no save was submitted. Backend PostgreSQL ContactPoint acceptance tests remain PASS. SQL Server/Oracle runtime and external legacy consumer review remain NOT RUN/open; joint C1 remains NO-GO.
- Final recursive `reports/` inventory: **5 Markdown files, 0 non-Markdown/screenshot artifacts**. The reports folder is clean.
