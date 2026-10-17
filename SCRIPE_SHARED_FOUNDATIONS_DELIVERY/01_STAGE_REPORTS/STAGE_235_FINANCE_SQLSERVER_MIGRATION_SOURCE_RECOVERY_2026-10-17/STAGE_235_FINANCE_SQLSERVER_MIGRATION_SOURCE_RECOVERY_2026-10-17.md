# STAGE 235 — Finance SQL Server migration source recovery
**State:** PARTIAL

**Actual stage scope:** Restore the accidentally removed Finance SQL Server no-op migration pair, verify its source and model snapshot, compile it, and attempt the guarded acceptance class. No database reset or explicit migration command was run.

**Decisions and ownership:** The restored pair uses historical ID `20261017151722_FinanceSqlServerOutboxOwnershipSnapshotTransition`, independently observed as a migration attribute on the pre-existing compiled Debug assembly. The pair was regenerated from the current Release model/snapshot by EF Core tooling; generated class and identity names were aligned to the verified historical identity. This restores equivalent no-op behavior, not byte-identical source. Both `Up` and `Down` are empty.

**Files and real code changes:**
- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Migrations/SqlServer/20261017151722_FinanceSqlServerOutboxOwnershipSnapshotTransition.cs` — regenerated no-op source, 509 bytes.
- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Migrations/SqlServer/20261017151722_FinanceSqlServerOutboxOwnershipSnapshotTransition.Designer.cs` — regenerated target model and historical ID, 39,202 bytes.
- `SqlServerFinanceDbContextModelSnapshot.cs` was not changed; SHA-256 is `84B43922965C5E50163B6E6D92944B6F10F9211E4EDBB2AB783CA9D9ECD4C64D`.

**Before → after behavior:** Before, source lacked a migration whose ID remained in an existing compiled artifact. After, source discovery includes the historical ID and a regenerated no-op designer. There are no create/drop/raw SQL operations in the restored migration. The Stage231 scratch database migration state is unknown.

**Production adopter / module impact:** Finance SQL Server source history only. No Party source, migration, contract, or active Party worktree was touched.

**Security, architecture and Party compatibility:** No table or business data operation is performed by the restored no-op migration. Exact historical target-model equivalence remains unverified because the original source was inaccessible. Party remains untouched; whole-worktree Git provenance remains subject to the earlier metadata access limitation.

**PostgreSQL evidence:** Prior selected PostgreSQL evidence is unchanged. After verifying the `.env.development` provider was PostgreSQL, the configured host was loopback, and the source database was `SCRIPE_SHARED`, the connection was redirected in process memory to fixture-allow-listed `SCRIPE_SHARED_SF_API_TEST`. `dotnet test SCRIPE-Backend/tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-restore --no-build -m:1 -nr:false --filter FullyQualifiedName~FinancePostgreSqlAcceptanceTests --logger "console;verbosity=minimal"` exited 1 after the 60-second VSTest connection timeout. No test count or assertion was reported. The testhost exited naturally after abort; the scratch database was not reset or inspected, so its state remains unknown. No credentials or connection-string values were recorded.

**Other provider status:** Finance SQL Server source compilation PASSED; runtime acceptance NOT_VERIFIED. Oracle NOT_RUN.

