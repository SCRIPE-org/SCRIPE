# PartyKernel Contacts Core — Consolidated Execution Report

**Date:** 2026-10-13 (Africa/Cairo)  
**Workspace:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
**Branch:** `codex/partykernel-p1-atomic-identity-2026-10-08`  
**HEAD:** `10807dfefe26a881666fea0b3a7fdb210dc3e80a`  
**Delivery:** local only; no commit, push, PR, or remote write.

This is a consolidated record of the available execution notes and evidence from this task. It is not a raw transcript. Credentials, access tokens, database secrets, and setup links are intentionally excluded.

## Scope

Finish and verify the PartyKernel Contacts Core P1 identity/contact path locally. Preserve the existing backend architecture and local modifications. Do not build CRM, alter Venue/frontend source, alter monorepo gitlinks, or write to the shared database.

## Local repository state

The backend remained on the existing feature branch. No branch switch, reset, clean, stash, rebase, commit, or push was performed. At the last status check, these files were modified or untracked:

- `src/Core/Core.Infrastructure/Database/BaseDbContext.cs`
- `src/Core/Core.Infrastructure/Outbox/OutboxTableInitializer.cs`
- `src/Modules/Identity/Identity.Infrastructure/IdentityDbContextFactory.cs`
- `src/Modules/PartyKernel/PartyKernel.Infrastructure/PartyKernelDbContextFactory.cs`
- `tests/API.IntegrationTests/PartyKernel/PartyIdentityAuthorizationHttpTests.cs`
- `tests/PartyKernel.Application.Tests/Commands/CreateContactPointPostgreSqlAcceptanceTests.cs`
- `tests/API.IntegrationTests/PartyKernel/PartyKernelPostgreSqlApiAcceptanceTests.cs` (untracked)
- `tests/Core.Application.Tests/OutboxTableInitializerTests.cs` (untracked)

`git diff --check` completed with no whitespace errors. Git emitted a line-ending warning for `CreateContactPointPostgreSqlAcceptanceTests.cs` (LF will be replaced by CRLF on a future Git touch); the file was not normalized as part of this work. The diff stat for tracked files was 63 insertions and 4 deletions; the two untracked test files are not included in that stat.

## Implementation and verification recorded

### Code and automated tests

The recorded local verification from the implementation pass was:

- Release solution build: `dotnet build SCRIPE-Backend.slnx -c Release --no-restore --verbosity minimal -m:1` — **PASS**, exit 0, 0 errors, 6 existing `CS8981` migration warnings.
- PartyKernel Application tests — **PASS**, 317 passed, 0 failed, 0 skipped.
- PartyKernel API integration tests against the isolated PostgreSQL E2E database — **PASS**, 32 passed, 0 failed.
- Core Outbox initializer tests — **PASS**, 2 passed, 0 failed.

The working changes include isolated PostgreSQL API acceptance coverage, authorization coverage, contact-point acceptance coverage, tenant-filter behavior, and Outbox initializer coverage. This report does not claim SQL Server or Oracle runtime migration execution.

### Live local API / database checks

The local API listener at `127.0.0.1:5035` was exercised against the dedicated `SCRIPE_PARTY_E2E_20261013_RUNTIME` database. For the browser run, an in-memory Playwright route mapped the frontend configured API origin on port 5179 to 5035. `SCRIPE_SHARED` was not written. The API used the development email sender; no external email was sent. Two disposable tenant-scoped administrator accounts were created and activated with user authorization. Generated credentials remain in a local Windows CurrentUser DPAPI-protected fixture and are not reproduced here.

Observed live results:

- Two tenant-admin logins — **PASS**.
- Arabic one-token Person create and idempotent replay — **PASS**.
- Alpha Person profile read and Arabic full/display name round-trip — **PASS**.
- Alpha ContactPoint create and idempotent replay — **PASS**.
- Beta one-token Person create and profile read — **PASS**.
- Alpha administrator requesting Beta's profile — **PASS**, returned 404.
- The requests used fresh replay-protection nonce/timestamp headers and reused stable idempotency keys for retries.
- Synthetic `.invalid` email values were used for contact-point test records.

