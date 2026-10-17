# STAGE 236 — Finance Oracle outbox migration ownership review

**State:** PARTIAL — verified source-level architecture gap; no code or migration changed.

**Actual stage scope:** Compare Finance Oracle context ownership, migration operations, model snapshot, and the Core startup initializer against ADR-011. This was a bounded source inspection; no database, EF CLI, build, or test was run.

**Decisions and ownership:** ADR-011 and the backend governance assign outbox/inbox schema creation to each owning module's provider migrations. Migrations must be generated through `scripe db add-migration`. Do not hand-create an Oracle migration.

**Files and findings:**
- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Persistence/ProviderDbContexts.cs:26-35` — `OracleFinanceDbContext` does not override `IncludeOutboxInMigrations`.
- `SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs:70` — default is `false`; line 80 exposes that ownership state.
- `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxTableInitializer.cs:41-51` — initializer skips table setup only when module context owns migrations; otherwise it calls Core table initialization.
- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Migrations/Oracle/20260916222128_InitialVenueFinance.cs` and the other Oracle migration operation files contain no `CREATE TABLE`/`CreateTable` operation for outbox or inbox. Oracle model snapshots include the entities, so snapshot presence alone does not prove DDL was applied.
- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Migrations/Oracle/OracleFinanceDbContextModelSnapshot.cs` — queue entities are in the model snapshot.
- `.agents/memory/DECISION_LEDGER.md:65` — ADR-011 says each module's provider migration set is authoritative and a module context must not exclude its queue tables from migrations.

**Before → after behavior:** No behavior changed. Current source leaves Oracle Finance table provisioning on the Core initializer; it does not establish module-owned Oracle migration DDL. The initializer may create the tables at application startup, but Oracle migration-only deployment is not verified and is inconsistent with ADR-011.

**Production adopter / module impact:** Finance Oracle only. No Party source, tests, migrations, database, or active worktree was touched.

**Security, architecture and Party compatibility:** This is a verified ownership-policy gap (E1 source inspection), not a verified data-loss or runtime outage. It weakens module-independent deployment and makes startup initialization responsible for schema creation. No Party impact was found in inspected paths.

**PostgreSQL evidence:** None in this stage; no PostgreSQL command or database operation ran. Prior PostgreSQL evidence is unchanged.

**Other provider status:** SQL Server guarded Finance migration source exists but generated-script/runtime adoption is unverified. Oracle runtime remains NOT_RUN; source indicates Core initializer ownership. PostgreSQL module-owned DDL exists from earlier stages.

**Build and test evidence:** No build or tests run; this stage did not change code.

**Known problems and unverified claims:** Whether current Oracle application startup successfully creates and uses these tables is unverified. The EF Oracle snapshot includes the entities, but the checked migration operation sources do not create them. No Oracle DDL or test is claimed.

**Acceptance IDs closed / still open:** No original gate closed. `DB-OR` and module-owned Oracle migration acceptance remain open; strict DoD remains **2/37**.

**Next stage dependencies and concrete owner actions:** Restore usable access for the official SCRIPE migration generator, then reconcile Oracle's migration history/snapshot and generate the required provider migration using `scripe db add-migration`; inspect the generated source and test it only against an approved disposable Oracle target when available. Do not apply it to a shared database or hand-fabricate migration history.

**Identifier cross-check:** Oracle table naming conventions convert the configured names to `OUTBOX_MESSAGES`/`INBOX_MESSAGES`. A case-insensitive scan of all Oracle Finance migration source files found these names only in generated designers/snapshot, not in migration operation files. The missing-operations finding is not caused by searching only for SQL Server PascalCase names.
