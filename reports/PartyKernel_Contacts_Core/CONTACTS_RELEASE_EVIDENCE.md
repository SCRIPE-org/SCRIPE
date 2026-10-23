# Contacts release evidence (local execution)

Date: 2026-10-13. Workspace: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

## Source state

- Branch: `codex/partykernel-p1-atomic-identity-2026-10-08`.
- Starting HEAD observed: `10807dfefe26a881666fea0b3a7fdb210dc3e80a` (local commit authored by Seif Moustafa); no checkout/switch/remote Git operation.
- This continuation began with three existing backend test changes (authorization HTTP test, ContactPoint PostgreSQL acceptance test, and an untracked actual-handler API acceptance fixture). It added legacy-route regression coverage in the API fixture. No PartyKernel production source changed in this continuation. Build/test output is under root `reports/PartyKernel_Contacts_Core/build-api-acceptance-20261013/`.
- No password, token, or connection string is stored in the repository or report files.

## Verification

| Check | Result | Evidence |
|---|---|---|
| SCRIPE CLI | PASS | CLI v5.0 invoked locally with installed `tsx`; raw Node on the TypeScript entrypoint and legacy `scripe.js` paths do not work in this checkout. |
| PartyKernel architecture scan | PASS (static only) | `arch-check --target backend --module PartyKernel --depth standard`: 98/100, 0 critical, 0 warnings, 14 informational. |
| Migration status, CLI local target | PASS | `db status --module PartyKernel --env local`: 9 applied, 0 pending. This is the `.env.local` application target, not a claim about all providers. |
| Full backend solution Release build | PASS | `dotnet build SCRIPE-Backend.slnx -c Release --no-restore --verbosity minimal -m:1 -p:OutDir=<isolated temp>`: exit 0, 0 errors, 6 existing `CS8981` migration-name warnings in Integrations. Isolated output avoided the live API's locked binaries. |
| PartyKernel tests | PASS (fresh rerun) | `dotnet test tests/PartyKernel.Application.Tests/PartyKernel.Application.Tests.csproj -c Release --no-restore --verbosity minimal`: 317 passed, 0 failed, 0 skipped. `SCRIPE_PARTYKERNEL_TEST_CONNECTION` was process-locally retargeted from the loopback `.env.local` connection to `SCRIPE_PARTY_E2E_20261012`; no `.env` was edited. |
| Party identity rollback and multilingual PostgreSQL acceptance | PASS (within 317) | `CreatePartyIdentityPostgreSqlAcceptanceTests` verifies concurrent same-key replay, Arabic one-token roundtrip without fabricated structured names, Person + Organization profile persistence, and injected Person-profile insert failure rolling back Party root, profile, receipt, and quota usage. |
| ContactPoint PostgreSQL acceptance | PASS | Focused test: 1 passed. Same Party Email + Phone values read back; other tenant sees neither; idempotency replay and rollback assertions remain active. |
| API authorization integration | PASS | Fresh isolated build under `reports/PartyKernel_Contacts_Core/build-identity-http/`; `PartyIdentityAuthorizationHttpTests`: 29 passed, 0 failed. Test host required local loopback IPC; the first sandboxed attempt timed out before discovery. The HTTP factory stubs mediator dispatch, so this proves MVC/auth/ID-boundary behavior, not persistence. |
| API authorization + actual-handler PostgreSQL acceptance | PASS (fresh rerun) | Fresh isolated API integration build at `reports/PartyKernel_Contacts_Core/build-api-acceptance-20261013/`; combined VSTest run: 32 passed, 0 failed. This includes 29 HTTP authorization/ID-boundary tests and 3 real PostgreSQL API scenarios. Coverage includes typed Person/Organization, ContactPoint create/read/tenant isolation, and legacy `POST /api/v1/Parties` Person + Organization dispatch, same-key replay, 409 payload mismatch, exactly one matching subtype per root, and safe profile reads. The DB fixture uses real controllers, mediator handlers, repositories, and EF; it targets only `SCRIPE_PARTY_E2E_20261012` and cleans random tenant rows. |
| Frontend PartyKernel + Venue targeted tests | PASS (serial rerun) | Direct local Vitest run of `src/modules/party-kernel` plus Venue `CustomerPickerService.test.ts`: 53 passed, 0 failed. One earlier combined run had 4 dialog failures; the dialog file passed 5/5 alone and the complete serial rerun passed 53/53. `pnpm` itself could not open its package-manager database in this sandbox, so the local `vitest.cmd` binary was used. |
| Normal development API host | FAIL | `scripe dev backend --env development` exits because the CLI assumes a project file at the backend root. A direct API launch using the isolated E2E database and process-only `BackgroundJobs=false` reached host startup, then Identity auto-migration/seeding failed (`IX_InboxMessages_ProcessedOn` already exists; `admins` relation missing). It did not bind a listener. This isolated database may now contain partially applied Identity schema; do not treat it as pristine. No `.env` files changed and the shared `SCRIPE_SHARED` database was not targeted. |
| PartyKernel-only API host | FAIL | With the supported `MODULE_NAME=PartyKernel` role and the same isolated DB, host DI validation failed while validating handlers from inactive Identity/Finance/Entitlements modules. The failure surfaced before Kestrel bound. This appears to be a host/generated mediator registration boundary issue; no cross-module core fix was made. |
| Local API process/listeners | RUNNING, unauthenticated route probe only | Fresh local check found PostgreSQL listening on 5432 and the API process listening on 5179. `GET /health` returned 401, showing the route requires authentication; Swagger returned 404. No real user login or browser flow was performed. |
| SQL Server / Oracle runtime | NOT RUN | No isolated provider instances were verified. Do not claim runtime parity from migration snapshots. |
| Real user-login two-tenant browser flow | NOT RUN | The new API acceptance tests exercise two authenticated tenant claims over HTTP, but use a test authentication handler; normal login/browser use with activated tenant admin credentials remains unverified. Antigravity owns that UI journey. |

