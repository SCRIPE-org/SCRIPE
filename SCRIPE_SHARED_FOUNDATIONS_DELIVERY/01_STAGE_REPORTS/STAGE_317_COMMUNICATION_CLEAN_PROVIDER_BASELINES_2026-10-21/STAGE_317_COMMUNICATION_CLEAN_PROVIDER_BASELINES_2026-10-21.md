# Stage 317 — Communication clean provider baselines

**Date:** 2026-10-21  
**Scope:** Communication module migration history only  
**Status:** Source generation and build verification passed; PostgreSQL runtime application blocked/unverified.

## Why this was changed

The previously generated Communication outbox/inbox migrations were not a usable ownership migration: their `Up` operations either did nothing or only renamed unrelated Communication tables, while their snapshots disagreed about migration exclusions. That state could not reliably create the module-owned queue tables from a clean schema. The owner authorized a development-only history reset. This stage resets only Communication's provider migration source and snapshots; it does not remove Communication business behavior, other modules' history, or Party-owned code.

## Result

The old Communication migration source set (21 provider migration/designer/snapshot files) was removed and the official SCRIPE generator produced three clean `InitialCommunication` baselines. Each provider baseline contains eight `CreateTable` operations including its module-owned outbox and inbox, and the corresponding `Down` contains eight matching `DropTable` operations. All three snapshots include both queue entities without `ExcludeFromMigrations`.

| Provider | Generated migration | Queue tables represented |
|---|---|---|
| Oracle | `20261020215410_InitialCommunication` | `OUTBOX_MESSAGES`, `INBOX_MESSAGES` |
| PostgreSQL | `20261020215414_InitialCommunication` | `outbox_messages`, `inbox_messages` |
| SQL Server | `20261020215407_InitialCommunication` | `OutboxMessages`, `InboxMessages` |

Generated source is under `SCRIPE-Backend/src/Modules/Communication/Communication.Infrastructure/Migrations/{Oracle,PostgreSql,SqlServer}`. The exact current inventory is one migration, one designer, and one snapshot per provider. No migration source was hand-written or manually edited.

## Verification

| Check | Result | Evidence and limit |
|---|---|---|
| SCRIPE migration generation | PASS | `node SCRIPE-Dev-Tools/scripe.js db add-migration InitialCommunication -m Communication -e development --no-build`; generated all three provider baselines. |
| Communication Infrastructure Release build | PASS | Stable .NET SDK `10.0.400`; post-generation build reported 0 warnings and 0 errors. |
| API Release build/reference refresh | PASS | Stable .NET SDK `10.0.400`; exit 0, 0 warnings and 0 errors. |
| EF provider migration scripts | PASS (generation only) | `dotnet ef migrations script --idempotent` completed for SQL Server, Oracle, and PostgreSQL; each generated script contains the provider's outbox and inbox DDL. Script generation does not prove database execution. |
| EF model/snapshot alignment | PASS | With stable SDK `10.0.400`, `dotnet ef migrations has-pending-model-changes --project <Communication.Infrastructure.csproj> --startup-project <API.csproj> --context {PostgreSql,SqlServer,Oracle}CommunicationDbContext --configuration Release --no-build` exited 0 for each provider and printed “No changes have been made to the model since the last migration.” |
| Communication Application tests | PASS | Existing test assembly run: 25 passed, 0 failed, 0 skipped, exit 0. An earlier sandboxed testhost attempt failed before discovery; the successful already-built run required local IPC access. The exact original invocation is not retained in this stage transcript. |
| PostgreSQL `db update` | NOT_VERIFIED | The initial guarded update's terminal result was truncated and is not recoverable from current session evidence. Later official `node SCRIPE-Dev-Tools/scripe.js db update -m Communication -p PostgreSql -e development --show-errors --verbose` attempts exited 1 during the EF build phase. The stable SDK diagnostic command `dotnet build <Communication.Infrastructure.csproj> -c Debug --no-restore --nologo -v:diag` exited 1; output identifies missing `Microsoft.NET.SDK.WorkloadAutoImportPropsLocator` and `Microsoft.NET.SDK.WorkloadManifestTargetsLocator` resolver directories (MSB4276; final build summary reports 0 errors). `dotnet` recognizes SDK `10.0.400` and `11.0.100-rc.2`; a physical `10.0.401` directory is not recognized as an installed SDK. The scratch database's final schema state is **UNKNOWN**; do not claim it is unchanged or that the migration was applied. No SDK was installed or altered. |
| Database status | NOT_VERIFIED | A guarded, read-only `scripe db status -m Communication --json -e development` against `SCRIPE_SHARED_SF_COMMUNICATION_MIGRATION_20261021_TEST` exited 1 and reported `status: unknown`, `EF Core could not determine which migrations are applied`, and an empty migration list. A read-only outbox status command returned exit 0 but is not evidence that physical tables exist. Do not treat either as runtime acceptance. `.env.local` was restored byte-for-byte. |
| Shared or Party database impact | NO shared/Party write is evidenced | The guarded target configuration named only the dedicated Communication scratch. Later update commands failed before EF migration execution. `.env.local` was restored byte-for-byte after the guarded attempt; the temporary SDK pin was removed. The truncated initial result prevents a definitive statement about whether the scratch migration applied. No Party source was changed. Git metadata status was not rechecked in this stage. |

