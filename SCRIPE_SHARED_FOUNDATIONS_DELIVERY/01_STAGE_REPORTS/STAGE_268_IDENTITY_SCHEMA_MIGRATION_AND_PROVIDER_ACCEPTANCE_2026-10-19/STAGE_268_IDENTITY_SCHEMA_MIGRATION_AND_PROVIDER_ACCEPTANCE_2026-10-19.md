# Stage 268 — Identity schema migration and provider acceptance

**State:** COMPLETE for the Identity module schema alignment and bounded User/Admin lookup path on PostgreSQL and SQL Server. Oracle runtime is not verified.

**Actual stage scope:** Resolve a verified SQL Server failure where Identity migrations completed but the runtime model could not find identity.Users; preserve existing migration IDs and add a forward correction using the SCRIPE CLI.

**Verified defect:** The first guarded LocalDB acceptance run failed with Invalid object name identity.Users after EF Database.MigrateAsync. Source inspection showed IdentityDbContext sets the runtime default schema to identity, while the SQL Server historical initial migration and current pre-correction model snapshot omitted that schema. The initial migration therefore created tables in the SQL Server default schema, but the runtime model queried the identity schema. This was a real migration/model mismatch, not an IDN query issue.

**Correction and ownership:** Ran the official SCRIPE CLI generator from the monorepo root:

    node SCRIPE-Dev-Tools/scripe.js db add-migration IdentityEnforceModuleSchema -m Identity --no-build

The sandboxed first attempt exited 1 because the .NET CLI attempted restricted telemetry registry access before migration generation; no partial migration files were present. Retrying the same command with DOTNET_CLI_TELEMETRY_OPTOUT=1 and the necessary local CLI access succeeded, exit 0, for SqlServer, Oracle, and PostgreSql. No database was changed by the generator.

The generated SQL Server and Oracle migrations use EF migration operations to move module tables into the Identity schema and update affected index names. They contain no raw provider SQL, table drops, or destructive data replacement. Down reverses the schema move. The PostgreSQL provider generated a no-op migration because its existing snapshot already matches the module schema. Historical migration IDs were not rewritten.

**Files and behavior:**
- SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Migrations/SqlServer/20261019141727_IdentityEnforceModuleSchema.cs and its Designer: generated module-owned forward schema move and snapshot.
- SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Migrations/Oracle/20261019141731_IdentityEnforceModuleSchema.cs and its Designer: generated provider migration; runtime not executed.
- SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Migrations/PostgreSql/20261019141735_IdentityEnforceModuleSchema.cs and its Designer: generated provider migration; no schema operation was necessary on this provider.
- SCRIPE-Backend/tests/Identity.Application.Tests/EntityLookup/IdentityLookupSqlServerAcceptanceTests.cs: LocalDB-guarded migration, User/Admin query, Email-FLS, and rollback/reapply acceptance.
- SCRIPE-Backend/tests/Identity.Application.Tests/EntityLookup/IdentityLookupPostgreSqlAcceptanceTests.cs: guarded PostgreSQL provider search and Email-FLS acceptance.
- SCRIPE-Backend/tests/Identity.Application.Tests/GetMyMenuQueryHandlerTests.cs: narrow missing test-method boundary repair from Stage 267, required to compile the Identity test project.

**Before → after:** Before the forward migration, SQL Server applied its recorded history but tables were not available at the schema used by the current Identity context. After migration, both real Identity providers and repositories return exact IDN-email matches from synthetic tenant-owned rows. Email restriction suppresses search rows and counts; by-ID resolution returns only the permitted name/username projection. SQL Server migration rollback and reapply retain the synthetic User/Admin rows and their values.

**PostgreSQL evidence:** Configuration source SCRIPE-Backend/src/Host/API/.env.development was inspected without printing secrets. Sanitized facts: configured provider PostgreSql and host localhost; the configured database was not used. The test connection was constructed in-process with the database overridden to the approved loopback scratch SCRIPE_SHARED_SF_API_TEST. EF migrations were applied by the test. ServerVersion output: 18.6.

Working directory: SCRIPE-Backend; stable .NET SDK 10.0.400; target net10.0. Exact test command:

    dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Identity.Application.Tests\Identity.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~IdentityLookupPostgreSqlAcceptanceTests' -m:1 /nr:false -p:UseSharedCompilation=false --logger 'console;verbosity=detailed'

Result: exit 0; **1 passed, 0 failed, 0 skipped**.

**SQL Server evidence:** Dedicated LocalDB database SCRIPE_SHARED_SF_IDENTITY_SQLSERVER_TEST; integrated authentication; server version 17.00.4025. The fact applies migrations, verifies User/Admin IDN search and Email-FLS result/count suppression, rolls the latest schema migration back and reapplies it, then confirms the synthetic rows retain their values. The test guard accepts only this exact database on a localdb data source with integrated authentication. No shared development or Party database was targeted.

Exact test command:

    dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Identity.Application.Tests\Identity.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~IdentityLookupSqlServerAcceptanceTests' -m:1 /nr:false -p:UseSharedCompilation=false --logger 'console;verbosity=detailed'

Result: exit 0; **1 passed, 0 failed, 0 skipped**. The Release test build succeeded; existing NU1902/NU1903 cryptography dependency advisories and EF1002 GuardianTriggerSeeder warnings remain.

**Oracle:** Migration source was generated by the CLI, but Oracle runtime, rollback, and schema move are NOT_RUN. No cross-provider certification claim is made.

**Party and architecture:** No Party-owned source, contract, migration, database, or UI changed. Identity owns the migration and its state; queries use Identity’s own repositories and context. No global migration reset was performed.

**Acceptance status:** Identity schema alignment is runtime-verified on the dedicated SQL Server scratch; the PostgreSQL lookup path and generated PostgreSQL migration are runtime-verified on PostgreSQL 18.6; Oracle is unverified. Full Identity HTTP/PBAC integration, wider provider matrix, phone lookup adoption, duplicate candidate retrieval, and Party owner adoption remain open. Historical strict DoD remains **2/37**, not an overall completion percentage.