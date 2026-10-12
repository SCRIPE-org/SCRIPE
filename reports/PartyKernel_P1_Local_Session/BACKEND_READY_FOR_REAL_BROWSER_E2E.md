# PartyKernel backend readiness for real browser E2E
## Current recheck (2026-10-12)

- Fixed the launcher port mismatch: PostgreSQL is listening on `5432`, not the stale pinned `55432`. The API launcher, provisioning preflight and daemon default now target `5432`; the launcher verifies RUN2 before starting and has `-KeepRunning` to hold its child process open.
- The API is running as PID `50952`, bound to `127.0.0.1:5179`. `/health/live`, `/health/startup` and `/health/ready` each returned HTTP 200 on 2026-10-12.
- The pinned launcher enumerated all 19 module connection entries and overrides each provider/connection string for this process to PostgreSQL RUN2, with startup seeding disabled. A post-E2E read-only check returned `SCRIPE_PARTY_E2E_20261011_RUN2|5432|28|0`: RUN2, port 5432, 28 other RUN2 sessions, zero `SCRIPE_SHARED` sessions.
- Current PartyKernel Entitlements overrides show `PartyKernel.Access=true` and `PartyKernel.Enabled=true` for both existing tenants; `PartyKernel.Parties.MaxPerTenant` is now 500 for Tenant A and 1 for Tenant B. Current Party usage rows are 31 and 1 respectively: Tenant A has 469 slots remaining; Tenant B is exhausted. These current values supersede the October 11 snapshot below.
- The provisioning helper's `-PreflightOnly` passed before tenant operations. Its later secure-password prompt was canceled before entering a password; no new tenant/admin was created and no new fixture was written.
- Reused the existing DPAPI CurrentUser fixture at `SCRIPE-Backend/.tmp-party-runtime/party-e2e-auth.dpapi.json`. It is matched by the backend `.gitignore`; the existing file was preserved. The `PartyKernel-AuthFixture.ps1` script passed real admin login for Tenant A and Tenant B (HTTP 200, tokens withheld).
- Read-only fixture security check: file exists, backend ignore rule matches, and its single explicit ACL rule grants full control only to the current Windows account. No plaintext fixture values were displayed.
- The same helper passed an Organization receipt replay against RUN2: two authenticated POST attempts with the same idempotency key and payload returned the same encrypted canonical Party ID. IDs, payload and tokens were withheld from output.
- No migration, reseed, or tenant recreation was run. No database passwords or auth tokens were written to tracked files or logs.
- The API log still reports a pre-existing Plugin query failure `42P01` (`plugin_installations` relation missing). Health checks pass; no Plugin migration was run.

**Updated:** 2026-10-12 (local Windows workspace)  
**API:** `http://127.0.0.1:5179`  
**Database:** `SCRIPE_PARTY_E2E_20261011_RUN2` on PostgreSQL port `5432` (verified 2026-10-12)

## Verified in the prior local run (2026-10-11)

- The existing API process (PID `15020`) is listening on `127.0.0.1:5179`.
- `GET /health/live`, `/health/startup`, and `/health/ready` each returned HTTP 200 in an elevated local loopback check.
- The API was launched with process-scoped database overrides for RUN2, including all 19 configured module connections, with seeding disabled. The process has no configured connection to `SCRIPE_SHARED`.
- A current read-only PostgreSQL check returned `SCRIPE_PARTY_E2E_20261011_RUN2|55432|7|0`: current database RUN2, port 55432, seven active connections to RUN2, and zero active connections to `SCRIPE_SHARED`.
- Historical October 11 snapshot only: `PartyKernel.Access=true` and `PartyKernel.Enabled=true` for both tenants; Tenant A had `PartyKernel.Parties.MaxPerTenant=20` and usage 6; Tenant B had a limit of 1 and usage 1. These figures have since changed and are not the current configuration.
- The RUN2 database and its existing migration and synthetic tenant fixtures were inspected read-only in the preceding local verification. Do not reseed or rerun migrations for this handoff.
- The PowerShell authentication fixture script parses successfully. A dummy-value Windows DPAPI `CurrentUser` protect/unprotect smoke check passed; no fixture or real credentials were part of that smoke test.
- The fixture path `SCRIPE-Backend/.tmp-party-runtime/party-e2e-auth.dpapi.json` has an exact entry in the backend `.gitignore` (line 45), and the file now exists; it is preserved. `git check-ignore` could not be run because the local backend gitdir resolves into a protected parent `.git/modules/NEXORA-Backend` path.

