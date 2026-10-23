# OrganizationCore Outbox Migration Ownership Correction — 2026-10-22

## Change

The generated SQL Server and Oracle `Initial` migrations already create OrganizationCore-owned Outbox/Inbox tables, but their provider DbContexts still inherited `IncludeOutboxInMigrations = false`. The shared startup initializer therefore treated those provider contexts as Core-initializer-owned. Set the flag to `true` in both provider contexts, matching the existing PostgreSQL context and the generated migrations. This prevents duplicate schema provisioning paths and aligns runtime composition with module-owned migration governance.

No EF model shape changed, so no migration was generated or edited.

## Files

- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Persistence/ProviderDbContexts.cs`
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Infrastructure/OutboxMigrationOwnershipTests.cs`

## Verification

From `SCRIPE-Backend`:

```powershell
dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~OutboxMigrationOwnershipTests' --logger 'console;verbosity=normal'
```

**Exit 0; 1 test passed, 0 failed, 0 skipped.** The test builds the Release test-project dependency graph and verifies the Core `OutboxTableInitializer` skips SQL Server, Oracle, and PostgreSQL OrganizationCore contexts because all three are migration-owned. It uses no database connection.

## Limits

This verifies DI/runtime ownership selection and compiles the changed contexts. It does not runtime-apply SQL Server or Oracle migrations. Their provider certification remains **NOT_RUNTIME_VERIFIED**. PostgreSQL migration and OrganizationCore acceptance evidence remains the separately recorded 8/8 suite; it was not rerun because the change only affects SQL Server/Oracle initializer ownership.