No credentials, access tokens, encrypted IDs, or setup URLs were printed in the evidence summary.

## Current API contract observed

- Person create: `POST /api/v1/parties/people` with a Person create payload containing `FullName` and optional display/structured-name fields.
- Profile read: `GET /api/v1/parties/{id}/profile` returns a typed, tenant-authorized profile. The observed shape exposes `id`, `type`, `displayName`, `fullName`, and `legalName` at the top level.
- ContactPoint create: `POST /api/v1/contact-points` with `PartyId`, `Type`, `Value`, and `IsPrimary`.
- Mutating requests require the API's replay-protection timestamp and nonce headers. `Idempotency-Key` was used for safe retries.
- Cross-tenant profile lookup was observed to return 404, avoiding disclosure of another tenant's record.

Organization endpoint behavior was inspected in prior execution notes at `POST /api/v1/Parties/organizations`; this live run did not create another Organization record.

## Compatibility and known limits

- Legacy `POST /api/v1/Parties` remains a compatibility path, but current source dispatches Person/Organization writes to the typed atomic commands; the PostgreSQL-backed HTTP regression test proves one matching subtype is persisted. No root-only success path was found in this adapter. The open item is external caller inventory and a measured sunset plan, not typed identity integrity on this route.
- Venue and Party Frontend source were not changed. Manual Playwright verified Tenant A login, actual Unicode Person create (201), profile read (200), Tenant B login, and Tenant B's 404 root lookup for the same encrypted ID. The browser stopped before a Tenant B profile request after the root lookup returned 404. ContactPoint UI write/readback/retry remains unverified. Preserve the compatibility adapter until any external callers are inventoried and a sunset window is agreed.
- The current backend evidence includes the PostgreSQL-backed API suite at 35/35, including same-key concurrency, last-slot quota race, and profile-insert failure rollback. Manual normal-login browser coverage is partial as listed above. SQL Server/Oracle provider runtime remains NOT RUN.
- No CRM entities, search/merge behavior, contact fuzzy matching, or business lifecycle refactors were added.
- No schema rewrite/backfill was executed. The pre-existing required `FirstName`/`LastName` compatibility and long-term FullName storage decision remain subject to the project name-storage decision and migration plan; no fabricated surname or destructive split was introduced here.
- Soft-delete/purge semantics were not broadened.

## Existing phase documents

This report consolidates the available evidence from:

- `CONTACTS_CURRENT.md`
- `CONTACTS_EXECUTION_LEDGER.md`
- `CONTACTS_RELEASE_EVIDENCE.md`
- `SESSION_SUMMARY.md`

It supplements rather than deletes those phase notes. No unrelated reports or docs were moved or removed.

## Next steps

1. Keep this diff local and review it before deciding whether to commit.
2. Complete any remaining authorization/quota/idempotency negative tests that are not covered by the cited test runs.
3. Agree the additive, non-destructive FullName/structured-name storage and legacy-data provenance decision before generating or applying a schema migration.
4. Measure external legacy-route use and plan its retirement after callers are verified on typed Person/Organization paths.
5. Run provider migration validation for PostgreSQL, SQL Server, and Oracle in isolated environments; report runtime status separately per provider.

## Resumed local verification (2026-10-13, latest run)

Local checkout: branch `codex/partykernel-p1-atomic-identity-2026-10-08`, HEAD `10807dfefe26a881666fea0b3a7fdb210dc3e80a`. At entry, the worktree already had 11 modified files and 2 untracked test files; all were preserved. This continuation added an isolated database-name guard to the already-modified ContactPoint PostgreSQL acceptance test and made no backend production-source changes. All work remains uncommitted.

