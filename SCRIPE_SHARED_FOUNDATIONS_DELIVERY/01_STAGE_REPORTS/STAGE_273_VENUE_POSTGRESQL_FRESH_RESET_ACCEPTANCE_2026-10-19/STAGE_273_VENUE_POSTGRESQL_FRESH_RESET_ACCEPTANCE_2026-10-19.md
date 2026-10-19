# Stage 273 — Venue PostgreSQL fresh reset and acceptance

**State:** Fresh PostgreSQL reset, migration application, application seeding, migration status, and the Venue PostgreSQL acceptance class passed on the approved loopback scratch database. This closes only the tested Venue PostgreSQL slice.

## Evidence

The source connection was read from `SCRIPE-Backend/src/Host/API/.env.development` without printing credentials. A process-scoped override was guarded to require a loopback host and the exact database `SCRIPE_SHARED_SF_VENUE_TEST`; the configured shared development database `SCRIPE_SHARED` was not modified.

| Check | Command / execution | Result |
|---|---|---|
| Fresh reset | `node SCRIPE-Dev-Tools/scripe.js db reset --module Venue --env development --confirm` with guarded scratch override | Exit 0. CLI dropped only the named scratch DB, applied all 9 Venue PostgreSQL migrations, then completed the application seeding pipeline. |
| PostgreSQL acceptance | `dotnet test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj --no-build --filter 'FullyQualifiedName~VenuePostgreSqlAcceptanceTests' --logger 'console;verbosity=normal'` with `SCRIPE_VENUE_POSTGRESQL_TEST` set to the same guarded scratch | Exit 0; **14 passed, 0 failed, 0 skipped**. |
| Migration status | `node SCRIPE-Dev-Tools/scripe.js db status --module Venue --env development` with the same guarded scratch override | Exit 0; **9/9 applied, 0 pending**. |
| Model/snapshot drift | `node SCRIPE-Dev-Tools/scripe.js db diff --module Venue --provider PostgreSql --env development` | Exit 0; EF reports no pending model changes. This check does not access or mutate the database. |
| Generated migration safety | `node SCRIPE-Dev-Tools/scripe.js db add-migration AlignVenuePostgreSqlModel --module Venue --provider PostgreSql --env development`, followed by official `db remove-migration` | The generated `Up` would drop/recreate `FacilityResourceUsageType` and re-add existing row-version columns. It was not applied; the official remove command succeeded (exit 0). The post-removal diff check is clean. |

The 14 executed PostgreSQL facts covered receipt replay and changed-payload conflict, concurrent draft and capacity first use, booking confirmation/cancellation/no-show behavior, transaction rollback, audit commit/rollback, and failed-save audit retry. PostgreSQL runtime version was not emitted by this run; historical Stage 151 evidence identifies the same local server as PostgreSQL 18.6, but this report does not assert a fresh version query.

## Defects and changes discovered in the slice

- A failed Venue migration had previously allowed the reset CLI pipeline to continue into seeding and return success. `SCRIPE-Dev-Tools/scripe-cli/src/commands/db-lifecycle.ts` now stops after failed database drop or migration operations and propagates failure. `SCRIPE-Dev-Tools/scripe-cli/tests/db-lifecycle.reset.test.ts` covers those stop/exit-code paths. The focused CLI tests passed 2/2, the CLI build passed, and the full CLI test suite passed 250/250 in the prior execution evidence; those commands were not rerun in this stage.
- Fresh Venue migration execution exposed duplicate/misaligned operations in historical PostgreSQL migrations. The current checkout contains corrections in the existing migration sources `20261005220227_EnhanceFlow.cs`, `20261007193816_FixVenueIssues.cs`, and `20261014121626_AddVenueConcurrencyTokens.cs`. With those sources, a fresh CLI reset applied the full chain and the real PG acceptance class passed.
- The generated model-alignment migration was rejected before application because its table drop/recreate was destructive and its row-version additions duplicated schema already introduced earlier. It was removed using the SCRIPE CLI. No replacement migration was created because the current model/snapshot check is clean.

## Limits and release status

This is PostgreSQL Venue evidence only. SQL Server and Oracle migration/runtime parity were not re-run here. The earlier Venue SQL Server acceptance results remain as reported in their existing stage files, and Oracle remains unverified. After the initial sandbox metadata denial, the owner-authorized elevated read/commit path succeeded: the cancellation handler/tests are committed as backend `a10e1970` on `Feature/Party`, the reset CLI fix/tests as DevTools `b6bdb18` on its current `main`, this stage report/dashboard/ledger as monorepo `5f409e6` and `0c9e5af`, and the clean DevTools pointer as monorepo `46a9a43` on `Feature/Party`. The existing migration source/snapshot corrections remain uncommitted; the root backend pointer is deliberately not updated while those changes are outside the backend commit. No Party-owned source was changed by this stage.

The historical 37-gate ledger remains **2/37**; no legacy gate is promoted by this stage. The Venue PostgreSQL migrations are verified against a fresh disposable database, but in-place edits to historical generated migration sources remain a governance/review concern and must not be treated as certification for databases that have already applied earlier versions of those IDs.
