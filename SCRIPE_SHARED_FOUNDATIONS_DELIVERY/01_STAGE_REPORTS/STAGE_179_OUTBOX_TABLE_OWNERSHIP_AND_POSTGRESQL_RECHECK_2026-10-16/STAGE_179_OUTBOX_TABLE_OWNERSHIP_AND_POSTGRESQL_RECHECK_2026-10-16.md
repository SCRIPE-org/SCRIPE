# Stage 179 — Outbox table ownership and PostgreSQL recheck

**Date:** 2026-10-16  
**Status:** PARTIAL — a Core ownership mismatch was corrected and the complete Core application test suite passes; PostgreSQL acceptance did not reach its test method because the API scratch schema failed during host seeding.

## Verified cause and change

Venue's generated provider migration snapshots mark Core outbox/inbox tables as excluded from EF migrations. BaseDbContext nevertheless reported that every context owned those migrations. OutboxTableInitializer.StartAsync therefore skipped its provider-aware table provisioning for all ordinary module contexts. That ownership mismatch left migration-created scratch schemas without outbox tables.

The fix makes outbox/inbox tables excluded from a context's EF migrations by default and derives migration ownership from the existing opt-in IncludeOutboxInMigrations setting. The initializer remains the table owner by default and creates the tables using its existing provider-specific idempotent SQL. The initializer's documentation now describes the actual ownership. The Venue audit acceptance helper now invokes the same initializer after migrations for its isolated source context, so the test covers both schema provisioning and delivery.

Changed files:

| File | Change |
|---|---|
| SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs | Default outbox/inbox migration inclusion is false; table mapping marks the tables excluded unless a context explicitly opts into migrations; migration ownership follows that opt-in. |
| SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxTableInitializer.cs | XML documentation now states the default provider-aware provisioning ownership. Runtime SQL behavior is unchanged. |
| SCRIPE-Backend/tests/API.IntegrationTests/Persistence/CommittedEntityAuditPostgreSqlTests.cs | The Venue audit test setup invokes the production initializer for its guarded source context after applying module migrations. |
| docs/en/technical-docs/23-infrastructure/06-outbox-pattern.md | Rewritten to describe current outbox ownership, delivery, and limits. |
| docs/ar/technical-docs/23-infrastructure/06-outbox-pattern.md | Arabic portal page aligned with current behavior. |
| .agents/memory/DECISION_LEDGER.md | ADR-009 records the established provisioning ownership and its remaining provider-verification gates. |

No PartyKernel source, migrations, deployment settings, dependencies, or production database were changed.

## Verification

| Check | Command / target | Result |
|---|---|---|
| Focused initializer tests | dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~OutboxTableInitializerTests"; backend root | PASS, 2 passed, 0 failed/skipped; exit 0. The command compiled the changed Core source and dependent API/module graph. |
| Full Core application tests | dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-build --no-restore; backend root | PASS, 355 passed, 0 failed/skipped; exit 0; test duration 6 seconds. |
| Venue PostgreSQL audit/redelivery fact, without explicit opt-in variables | dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter "FullyQualifiedName~Venue_change_flows_through_its_postgresql_outbox_to_central_audit_and_redelivers_once"; backend root | SKIPPED, 1 skipped; exit 0. The test requires explicit scratch connection variables. |
| Same Venue PostgreSQL fact, first explicit attempt | Same filter with process-only connection values derived from API .env.development and retargeted to the approved loopback scratch names | .NET CLI failed before test startup because the restricted process could not read a Windows telemetry registry key; no database test ran. |
| Same Venue PostgreSQL fact, after approved elevated retry and code change | Same filter, Release build enabled; API and Venue connection builders validated loopback and exact database names before launching | FAIL before the test method. API test-host startup ran its migration setup, then PermissionSeeder failed because identity.permissions was absent in the API scratch schema. 0 passed, 1 failed; exit 1; test assertions did not run. |
| Migration CLI discovery | node SCRIPE-Dev-Tools/scripe.js db --help; repository root | FAIL before execution because that documented path does not exist in this checkout. The tool source is under SCRIPE-Dev-Tools/scripe-cli; no package install or alternate CLI execution was attempted. |

The sandboxed .NET CLI registry failure was resolved only for the single approved test invocation by using the tool's elevated execution path with telemetry disabled. Connection values were held in the PowerShell process and were not printed.

The test factory calls Database.Migrate() for its configured contexts before API host seeding. The failed host run may therefore have applied existing migrations to the approved SCRIPE_SHARED_SF_API_TEST scratch database. The exact applied migration set was not emitted or separately queried. No Venue audit assertion ran, and no Venue scratch schema result is claimed. The first explicit attempt's cleanup exception mentioned a missing outbox_messages relation at the test's finally block; because cleanup could mask an earlier exception, it is not treated as proof that the test assertions passed or failed.

Build output contained preview .NET SDK notices and existing package vulnerability advisories. No package graph was changed.

## Acceptance and remaining gates

This stage does not promote an acceptance gate. Strict DoD remains **2/37 (5%)**. PostgreSQL outbox provisioning and Venue delivery remain PARTIAL/UNVERIFIED at runtime after the changed code. SQL Server and Oracle runtime behavior remain NOT_RUN for this change. The API integration harness must be supplied a correctly initialized API scratch schema before this acceptance can execute; the missing identity.permissions relation is the immediate observed blocker. Provider parity, startup provisioning for every registered context, and full outbox reliability are still open.

The change is limited to reconciling the existing migration-exclusion metadata with the existing provider-aware initializer. It does not claim distributed lock fencing, crash recovery, exactly-once delivery, or enterprise readiness.
