# Module Outbox/Inbox Migration Ownership Reconciliation — 2026-10-22

## Verified defect and correction

ADR-011 makes each module's migrations the authoritative owner of its Outbox/Inbox tables. The regenerated provider baselines already created those tables, but eleven registered module base DbContexts inherited `IncludeOutboxInMigrations=false`. The shared startup initializer therefore still attempted to treat those module-owned schemas as Core-owned. That creates an unnecessary second schema-provisioning path and can require application-startup DDL privileges even after migrations have run.

Set migration ownership to true in the affected module base contexts. OrganizationCore's provider contexts were also aligned for SQL Server and Oracle. Existing contexts with provider-specific true overrides remain unchanged. Core retains the initializer only as a fallback for contexts that intentionally do not own migrations; it now skips all 17 registered module outbox contexts.

No EF model shape changed and no migration source was edited or generated.

## Source files changed

- `SCRIPE-Backend/src/Modules/Analytics/Analytics.Infrastructure/Persistence/AnalyticsDbContext.cs`
- `SCRIPE-Backend/src/Modules/CatalogPricing/CatalogPricing.Infrastructure/Persistence/CatalogPricingDbContext.cs`
- `SCRIPE-Backend/src/Modules/WorkManagement/WorkManagement.Infrastructure/Persistence/WorkManagementDbContext.cs`
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs`
- `SCRIPE-Backend/src/Modules/Compliance/Compliance.Infrastructure/Persistence/ComplianceDbContext.cs`
- `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/CustomFieldsDbContext.cs`
- `SCRIPE-Backend/src/Modules/Plugins/Plugins.Infrastructure/Persistence/PluginsDbContext.cs`
- `SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/Persistence/PartyKernelDbContext.cs` (persistence ownership flag only; no Party domain/identity/migration/UI change)
- `SCRIPE-Backend/src/Modules/Integrations/Integrations.Infrastructure/Persistence/IntegrationsDbContext.cs`
- `SCRIPE-Backend/src/Modules/Media/Media.Infrastructure/Persistence/MediaDbContext.cs`
- `SCRIPE-Backend/src/Modules/Marketplace/Marketplace.Infrastructure/Persistence/MarketplaceDbContext.cs`
- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Persistence/ProviderDbContexts.cs`
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Infrastructure/OutboxMigrationOwnershipTests.cs`

## Evidence

- Read-only static source scan: **17/17** registered outbox modules have an effective migration-owned override; no registered module tree has an explicit false override.
- Read-only scan of generated provider `Initial` migrations: **51/51** (17 modules × PostgreSQL, SQL Server, Oracle) contain `CreateTable` operations for both Outbox and Inbox. Oracle Venue identifiers are normalized before comparison because its current convention transforms uppercase identifiers (for example, `O_U_T_B_O_X__M_E_S_S_A_G_E_S`); the generated migration and its Designer/snapshot agree.
- Focused ownership test, from `SCRIPE-Backend`:

```powershell
dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~OutboxMigrationOwnershipTests' --logger 'console;verbosity=normal'
```

  **Exit 0; 1 passed, 0 failed, 0 skipped.** It constructs the SQL Server, Oracle, and PostgreSQL OrganizationCore contexts and verifies the registered Core initializer skips all three migration-owned contexts.
- Core initializer behavior tests:

```powershell
dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~OutboxTableInitializerTests' --logger 'console;verbosity=normal'
```

  **Exit 0; 2 passed, 0 failed, 0 skipped.** Both single- and multi-database modes skip a migration-owning context.
- Full backend Release solution build:

```powershell
dotnet build SCRIPE-Backend.slnx -c Release --no-restore --disable-build-servers -m:1 -p:UseSharedCompilation=false -v:minimal
```

  **Exit 0; 0 errors, 46 warnings; elapsed 1m25s.** The warnings are existing package advisory and API integration-test EF1002 warnings; this change introduced no new compiler error.

## Limits

This closes migration-vs-initializer ownership configuration for the 17 registered module contexts and verifies compilation plus initializer skip behavior. It does **not** runtime-certify SQL Server or Oracle, nor does it prove every module's business event is transactionally captured. PostgreSQL behavior remains covered only by the previously named selected suites. The separate Venue→Identity outbox redelivery test remains **NOT_VERIFIED** because VSTest could not connect to testhost after bounded 90s, 180s, and 300s waits.