## Current boundary

The generated initial migrations are suitable only as a clean Communication development baseline. They have not been applied to PostgreSQL, SQL Server, or Oracle in this stage. Do not apply them to an environment that retains Communication migration history or data; that environment needs an explicitly reviewed compatibility path. The user's development reset authorization does not establish that any non-disposable environment was reset.

The failure is not evidence that the generated migration is defective. It is also not evidence that PostgreSQL migration acceptance passed. The concrete environment action is to repair/provide a complete stable .NET 10 SDK installation with its workload resolver SDKs, then use SCRIPE tooling to inspect the dedicated scratch migration history/schema before deciding whether any apply action is still necessary.

## Follow-up — single-module CLI no-build support (2026-10-21)

The earlier single-module `db update` path did not expose EF's `--no-build`, unlike the all-module path. Added optional `--no-build` support for single-module updates, preserving the default build behavior and existing production-confirmation checks. Added focused argument tests and documented the option. This is CLI behavior verification only; it does not change migration source or prove a database update.

| Check | Result | Evidence |
|---|---|---|
| Focused Vitest | PASS, 2/2 | `vitest run tests/db-update.args.test.ts`, exit 0 |
| TypeScript typecheck | PASS | `tsc --noEmit`, exit 0 |
| CLI package compile | PASS | `node node_modules/typescript/bin/tsc --pretty false`, exit 0 |
| Built CLI help | PASS | `node SCRIPE-Dev-Tools/scripe.js db update --help`, exit 0; help lists `--no-build` |
| `pnpm build` wrapper | BLOCKED | Exit 1 before build; pnpm failed opening its SQLite store database. Did not retry or reinstall dependencies. |
| PostgreSQL apply | NOT RUN | Current app configuration targets shared `SCRIPE_SHARED`; it is not the named isolated scratch target. No migration was applied. |

Files changed by this follow-up: `SCRIPE-Dev-Tools/scripe-cli/src/commands/db.ts`, `SCRIPE-Dev-Tools/scripe-cli/src/registrars/database.ts`, `SCRIPE-Dev-Tools/scripe-cli/tests/db-update.args.test.ts`, and `.agents/rules/cli-tools.md`. No Party-owned source or migration files were changed by this follow-up.

## Files changed

The original stage changes only Communication migration source under the three provider folders, with the prior migration files replaced by the nine current generated migration/designer/snapshot files. The follow-up changes the CLI update command, its focused tests, the CLI rule entry, and this report. No Party-owned source or database data was changed.