The current API process is reachable at `http://127.0.0.1:5179`, but only the unauthenticated 401 response has been observed directly. Real API/PostgreSQL proof comes from the isolated `WebApplicationFactory` acceptance runs above; normal login and browser flows remain unverified.

## C1/C2 decision

- **C1: Backend test evidence PASS; runtime handoff and joint release NO-GO.** PartyKernel PostgreSQL tests passed 317/317 and the combined API authorization + actual-handler PostgreSQL run passed 32/32. The normal monolith host fails when pointed at the PartyKernel-only DB; PartyKernel-only mode also fails DI validation due inactive module handlers. Real tenant-admin login and browser journey remain NOT RUN. Venue's quick-create path uses the typed-safe compatibility route, but its Organization/ContactPoint idempotency/error recovery remains a frontend handoff item. External legacy consumer inventory/retirement remains open.
- **C2: IN PROGRESS.** See the bounded backlog in `CONTACTS_CURRENT.md`; no CRM or speculative Contacts schema work was added.
- **CRM M1: NOT YET** on this evidence. CRM may persist `{ TenantId, PartyId }` as a logical reference (no cross-module FK); API tokens are transport-only. Use `IPartyReader` for tenant-scoped resolution.

Droprompt was skipped because this execution is local-only and must not send repository context externally.

## Follow-up verification and report cleanup (2026-10-13)

- The PartyKernel PostgreSQL API acceptance suite was rerun against `SCRIPE_PARTY_E2E_20261013_RUNTIME`: **35 passed, 0 failed**. Its process-local connection was derived from backend `.env.development` and retargeted away from `SCRIPE_SHARED`; the shared database was not used. This supersedes the earlier 32/32 count above. The additional cases prove same-key concurrent Person requests return one encrypted Party ID, distinct concurrent creates cannot consume a one-profile quota twice (`422 QUOTA_EXCEEDED` for the loser), and an injected Person-profile insert failure leaves no Party, profile, receipt, or quota increment.
- `PartyKernel.Application.Tests` rerun against that isolated local PostgreSQL target: **317 passed, 0 failed, 0 skipped**.
- Direct `dotnet build SCRIPE-Backend.slnx -c Release --no-restore -m:1 --verbosity minimal`: **PASS**, 0 warnings, 0 errors. The `scripe build backend` wrapper was also tried and exited 1 without forwarding useful diagnostics; the direct solution build is the authoritative result.
- `SCRIPE-Frontend/playwright.config.ts` points to `e2e`, but no Playwright spec files exist in that test directory. No browser test was run or added during this backend-only continuation; normal-login UI journey remains open.
- Removed the generated `reports/PartyKernel_Contacts_Core/build-api-acceptance-20261013/` build output folder (1,016 generated DLL/PDB/runtime/config artifacts). The reports folder now contains only the five Markdown report files; no test binaries or runtime JSON/XML are retained there.
- SQL Server and Oracle runtime validation remain **NOT RUN**. PostgreSQL runtime acceptance passed; no production/shared database was targeted.