- `dotnet build SCRIPE-Backend.slnx -c Release --no-restore -m:1 --verbosity minimal`: **PASS**, 0 warnings, 0 errors.
- `dotnet test tests/PartyKernel.Application.Tests/PartyKernel.Application.Tests.csproj --no-restore --verbosity minimal`: **318 passed, 3 skipped, 0 failed**. The three database acceptance cases were skipped in this first run because no test connection variable was set.
- Same-key API acceptance and authorization filter against isolated local PostgreSQL database `SCRIPE_PARTY_E2E_20261013_FINAL`: **35 passed, 0 failed**.
- PostgreSQL application acceptance filter against that same isolated database: **3 passed, 0 failed**. This includes Person/Organization persistence, Arabic one-token name roundtrip, idempotent concurrency, tenant scoping, and injected profile/receipt rollback.
- After adding the guard, `CreateContactPointPostgreSqlAcceptanceTests`: **1 passed, 0 failed, 0 skipped**, no compiler warnings. The fixture now rejects any connection whose database name is not prefixed `SCRIPE_PARTY_E2E_` before it writes or cleans test rows.
- `scripe arch-check --target backend -m PartyKernel`: **98/100**, 0 critical findings, 0 warnings, 14 informational XML-documentation findings.
- Exploratory broad API suite (excluding the PostgreSQL acceptance class) is **not a clean gate**: 134 failures included unavailable Docker/Testcontainers and an existing module-controller expectation mismatch. The focused PartyKernel API filter above passed; no unrelated suite failures were changed.
- Playwright skill server detection initially found no server. Frontend started locally with the installed npm script; a visible Playwright `/login` smoke first hit a Turbopack worker failure, then Webpack exposed a frontend runtime exception: `SYSTEM_TENANT_ID` is undefined in the admin identity module. The browser smoke therefore **failed** and no frontend source was changed. Previous successful browser evidence elsewhere in this file is historical and was not repeated in this continuation.
- API `.env.development` names `SCRIPE_SHARED`; it was not used for test writes. A separate `SCRIPE_PARTY_E2E_20261013_FINAL` database was created and targeted only through a process-local connection override. The PostgreSQL service is reachable; provider execution for SQL Server and Oracle remains **NOT RUN**.
- Latest recursive `reports/` inventory: **5 Markdown files and 0 non-Markdown artifacts**. No database, DLL, XML, JSON, font, script, or build output exists under `reports/`.

Backend identity/contact acceptance is evidenced by the focused test runs above. Joint release remains **NO-GO** until the frontend runtime issue, ContactPoint browser write/readback/retry, SQL Server/Oracle runtime checks, and external legacy-caller review are resolved.

## Local continuation: canonical Person update parity (2026-10-13)

- Added `PUT /api/v1/Parties/people/{encryptedPartyId}` for canonical full-name and optional structured-name replacement. The handler requires authenticated tenant context, verifies the tenant-owned root is `Person`, loads its matching active subtype through a tracked write lookup, preserves custom display labels, updates the default display label with the canonical full name, and commits both through the scoped PartyKernel DbContext. Cache invalidation covers `Parties:` and `PartyPeople:`.
- The legacy `PUT /api/v1/PartyPeople/{id}` now returns a conflict for canonical profiles instead of silently changing legacy structured columns while the canonical profile read stays stale. Legacy profiles without `FullName` retain the existing update behavior.
- Added handler tests for Unicode names, default/custom display names, tenant absence, cross-tenant not-found, type mismatch, and legacy update rejection; added a SQLite relational persistence/readback test and HTTP tests for the dual permission boundary and dispatch contract.
- Verification: `dotnet build SCRIPE-Backend.slnx -c Release --no-restore` **PASS** (0 warnings, 0 errors); `PartyKernel.Application.Tests` **327 passed, 3 skipped** (PostgreSQL-only cases were skipped because `SCRIPE_PARTYKERNEL_TEST_CONNECTION` was unset); `PartyIdentityAuthorizationHttpTests` **31 passed**; Person update HTTP subset **2 passed**; `git diff --check` **PASS** (only Windows LF/CRLF notices).
- Attempted the combined API/PostgreSQL acceptance filter; VSTest timed out connecting to its testhost after 90 seconds. PostgreSQL acceptance was therefore **NOT RUN in this continuation**. No shared `.env.development` database was dropped, recreated, or written by this continuation; no schema change or migration was needed for the Person update endpoint.
- All changes remain local and uncommitted on `codex/partykernel-p1-atomic-identity-2026-10-08`, HEAD `10807dfefe26a881666fea0b3a7fdb210dc3e80a`. `reports/` currently contains five Markdown reports and no non-Markdown artifacts.

