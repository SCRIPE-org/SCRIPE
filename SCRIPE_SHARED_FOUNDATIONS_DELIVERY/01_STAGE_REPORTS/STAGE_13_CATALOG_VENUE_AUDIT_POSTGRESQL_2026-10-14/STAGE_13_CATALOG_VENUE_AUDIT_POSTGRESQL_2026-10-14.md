# Stage 13 — CatalogPricing, Venue, and Audit PostgreSQL Acceptance

Date: 2026-10-14

## Changes

- CatalogPricing capture now normalizes idempotency keys before the first lookup, scopes receipt lookup by tenant, and compares the complete stored capture intent during normal replay and uniqueness-race recovery. Its PostgreSQL test covers persisted snapshot/lines, normalized replay, changed-payer conflict, and a two-context race.
- Added Venue PostgreSQL lifecycle acceptance for committed status/history/receipt, replay, rollback after a post-CAS failure, audit retry coalescing, and explicit transaction commit/rollback behavior.
- Core entity-change auditing now buffers and replaces snapshots per tracked entity across failed saves. A save interceptor publishes after implicit save success; a transaction interceptor delays publication until explicit EF transaction commit and discards pending snapshots on rollback. The shared DI wiring adds both interceptors to standard, module, and multi-provider context registrations.
- Updated CatalogPricing docs in English and Arabic to describe snapshot capture, booking confirmation, normalized keys, replay intent, and conflicts.
- Recorded the audit ownership/commit decision in `.agents/memory/DECISION_LEDGER.md` as ADR-008. Audit delivery is still best-effort after business commit; cross-database durability needs a separate outbox/inbox consumer design.

## Verification

| Command / check | Result |
|---|---|
| `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Debug --no-restore --logger 'console;verbosity=minimal'` with guarded loopback `SCRIPE_SHARED_SF_ORGCORE_TEST` | PASS: 270 passed, 0 failed, 0 skipped; includes multilingual profile, bounded fuzzy candidate, tenant scope/count, and PostgreSQL branch-search/backfill coverage. |
| `dotnet test tests/CatalogPricing.Application.Tests/CatalogPricing.Application.Tests.csproj --no-restore -c Debug --logger 'console;verbosity=minimal'` with guarded loopback `SCRIPE_SHARED_SF_CATALOG_TEST` | PASS: 118 passed, 0 failed, 0 skipped; PostgreSQL acceptance enabled. |
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj --no-restore -c Debug --logger 'console;verbosity=minimal'` with guarded loopback `SCRIPE_SHARED_SF_VENUE_TEST` | PASS: 513 passed, 0 failed, 0 skipped; three PostgreSQL acceptance tests enabled. |
| `dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj --no-restore -c Debug --logger 'console;verbosity=minimal'` with guarded loopback `SCRIPE_SHARED_SF_API_20261014_TEST` | PASS: 16 passed, 0 failed, 0 skipped; includes same-key concurrency and changed-payload replay after the shared Core interceptor update. |
| Relevant Vitest files: API business-intent retries, Venue `BookingService`, Party repository and Party picker; `vitest run ... --reporter=dot --no-file-parallelism --maxWorkers=1` with `TEMP`/`TMP` redirected to the writable workspace | PASS: 47 passed across 4 files. The initial sandbox-temp attempt failed with `EPERM`; the changed temp location resolved it. Party source was not edited. |
| ESLint on changed OrganizationCore/CatalogPricing docs and EN/AR locale files; `tsc --noEmit --pretty false` | PASS: exit code 0. |
| `dotnet build SCRIPE-Backend.slnx -c Release --no-restore --verbosity minimal` | PASS: 0 errors, 9 warnings. Warnings include vulnerable transitive `System.Security.Cryptography.Pkcs` 9.0.11 in Finance tests, existing lowercase migration class names, and a nullable warning in the Finance acceptance test. |
| `dotnet test SCRIPE-Backend.slnx -c Release --no-build --logger 'console;verbosity=minimal'` | INTERRUPTED: full run entered Testcontainers API integration tests and attempted Docker, which is unavailable and out of scope. It also reported an Entitlements validator assertion failure and an API runtime ownership assertion for `BlackoutsController`. No aggregate test count was retained. Do not treat as a pass. |

The PostgreSQL tests derived their connection in-process from the local API development configuration, required a loopback host and exact approved scratch database name, retargeted only in memory, and did not print the connection value.

## Remaining acceptance gaps

- Outbox delivery is at-least-once; the existing `InboxMessage` model has no active consumer deduplication path. Do not claim duplicate consequential event effects are prevented. Audit store failures after business commit are currently not durably retried.
- Full solution tests need a Docker-independent API integration harness or an explicitly selected non-container test lane. The two non-goal failures above need owner triage; neither was changed here.
- SQL Server and Oracle live execution remain unverified. Finance's approved PostgreSQL acceptance was also rerun after the Core interceptor update and passed 1/1.
- Focused frontend tests, TypeScript and docs lint passed. A production build was attempted with temp directories redirected to the writable workspace; it stopped at “Creating an optimized production build …” with no active Node compiler process and was interrupted. Frontend production build and Coach/mobile integration remain unverified.
- PartyKernel source and tests were not modified. Existing dirty Party work and root Git metadata access remain outside this stage's provenance proof.