## Reproducible local authentication handoff

Use the existing fixture and current Windows account; do not provision replacement tenants. Its exact path is `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\.tmp-party-runtime\party-e2e-auth.dpapi.json`. The file is DPAPI `CurrentUser` protected and excluded by the backend `.gitignore`; it is decryptable only under the Windows profile that created it. Keep it on this machine and do not copy it into tracked files or logs.

```powershell
$fixture = 'D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\.tmp-party-runtime\party-e2e-auth.dpapi.json'
& 'D:\01_PROJECTS\SCRIPE\reports\PartyKernel_P1_Local_Session\PartyKernel-AuthFixture.ps1' -Mode Verify -FixturePath $fixture
& 'D:\01_PROJECTS\SCRIPE\reports\PartyKernel_P1_Local_Session\PartyKernel-AuthFixture.ps1' -Mode ReplayOrganization -FixturePath $fixture
```

`Verify` checks all three health endpoints and performs real admin login for the existing Tenant A and Tenant B while suppressing tokens and response bodies. `ReplayOrganization` uses Tenant A, creates one synthetic Organization with a unique payload and idempotency key, retries with the same key and payload plus a fresh timestamp and nonce, then verifies both responses contain the same canonical encrypted Party ID. Both commands passed against RUN2 on 2026-10-12. The helper refuses non-loopback API URLs.

To restart the API after it stops, run the guarded launcher in an elevated local PowerShell session and keep that session open: `& 'D:\01_PROJECTS\SCRIPE\reports\PartyKernel_P1_Local_Session\Start-PartyKernelE2E-Api.ps1' -KeepRunning`. It confirms RUN2 with a read-only query before launch. Do not run tenant provisioning for this handoff.
## Browser/API contract for the handoff

- API base URL: `http://127.0.0.1:5179`.
- Organization create: `POST /api/v1/Parties/organizations`.
- Profile: `GET /api/v1/Parties/{encryptedPartyId}/profile`.
- Organization mutation permission: `parties.create` and `party-organizations.create`; profile access remains subject to server-side Party/profile view permission and FLS.
- Mutations use `X-Request-Timestamp` as Unix epoch milliseconds and a fresh UUID `X-Request-Nonce` for every HTTP attempt. A retry reuses its idempotency key and identical payload while generating a new timestamp and nonce.
- Tenant identity comes from the authenticated tenant context, not a caller-supplied body field.
- Current effective RUN2 configuration (read-only check 2026-10-12): both tenants have PartyKernel Access and Enabled on. Tenant A has a 500-party limit and usage 31 (469 remaining); Tenant B has a 1-party limit and usage 1 (no remaining create capacity). Values resolve by tenant override, active subscription edition, then global feature default. A prior five-way concurrent create against quota 1 produced exactly one success and four rejections. Avoid extra quota-consuming creates unless the browser test is specifically exercising quota behavior.

## Operational notes and limits

- The local launcher is `Start-PartyKernelE2E-Api.ps1`; it is pinned to RUN2, PostgreSQL port 5432, and API port 5179. Do not use the API `.env.local` defaults directly because they target the shared development database. Start it only through the pinned launcher after its read-only RUN2 target check passes.
- Previous API logs showed repeated Plugin module queries for a missing `plugin_installations` table. The three health checks still pass. This appears unrelated to PartyKernel; do not broaden this handoff into a Plugin migration.
- No PostgreSQL migration was rerun for this readiness check. SQL Server and Oracle runtime validation remain NOT_RUN, as recorded in the PartyKernel test evidence.
- A local Droprompt helper was not present at the configured path, so its brief could not be obtained. Work continued using repository-local evidence and the user-approved scope.

**Status:** **BACKEND READY FOR REAL BROWSER E2E.** RUN2, all 19 module overrides, zero shared-database sessions, all health endpoints, Tenant A/B real logins, and Organization receipt replay are verified. The next step is Antigravity's real browser journey using the local API and existing machine-bound fixture. This report does not claim that the frontend browser journey has already run.