## Latest local verification (2026-10-13)

- Release solution build: **PASS**, 0 errors. It emitted 14 transient MSB3026 copy-retry warnings because the temporary API host still held output assemblies; that host was stopped, and the subsequent tests completed successfully.
- `dotnet test tests/PartyKernel.Application.Tests/PartyKernel.Application.Tests.csproj -c Release --no-build`: **328 passed, 3 skipped, 0 failed**. The skipped tests require the PostgreSQL test connection.
- PostgreSQL application acceptance filter using only isolated `SCRIPE_PARTY_E2E_20261013_HOST`: **3 passed, 0 skipped** (same-key concurrency, canonical Person/Organization persistence and Arabic one-token roundtrip, injected Person subtype insert rollback).
- `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --filter "FullyQualifiedName~PartyIdentityAuthorizationHttpTests"`: **31 passed, 0 failed**.
- PostgreSQL API acceptance filter using only isolated `SCRIPE_PARTY_E2E_20261013_HOST`: **6 passed, 0 skipped**. The database name is enforced by the test runner guard; `.env.development` target `SCRIPE_SHARED` was not used for test writes.
- No schema change was introduced for canonical Person updates; no migration was required. SQL Server and Oracle runtime migrations remain **NOT RUN**.
- The API host was stopped after the runtime attempt. Frontend authenticated ContactPoint write/readback/retry, two-tenant browser validation, and external legacy-caller inventory remain open; joint C1 remains **NO-GO**.

## Owner-directed existing Development database run (2026-10-14)

This current-run update supersedes earlier claims in this report that the PostgreSQL runtime was unavailable and that the isolated E2E database was the only valid target. The owner directed use of the existing local Development database, and no Docker/isolated DB was used for this run.