## Live Playwright continuation (2026-10-13)

- A manual Playwright run used the existing local Chrome, the already-running frontend at `http://localhost:3000`, and the local API on `http://127.0.0.1:5035`. The browser context rewrote the frontend's configured `127.0.0.1:5179` API origin to 5035 in memory only. `.env.development` was loaded into the API process; every database connection was retargeted in process to `SCRIPE_PARTY_E2E_20261013_RUNTIME`. The shared `SCRIPE_SHARED` database was not used and no env file or frontend source was modified.
- Tenant A and Tenant B normal login requests both returned HTTP 200. Tenant A opened an existing test Person's profile and `GET /api/v1/Parties/{id}/profile` returned HTTP 200.
- With the same encrypted Party route under Tenant B, the UI's canonical root lookup `GET /api/v1/Parties/{id}` returned HTTP 404; the UI stopped before issuing a profile request. This confirms the cross-tenant Party identity is hidden at the root lookup. A direct browser `/profile` response for Tenant B was not observed in this run. The separate PostgreSQL-backed API tests remain the evidence for the direct profile/read authorization contract.
- The browser read reused an existing disposable test Person; this continuation created no new Party/contact rows. No Playwright spec or generated report artifact was added. The reports folder remains Markdown-only.
- An admin-shell `PUT /api/v1/customization/admins/settings` returned 422 during login hydration, while login and Party views continued. It was not changed because it is outside this backend mission.
- The live API health route returned 401, as designed for the protected route. SQL Server and Oracle runtime migrations remain **NOT RUN**. Joint C1 remains **NO-GO** pending the frontend contact-write/readback/retry journey and external legacy-caller review.
- This section supersedes the earlier statements above that normal login/browser execution was entirely NOT RUN and that no local API listener was available. The prior generated build directory mentioned in older notes was removed after evidence capture; only Markdown reports remain in the reports folder.

## Final Person browser acceptance (2026-10-13)

A focused real-browser run completed successfully against the local frontend and isolated API/database, using the existing DPAPI-protected disposable tenant admins. Tenant A submitted the actual New Person form with a Unicode Arabic full name: `POST /api/v1/Parties/people` returned **201**, and the canonical profile read returned **200**. Tenant B logged in separately and attempted the same encrypted Party ID; the tenant-scoped root read returned **404**. The run passed. One synthetic Person was added only to `SCRIPE_PARTY_E2E_20261013_RUNTIME`; no production/shared DB was targeted. No frontend code or Playwright spec was changed.

ContactPoint create/readback/retry from the browser UI is still unverified. The direct local `/party-kernel/contact-points` route and Add dialog rendered Party ID, Type, Value, and Primary controls; no save or contact mutation was submitted. An initial attempt to find that nav link from the default admin route timed out. Backend PostgreSQL ContactPoint acceptance remains PASS per the tests above. SQL Server/Oracle runtime and external legacy-caller review remain open, so joint C1 remains NO-GO.

## Disposable browser session cleanup note (2026-10-13)

During an early Playwright preflight, a route-fetch failure printed request headers, including a short-lived bearer token and CSRF cookie, to the local tool output. Those values were not written to repository files or reports. The bearer JWT's inspected `exp` was 13:31 Africa/Cairo (30-minute lifetime). A browser-side “Revoke All Other Sessions” confirmation was initiated, but completion was not captured after the frontend process crashed; a direct API login attempt for cleanup returned 401, so session revocation is **NOT CONFIRMED**. No further browser requests were made with that token. Treat the token as expired after the stated time; the local DPAPI fixture remains outside the repository.

