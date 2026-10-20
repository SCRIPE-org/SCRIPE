# Stage 278 — AuditService PostgreSQL schema routing

**Date:** 2026-10-20  
**Scope:** Remove hardcoded PostgreSQL persistence routing from the ordinary AuditService write path and verify persistence through Identity's mapped context.

## Change

`AuditService.WriteLogAsync` previously issued an interpolated PostgreSQL `INSERT INTO identity.audit_logs`, bypassing the `IAuditDbContext` model mapping and failing when Identity's mapped schema differs from `identity`. It now uses `context.AuditLogs.Add(log)` followed by `SaveChangesAsync` for all providers. PostgreSQL timestamps retain the previous UTC normalization before persistence. The committed entity-change path already uses the mapped EF context and remains unchanged.

Added a PostgreSQL integration fact that sends an ordinary request audit log through `AuditService`, reads it through `PostgreSqlIdentityDbContext`, checks the UTC timestamp and synthetic endpoint, then removes the test row. The existing committed-audit concurrency/deduplication fact runs beside it as a regression check.

## Verification

| Check | Command / target | Result |
|---|---|---|
| Regular audit persistence + committed-audit redelivery | `dotnet test SCRIPE-Backend/tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-restore -p:NuGetAudit=false --filter 'FullyQualifiedName~Regular_audit_write_persists_via_the_configured_identity_context'` against `SCRIPE_SHARED_SF_API_TEST` | **PASS**, exit 0; 1 passed |
| Focused audit regression pair | Same project with `--no-build` and filter for the regular-write fact plus `Concurrent_committed_audit_delivery_with_same_event_id_persists_once` | **PASS**, exit 0; 2 passed, 0 failed |

The integration-test project was compiled by the first test command after the source and test changes. Both facts use a direct `PostgreSqlIdentityDbContext`; they do not start the full API test host.

## Limits and remaining issue

A first attempt to run the new fact in `CommittedEntityAuditPostgreSqlTests`, which inherits `BaseIntegrationTest`, failed before reaching the test body. Its `WebApplicationFactory` startup tried to reapply Identity migrations to the existing API scratch and received `42P07: relation "audit_logs" already exists`. The test was moved to the direct-context PostgreSQL acceptance class, avoiding unrelated full-host startup. This confirms migration drift in `SCRIPE_SHARED_SF_API_TEST`; it was not reset.

The code now follows whichever schema the configured Identity EF model maps, but a non-default schema was not provisioned for runtime testing. SQL Server and Oracle were not run. The prior full backend solution build (Stage 273) preceded this source change; the API integration project build/test after this change passed, but the full solution build was not repeated.