- **Database and schema:** Existing `SCRIPE_SHARED` on local PostgreSQL 18.6. `scripe db update -m PartyKernel -e development` successfully applied the additive nullable `20261013222212_AddPartyIdentityConcurrencyToken` migration. A follow-up `scripe db status --all --json --env development` connected across all 17 module contexts and showed every listed migration applied. No `scripe db seed`, reset, repair, or drop was run; Communication's hosted initializer reported 0 templates created and 0 updated. SQL Server and Oracle runtime checks remain NOT_RUN.
- **API:** Running at `http://127.0.0.1:5179/api` through `scripe start backend --env development`; `API.dll` SHA256 `20B5E24AA44F9DF4A55DA11E509488AA77A9E7413114600C2D61B355D4F4AF70`. `/health/live` and `/health/ready` returned 200; database and module checks were healthy. Process-only overrides disabled seeding/jobs and forced Email provider Dev because `.env.local` overrides `.env.development` to Resend.
- **Live evidence:** Anonymous Person create, PartyPicker lookup, and profile reads each returned 401. Normal local superadmin browser authentication succeeded; the platform view shows 0 tenants and 1 platform administrator. No Tenant A/B user or Party records were created in this run. The previous DPAPI fixture belongs to the isolated E2E DB and is not valid evidence for `SCRIPE_SHARED`.
- **Frontend:** SCRIPE CLI start could not fetch pinned pnpm metadata from npm. The installed local Next.js webpack runtime served `/login` HTTP 200 without FE source edits. Authenticated navigation exposed frontend-owned settings sync errors (`/undefined/v1/customization/admins/settings` 404; Admin Settings JSON over the API's 200-character limit). Person update must continue to send profile `rowVersion` and refresh after 409.
- **Acceptance:** JOINT C1 remains **OPEN**. Provision/activate Tenant A/B on `SCRIPE_SHARED`, then have Antigravity verify the real browser workflow against this exact API hash and database. The live source-of-truth record is [CONTACTS_CURRENT.md](../../docs/contacts/CONTACTS_CURRENT.md), with [CONTACTS_RELEASE_EVIDENCE.md](../../docs/contacts/CONTACTS_RELEASE_EVIDENCE.md) and [CONTACTS_EXECUTION_LEDGER.md](../../docs/contacts/CONTACTS_EXECUTION_LEDGER.md) updated for detailed evidence. No credentials, tokens, encrypted IDs, or database connection strings were added to reports.
- `reports/` still contains only Markdown files; no database, DLL, JSON, XML, font, script, or build-output artifacts are present there.

## Owner-directed Development runtime follow-up (2026-10-14)

- Used the existing local Development PostgreSQL database `SCRIPE_SHARED`, as directed. API readiness check at `http://127.0.0.1:5179/api` returned HTTP 200; current Release `API.dll` SHA256 is `20B5E24AA44F9DF4A55DA11E509488AA77A9E7413114600C2D61B355D4F4AF70`. AstraFlow health remains Degraded with 213 warnings and no errors.
- Created one C1 acceptance tenant via the superadmin UI: `SCRIPE C1 Tenant A` (`C1TENANTA`), initial admin bound to the first owner-provided address, lifetime `sports-ultra` with development skip-payment override. The UI reported success and its tenant dashboard showed one pending admin invitation. The UI did not offer an `Arena` edition; it offered Starter, Pro and Ultra. No password was set and no setup token was retained. Delivery of the setup email is unverified.
- Second authorized tenant/admin creation is blocked by frontend tenant-context auto-discovery: the app enters the first tenant and its platform tenant wizard route resolves to Webhooks. `scripe tenant` exposes only list/clone/export. No raw database write, frontend edit, or account activation workaround was used.
- A duplicate `scripe start backend --env local --no-browser` reached existing `SCRIPE_SHARED` and ran startup migration/seeding initializers (including idempotent metadata updates) before failing to bind because the existing API already occupied port 5179. The API remained healthy. Same-day pre-attempt `scripe db status --all --json --env development` had reported all listed migrations applied; no post-attempt status check was performed.
- API project build passed (0 warnings/errors). Full solution build and tenant-scoped C1 test flows were not run in this continuation. No source files were modified.
- JOINT C1 remains **OPEN** until the second tenant is created, both owner-managed passwords are activated, tenant-scoped tests run against this build/database, and Antigravity confirms the same-build browser acceptance. See living evidence in `docs/contacts/CONTACTS_CURRENT.md`, `CONTACTS_EXECUTION_LEDGER.md`, and `CONTACTS_RELEASE_EVIDENCE.md`.
- **Credential exposure note:** A local configuration search accidentally printed secret values from `appsettings.local.json` into this task's tool output. They were not written to repository files or sent to an external service. Treat non-public credentials in that file as exposed and rotate the affected storage credentials; do not copy them into reports.
- **Tenant-auth evidence:** No `SCRIPE_SHARED` DPAPI tenant-admin fixture exists yet. The older fixture is bound to the isolated E2E DB and is invalid here. Startup logged two permission additions to the generated `C1TENANTA_SUPER_ADMIN` role, but their exact codes/effective permission set and a normal tenant-admin login were not verified.
