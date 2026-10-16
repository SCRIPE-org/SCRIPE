# STAGE 182 — PostgreSQL outbox UTC column alignment

**State:** PARTIAL

## Actual stage scope

Align the PostgreSQL DDL in Core's outbox initializer with the existing Npgsql model snapshots, and add an integration assertion at the real Venue outbox acceptance seam. This is a focused PostgreSQL reliability correction following Stage 181's ownership alignment.

## Decisions and ownership

Core Infrastructure owns provisioning DDL for default contexts; Identity retains its existing migration ownership. Outbox and inbox `DateTime` values are UTC. PostgreSQL's Npgsql model snapshots map these fields as `timestamp with time zone`, so the Core initializer now creates that type. Existing table columns are not altered by startup DDL; a differing existing type requires a reviewed migration owned by the module that owns that schema.

## Files and real code changes

| Path | Symbols / change |
|---|---|
| `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxTableInitializer.cs` | `EnsurePostgreSqlTablesAsync`: changed `outbox_messages.occurred_on`, `outbox_messages.processed_on`, and `inbox_messages.processed_on` from timezone-naive `TIMESTAMP` to `TIMESTAMP WITH TIME ZONE`. |
| `SCRIPE-Backend/tests/API.IntegrationTests/Persistence/CommittedEntityAuditPostgreSqlTests.cs` | `VerifyCommittedAuditOutboxRedeliveryAsync` now inspects the provisioned Venue schema for the three expected columns; `AssertPostgreSqlOutboxTimestampColumnsAsync` checks all have PostgreSQL `timestamp with time zone`. |
| `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxMessage.cs` | XML documentation now states UTC semantics and Npgsql mapping for occurred/processed times. |
| `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/InboxMessage.cs` | XML documentation now states UTC semantics and Npgsql mapping for processed time. |
| `docs/en/technical-docs/23-infrastructure/06-outbox-pattern.md` | Documents UTC PostgreSQL mapping and that startup provisioning does not rewrite existing timestamp columns. |
| `docs/ar/technical-docs/23-infrastructure/06-outbox-pattern.md` | Adds the same behavior and migration ownership note in Arabic. |

## Before → after behavior

Before, a newly provisioned PostgreSQL outbox/inbox stored UTC `DateTime` fields in timezone-naive `timestamp` columns, despite the EF snapshot declaring `timestamp with time zone`. New tables now use the model-compatible timezone-aware type. Existing tables remain unchanged and are surfaced by the new integration assertion if the old shape is present.

## Production adopter / module impact

The registered Venue module is the exercised adopter in `CommittedEntityAuditPostgreSqlTests`; this change only affects new tables provisioned through the PostgreSQL initializer. SQL Server and Oracle DDL are unchanged. Identity continues to use its established provider migrations.

## Security, architecture and Party compatibility

No business data ownership moved. Provisioning remains in Core Infrastructure and the schema assertion uses the owning Venue context and its mapped schema. No Party source, tests, migrations, active workspace, or database was modified. Backend submodule Git metadata remains inaccessible, so provenance from Git cannot be independently confirmed.

## PostgreSQL evidence

No PostgreSQL database test ran during this stage. The new assertion is part of the guarded Venue PostgreSQL integration flow, but Stage 180 previously records that the API test host fails during migration before reaching the Venue test method. Current .NET test invocations also failed before assertion output; see Stage 181. Thus the code change has source/snapshot evidence only (**E1**) and PostgreSQL runtime remains **UNVERIFIED** (**not E3**).

## Other provider status

SQL Server and Oracle runtime behavior for this DDL correction: **NOT_RUN**. Their DDL was not changed. No claim of parity is made from this PostgreSQL-specific fix.

## Build and test evidence

| Check | Evidence |
|---|---|
| PostgreSQL Npgsql model mapping | Current Venue migration snapshot declares `OccurredOn` and `ProcessedOn` as `timestamp with time zone`; read-only inspection, E1. |
| PostgreSQL initializer DDL | Source now declares all three UTC timestamp columns as `TIMESTAMP WITH TIME ZONE`; read-only inspection, E1. |
| New integration assertion | Added but **NOT_RUN**; no pass/fail count. |
| Build / unit tests | No successful post-change build or test execution. Prior current-environment attempts exited 1 or hung before assertions; the exact attempts are recorded in Stage 181. Earlier 355 Core and 228 API unit passes predate these changes. |

## Known problems and unverified claims

- Existing PostgreSQL tables created by the old timezone-naive DDL are not altered automatically. Their current shape/data are unverified; a reviewed module-owned conversion may be needed if such tables exist.
- Stage 180's Venue integration setup failure remains unresolved, and this stage's PostgreSQL assertion therefore has not executed.
- SQL Server/Oracle runtime checks and database migration compatibility remain unverified.
- The authorized earlier `SCRIPE_SHARED` reset left Identity seeding incomplete according to Stage 180; this stage did not access that database.

## Acceptance IDs closed / still open

No original acceptance gate closed. `REL-01`, `DB-PG`, `DB-SS`, `DB-OR`, and the outbox-specific Venue guarantees remain **PARTIAL / UNVERIFIED**. Strict DoD remains **2/37 — 5%**.

## Next stage dependencies and concrete actions

1. Resolve the current test invocation's pre-assertion failure using new diagnostic evidence; do not repeat package installation or unchanged commands.
2. Run the focused model tests, then the guarded Venue PostgreSQL test and verify the three column types plus audit redelivery assertions.
3. If an existing schema uses timezone-naive columns, design a module-owned, data-preserving migration and verify it on a disposable PostgreSQL target before applying it anywhere else.