The recorded bearer token expiration time (13:31:14 Africa/Cairo) has now passed; both temporary local API (5035) and frontend (3000) listeners are stopped. This establishes natural token expiry, not successful server-side revocation.

## Follow-up rerun (2026-10-13)

- Focused `CreateContactPointPostgreSqlAcceptanceTests` rerun against the isolated `SCRIPE_PARTY_E2E_20261013_RUNTIME` database: **1 passed, 0 failed, 0 skipped**. This covers Email and Phone persistence/readback, same-key concurrent replay, cross-tenant invisibility, and rollback when receipt persistence fails.
- Retried browser setup using elevated `pnpm dev`; Turbopack again failed compiling `/login` because its CSS processing child process exited. Elevated `next dev --webpack` reached “Ready” but stalled compiling `/login`; Playwright could not load the login page. No additional browser login, session, or ContactPoint mutations occurred in this retry.
- C1 remains **NO-GO** pending frontend browser ContactPoint write/readback/retry and provider-specific runtime validation.

## Tenant-context guard fix and final backend verification (2026-10-13)

- Closed a real write-boundary gap: `UpdateContactPointCommandHandler` and `DeleteContactPointCommandHandler` now reject absent or `Guid.Empty` tenant context before repository access, matching create/list/detail behavior. Added negative tests proving no lookup, mutation, or save occurs for either missing or empty tenant identity.
- Full PartyKernel Application test project against the isolated PostgreSQL database: **321 passed, 0 failed, 0 skipped**.
- PartyKernel API integration filter against the isolated PostgreSQL database: **35 passed, 0 failed, 0 skipped**.
- Full `dotnet build SCRIPE-Backend.slnx -c Release --no-restore -m:1 --verbosity minimal`: **PASS**, 0 warnings, 0 errors. This build includes the new handler constructor dependencies and API DI graph.
- Focused ContactPoint PostgreSQL acceptance rerun: **1 passed** (Email/Phone persistence and readback, same-key concurrency, cross-tenant invisibility, rollback on receipt failure).
- Local Next dev compilation still blocks the browser ContactPoint journey. API browser Person create/profile and cross-tenant lookup remain the last successful UI evidence. C1 remains **NO-GO** until ContactPoint browser write/readback/retry and provider/runtime gates are complete.

## Configured development app re-entry (2026-10-13)

- Started the existing production frontend build at `http://localhost:3000` and local API at the frontend-configured port `5179`, using the actual API `.env.development` configuration. That configuration targets `SCRIPE_SHARED`; all service passwords/keys stayed out of output. API startup completed PartyKernel migration/seeding initialization. Background jobs were disabled for the app process; development email provider was `Dev`.
- Real UI login as the supplied platform superadmin succeeded and reached `/overview`. The tenant administration screen then showed **0 tenants**.
- The two locally DPAPI-protected disposable tenant-admin fixtures each returned `401` from `/api/v1/auth/admin/login` against the configured development DB. The earlier isolated runtime DB had the same result. No account credential was changed.
- Attempted the tenant creation wizard with the already authorized development test account setup and `sports-ultra` (highest available in that UI; no Arena edition was offered). The submit stayed at “Creating…”; returning to the tenant list still showed **0**. No CreateTenant handler appeared in API traces, so no tenant/admin/subscription was persisted. No contact point was submitted and no contact data was added to `SCRIPE_SHARED` by this attempt.
- Clicked Logout; the browser SignalR connection disconnected cleanly. Server-side refresh-token revocation was not independently verified. Both temporary API and frontend listeners are stopped.
- `reports/` inventory remains exactly five `.md` files and zero non-Markdown artifacts. No generated scripts, database files, binaries, JSON, XML, or fonts were added there.

**Current blocker:** real ContactPoint UI authorization cannot proceed until a valid tenant-admin account is available in the configured development database. The account setup wizard uses secure email onboarding and leaves the new admin locked until that one-time flow completes. C1 remains **NO-GO** for the UI gate; PostgreSQL API/handler acceptance evidence remains as recorded above.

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

