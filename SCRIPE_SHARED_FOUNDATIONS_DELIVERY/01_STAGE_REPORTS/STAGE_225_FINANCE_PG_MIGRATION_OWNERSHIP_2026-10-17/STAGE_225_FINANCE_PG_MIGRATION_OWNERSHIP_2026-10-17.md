# Stage 225 — Finance PostgreSQL Migration Ownership

**Date:** 2026-10-17  
**Result:** PostgreSQL context registration now agrees with the generated Finance migrations; provider-enabled Finance acceptance passed.  
**Strict original DoD:** 2/37 (5%), unchanged.

## Change

`PostgreSqlFinanceDbContext` now overrides `IncludeOutboxInMigrations` to `true`. With ADR-011 and Stage 222's Finance-owned PostgreSQL outbox/inbox migrations, this tells the existing `OutboxTableInitializer` to skip that context instead of acting as a second schema owner. The override is provider-specific: SQL Server and Oracle Finance contexts still use the existing initializer path because their module-owned migration state was not established here. The legacy schema initializer acceptance intentionally uses a separate `LegacySchemaFinanceDbContext` and remains unchanged.

No migration source was manually edited or generated in this slice. No Party-owned code was changed.

## Verification

Command, from `D:\01_PROJECTS\SCRIPE`:

```powershell
dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'
```

**Exit 0; 17 passed, 0 failed, 0 skipped; 3 seconds test duration.** The changed Finance infrastructure and test project compiled. Tests ran on the approved loopback PostgreSQL scratch `SCRIPE_SHARED_SF_API_TEST`, with the target name substituted in process and no credentials emitted. The current run did not emit engine version; PostgreSQL 18.6 had been observed on this same named target in Stage 218. The class includes generated migration application, Finance payment/allocation/refund concurrency and replay facts, audit/outbox cases, and Stage 224's namespace scenario.

## Remaining ownership gap

This aligns only Finance's PostgreSQL context with its module-owned migration. SQL Server and Oracle Finance snapshots and contexts remain under their previous provisioning state, and other module contexts have not been migrated to ADR-011. Do not infer cross-provider or platform-wide migration ownership from this result. Strict DoD stays **2/37**.
