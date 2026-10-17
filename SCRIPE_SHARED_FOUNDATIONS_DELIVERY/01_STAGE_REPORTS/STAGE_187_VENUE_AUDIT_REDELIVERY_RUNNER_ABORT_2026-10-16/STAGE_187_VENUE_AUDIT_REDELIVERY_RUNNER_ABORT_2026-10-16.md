# STAGE 187 — Venue audit redelivery PostgreSQL runner attempt

**State:** BLOCKED before test discovery; no code change.  
**Actual stage scope:** Re-attempt only the previously recorded Venue-to-Identity outbox redelivery fact after the Identity PostgreSQL migration update.  
**PostgreSQL target:** The process privately derived the configured PostgreSQL connection from `SCRIPE-Backend/src/Host/API/.env.development`, validated the configured provider and loopback host, and retargeted only the database name to `SCRIPE_SHARED_SF_API_TEST` and `SCRIPE_SHARED_SF_VENUE_TEST`. No credential or connection-string value was emitted. The API test fixture migration list does not migrate `PartyKernelDbContext`; the Venue fact applies Venue migrations to the explicitly guarded Venue scratch target.

## Execution

Command from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`:

```powershell
dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~Venue_change_flows_through_its_postgresql_outbox_to_central_audit_and_redelivers_once' --logger 'console;verbosity=minimal'
```

**Result:** Exit 1. One test assembly matched, but `vstest.console` failed to connect to testhost after 90 seconds. No test discovery count or assertion result was produced. The runner reported testhost PID 34544 still running; a read-only `Get-Process` check confirmed it later exited. It was not terminated manually. This is not a test failure at an assertion and not a PostgreSQL result.

## Acceptance and safety

No acceptance gate closes; strict DoD remains **2/37 (5%)**. PostgreSQL behavior for Venue-to-central audit redelivery remains **NOT_VERIFIED**. No source, migration, lockfile, or Party file was changed. The API integration runner handshake has now blocked this fact on repeated attempts; do not repeat this command with unchanged runner conditions. Continue with an independent executable acceptance path or wait for the owner-side testhost issue to change.