## Latest local verification and configuration incident (2026-10-13)

- Rebuilt `SCRIPE-Backend.slnx` in Release after the Party delete tenant-guard change: **PASS**, 0 warnings and 0 errors.
- The first test run exposed one compatibility regression: a malformed empty Party ID returned the tenant-auth error before the established invalid-ID result. The handler now preserves invalid-ID precedence before checking tenant context, and still rejects missing/empty tenants before repository access.
- `PartyKernel.Application.Tests` against isolated `SCRIPE_PARTY_E2E_20261013_FINAL`: **323 passed, 0 failed, 0 skipped**. This includes relational rollback, idempotency/concurrency, tenant guards, name persistence, and the malformed-ID compatibility case.
- Focused PartyKernel API authorization and PostgreSQL acceptance filter against the same isolated database: **35 passed, 0 failed, 0 skipped**.
- Sandboxed VSTest could not connect its local testhost socket; the same tests passed with local testhost loopback enabled. The database connection remained process-local, retargeted to the `SCRIPE_PARTY_E2E_` database, and was not printed.
- **Configuration incident:** one exploratory API-host launch used unprefixed environment overrides. The host's dotenv loading took precedence and startup logs identified `SCRIPE_SHARED`; Hangfire also selected SQL storage for that shared database. I stopped the process before Kestrel reported a bound listener. Startup had entered module migration/seeding, so database side effects cannot be ruled out from the captured evidence. No shared-database inspection or cleanup was attempted. Do not launch that host again until every effective provider connection is proven isolated and Hangfire is confirmed in-memory/disabled before host startup.
- The reports inventory was rechecked: exactly five Markdown files in `reports/PartyKernel_Contacts_Core`, no non-Markdown artifacts. The Playwright config's `e2e` directory has no test specs; the local frontend ContactPoint browser flow therefore remains unverified.

Backend test evidence remains positive, but joint C1 remains **NO-GO** pending ContactPoint browser write/readback/retry, SQL Server/Oracle runtime checks, and external legacy-caller review.

## Local continuation check (2026-10-13, current session)

- Local checkout remained on `codex/partykernel-p1-atomic-identity-2026-10-08` at HEAD `10807dfefe26a881666fea0b3a7fdb210dc3e80a`; no remote Git action, commit, reset, or branch switch occurred. Existing uncommitted backend changes were preserved.
- `dotnet build SCRIPE-Backend.slnx -c Release --no-restore`: **PASS**, 0 warnings, 0 errors.
- `dotnet test tests/PartyKernel.Application.Tests/PartyKernel.Application.Tests.csproj -c Release --no-build --filter 'FullyQualifiedName~PartyKernel'`: **323 passed, 0 failed, 0 skipped** against loopback PostgreSQL database `SCRIPE_PARTY_E2E_20261013_HOST`.
- `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --filter 'FullyQualifiedName~PartyKernelPostgreSqlApiAcceptanceTests|FullyQualifiedName~PartyIdentityAuthorizationHttpTests'`: **35 passed, 0 failed, 0 skipped** against the same isolated database.
- `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-build --filter 'FullyQualifiedName~OutboxTableInitializerTests'`: **2 passed, 0 failed, 0 skipped**.
- Playwright via the installed local `@playwright/test` package opened `http://localhost:3000/login`: HTTP **200**, correct Login title and rendered sign-in form, zero page errors. This is a page smoke only; no tenant admin login, account creation, or ContactPoint UI mutation was attempted.
- API and frontend listeners were already active on loopback ports 5179 and 3000. A second API startup was stopped after it reached Kestrel bind and found port 5179 already occupied. Its process-local config targeted only `SCRIPE_PARTY_E2E_20261013_HOST`; module startup migrations/seeds completed against that isolated DB. The pre-existing listener was not stopped or used for authenticated requests because its effective DB target was not independently proven in this session.
- Recursive `reports/` inventory: exactly five Markdown files, zero non-Markdown artifacts. No report artifact needed deletion.
- SQL Server/Oracle runtime checks and the ContactPoint browser workflow remain **NOT RUN**. C1 remains **NO-GO**. No source edits were added in this continuation.