**Build and test evidence:**
- Four initial Finance Infrastructure Release build attempts under SDK 10.0.400 exited 1 with 0 warnings and 0 errors. These included minimal, normal, diagnostic-capture, and `BuildProjectReferences=false` variants.
- `dotnet build SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Finance.Infrastructure.csproj -c Release --no-restore -m:1 -nr:false -v:normal` — exit 0, 0 warnings, 0 errors, 34.85 seconds, stable SDK 10.0.400. The trace showed VBCSCompiler named-pipe connection denied; single-node/no-reuse completed compilation successfully.
- Direct `GetTargetFrameworks` and `_GetProjectReferenceTargetFrameworkProperties` MSBuild target checks — exit 0.
- `dotnet exec C:/Program Files/dotnet/sdk/10.0.400/dotnet.dll ef migrations has-pending-model-changes --project SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure --startup-project SCRIPE-Backend/src/Host/API --context SqlServerFinanceDbContext --configuration Release --no-build` — exit 0; “No changes have been made to the model since the last migration.” This is model/snapshot validation, not database execution.
- EF SQL Server migration script generation from 20261017134949_FinanceSqlServerOutboxSnapshotTransition to 20261017172810_FinanceSqlServerEnsureOutboxInboxTables was attempted after source restoration. Exit 1; no generated SQL text was returned to the check, and the command failure details were not retained. No script DDL, no-drop behavior, or database execution is claimed for this post-restoration attempt. Earlier Stage234 script evidence predates this restored source pair.
- `dotnet test SCRIPE-Backend/tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-restore -m:1 -nr:false -p:UseSharedCompilation=false --filter FullyQualifiedName~FinanceSqlServerAcceptanceTests --logger "console;verbosity=minimal"` on the fixture-approved `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE231_TEST` target — exit 1 after the 60-second VSTest connection timeout; no test count or assertions were reported. The testhost exited naturally within 30 seconds after the abort; it was not terminated. Stage234 had earlier 90-second and 180-second failures. The scratch migration state remains unknown and was not reset.

**Known problems and unverified claims:** The restored designer is regenerated and not proven byte-identical or model-equivalent to the removed historical designer. SQL Server runtime migration and table-preservation behavior remain unverified because the acceptance testhost did not connect. No tests are claimed as passed in this stage. No explicit migration apply/reset was run.

**Acceptance IDs closed / still open:** No original 37-gate acceptance item is closed or promoted; strict DoD remains 2/37. Migration source is restored and compiled, while database application, existing-row preservation, and runtime assertions remain open.

**Next stage dependencies and concrete owner actions:** Keep the scratch database intact. Do not repeat the acceptance class until testhost conditions change. Once VSTest can connect, run the existing class on its allow-listed target and inspect actual assertions. Preserve the generated migration and source identity; do not generate another candidate or fabricate migration history.





## Final verification update — API host and EF script (2026-10-17)

- `dotnet build SCRIPE-Backend\src\Host\API\API.csproj -c Release --no-restore -m:1 -nr:false -v:minimal` — exit 0, API output produced, 0 errors and 27 warnings, .NET SDK 10.0.400, 27:38.77. Existing warnings include EF1002 for interpolated `ExecuteSqlRawAsync` calls in Core and Identity and CS8981 for generated Integrations migration class names. This is a solution-reference build, not a test run.
- `dotnet ef migrations script 20261017134949_FinanceSqlServerOutboxSnapshotTransition 20261017172810_FinanceSqlServerEnsureOutboxInboxTables --project SCRIPE-Backend\src\Modules\Finance\Finance.Infrastructure\Finance.Infrastructure.csproj --startup-project SCRIPE-Backend\src\Host\API\API.csproj --context SqlServerFinanceDbContext --configuration Release --no-build` — EF invocation failed before project metadata was loaded. The CLI reported `System.Security.SecurityException: Requested registry access is not allowed` and `Unable to retrieve project metadata`; no SQL was generated.
- Retried once with `dotnet exec C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll ef ...` and the same target arguments. It failed with the same registry access denial before project metadata or SQL generation. No further retry is justified under unchanged conditions.
- Therefore the regenerated no-op migration is compile-verified and has no pending model drift, but the post-restoration guarded SQL Server queue-adoption script is **NOT_VERIFIED**. The failed script checks observed no SQL text; they do not prove the migration contains no drops or preserves rows. No database was modified.

### Static mapping cross-check

- `BaseDbContext.ApplyOutboxConfigurations` maps the entities to `outbox_messages` and `inbox_messages` (`SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs`, lines 169–192).
- `DatabaseConventions.ConvertTableName` converts SQL Server table names to PascalCase (`SCRIPE-Backend/src/Core/Core.Infrastructure/Database/DatabaseConventions.cs`, lines 107–115). The Finance SQL Server snapshot and migration designer therefore record `OutboxMessages`/`InboxMessages`, matching the SQL Server migration's identifiers. This resolves the apparent underscore/case mismatch at source level.
- The migration checks columns, primary keys and the named `ProcessedOn` indexes before adopting existing tables; its `Down` is intentionally empty to avoid dropping queue data. These are static source observations only. No generated SQL, provider execution, or row-preservation assertion is available from this checkpoint.


