# Stage 141 — Venue PostgreSQL scratch-host test opt-in

**Date:** 2026-10-16  
**Status:** Test-only guard change compiles; provider acceptance remains NOT_VERIFIED.  
**Acceptance impact:** `DB-PG` and `VEN-01` remain PARTIAL; strict DoD remains **2/37 (5%)**.

## Change

The Venue PostgreSQL acceptance fixture previously allowed only literal loopback hosts, even when the owner-approved development connection was configured for a separate exact scratch database on the same development server. The fixture now accepts either loopback or an explicitly allowlisted host (`SCRIPE_VENUE_POSTGRESQL_APPROVED_TEST_HOST`) while continuing to require the exact database name `SCRIPE_SHARED_SF_VENUE_TEST`. The default path remains loopback-only. This is test-project code only; no production configuration or database code changed.

The test runner derived the connection from the API `.env.development` in memory, verified its configured provider/source database, replaced only the database name with the approved scratch target, and passed the exact host as the allowlist value. No connection values were printed or written to artifacts.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

| Command | Result |
|---|---|
| `dotnet build tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore -m:1 --verbosity:minimal` | **Exit 0**, 0 errors, 6 existing NU1902/NU1903 advisories. Test fixture compiles. |
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~VenuePostgreSqlAcceptanceTests.CheckIn_commits_status_history_and_receipt_once_and_rolls_back_post_CAS_failure' --logger 'console;verbosity=minimal'` | **Exit 1**, VSTest matched one assembly but failed to connect to `testhost` after 60 seconds. No test discovery, assertions, migrations, seed data, or database result were reported. The reported testhost exited naturally before any further action. |

A preceding build-and-test invocation using the same exact scratch guard configuration produced no inspectable output and was interrupted only after process inspection showed no `dotnet`, VSTest, or testhost process. It is classified NOT_VERIFIED and is not counted. Its temporary workspace was removed after confirming no build/test process remained. No subsequent retry of that command was made.

## Remaining limits

The allowlist is compile-verified only; PostgreSQL availability is not established by this stage. The test runner still fails before test discovery, so PostgreSQL 18 behavior, Venue receipt persistence, migrations, and test assertions remain unverified here. This change does not establish SQL Server or Oracle behavior and does not close any acceptance gate. No Party source, migration, contract, or database was touched.
