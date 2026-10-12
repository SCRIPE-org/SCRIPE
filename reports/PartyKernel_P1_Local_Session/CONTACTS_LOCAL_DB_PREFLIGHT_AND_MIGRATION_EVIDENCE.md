# Contacts local database preflight and migration evidence

Date: 2026-10-11 (Africa/Cairo)

## Local checkout

- Path: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- Branch: `codex/partykernel-p1-atomic-identity-2026-10-08`
- HEAD: `0ea3dc0a22797933695b0610e82642788c1adc68` (unchanged during this run)
- Existing PartyKernel, Identity test, and other local modifications were preserved. No branch switch, commit, remote Git operation, or monorepo gitlink edit was performed.
- `.env.local` was not modified by this run. Its connection values were read in memory, with a process-scoped database-name override for the API and a temporary target rewrite only inside the sanctioned migration CLI wrapper; original bytes were restored and hash-checked by that wrapper.

## Target safety

The local configuration resolves PostgreSQL on `localhost:5432`; the database host was verified as loopback. The configured development database `SCRIPE_SHARED` was not used.

The current E2E target is `SCRIPE_PARTY_E2E_20261011_RUN2`, created only after confirming that database name was absent. It had no application tables before applying the authorized migrations. All API processes set the main and per-module connection values to RUN2. The final direct read reported `current_database() = SCRIPE_PARTY_E2E_20261011_RUN2` and server `::1/128:5432`.

An earlier disposable database, `SCRIPE_PARTY_E2E_20261011`, belongs to the preceding local preflight. It was not reset, dropped, or reused for this E2E run.

## Migrations

The sanctioned `scripe db update -m <Module> -e development` workflow was run against RUN2 for Identity, Entitlements and PartyKernel. The monolith API subsequently ran its own startup migrations for the remaining registered modules on this fresh isolated database. Final direct PostgreSQL inspection returned 114 rows in the case-sensitive EF history table `"__EFMigrationsHistory"`.

Verified migration heads include:

- Identity: `20261009134431_RelationalEvent`.
- Entitlements: `20260827141319_AddQuotaCounterUsagePeriodAnchor`.
- PartyKernel: `20261010170555_AddPartyOrganizationCreateReceipt`.

The PartyKernel chain includes canonical Person `FullName` and optional structured name fields, Person and Organization create receipts, receipt linkage, tenant usage and quota concurrency support. A separate read-only EF model check reported no pending PartyKernel model changes for PostgreSQL.

Provider status:

- PostgreSQL: PASS for migration application and authenticated persisted API checks on RUN2.
- SQL Server: NOT_RUN; no isolated local SQL Server target was available.
- Oracle: NOT_RUN; no isolated local Oracle target was available.

The first API startup attempt omitted the required `SCRIPE_` configuration prefix for seed-control environment variables. It completed normal monolith startup migrations and default seeders on RUN2 only, then failed to bind because the task-owned port was already occupied. No shared database was involved. The later API starts used the correct `SCRIPE_SeedDatabase__Enabled=false` setting; module startup migration/communication-template tasks still ran as designed. The extra default seed state remains confined to the dedicated local test database.

## Synthetic test state and persisted results

Two synthetic tenants, four synthetic admins, tenant-scoped roles and Party permissions, one FLS-restricted role, and Party feature/quota overrides were created in RUN2. No credential values are recorded here. Authentication used the real admin login API and configured encrypted tenant IDs.

Final read-only row counts across those two tenants:

- 7 Party roots, 5 Person profiles and 1 Organization profile.
- 5 Person create receipts, 1 Organization receipt and 2 quota usage rows.
- Exactly 1 Party root has no matching typed child. It was intentionally created through legacy `POST /api/v1/Parties` to prove that compatibility gap; all new typed create requests persisted their root and matching subtype.
- Tenant B had a quota of one. Five concurrent distinct creates produced one success and four rejections.

The monolith created platform default metadata and encryption keys for the synthetic tenants during its one default-seeding startup. That is isolated test state, not a production or shared mutation. Test API logs remain under the local ignored temporary runtime folder; no logs or test credentials are included in this document.

## Name schema and data safety

The current accepted local name decision is additive: preserve required entered `FullName`; keep Given/Middle/Family names optional; keep `Party.DisplayName` separate and editable; do not fabricate family names or split historical names. No name backfill, destructive rewrite, truncation or data repair was run. The canonical migration was applied only to the new disposable database.

No soft-delete/purge behavior was broadened. No delete, truncate, reset or drop was run against any existing database.
