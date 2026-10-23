# STAGE 150 — Held Venue cancellation quota reconciliation

**State:** COMPLETE for the bounded acceptance scope below.

**Scope:** Verify held-reservation T13 cancellation when the post-commit quota release fails, confirm committed Venue state is sufficient for the existing reconciliation job, and verify receipt replay does not repeat the failed release.

**Implementation:** No production code changed. The existing provider acceptance helper now seeds an active hold, injects a deterministic quota-provider failure, exercises the production cancellation handler and `BookingQuotaReconciliationJob`, and checks committed history, receipt, reservation state, capacity release and reconciliation values. Test cleanup removes dependent holds before reservations. A narrow cleanup handles leftovers from the failed earlier test attempt. The failure is synthetic; it proves Venue's committed source state and reconciliation path, not a live Entitlements provider outage.

**Provider evidence:** PostgreSQL `SCRIPE_SHARED_SF_VENUE_TEST` and SQL Server LocalDB `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST` both pass the held-cancellation fact. The test uses the development root `Database__ConnectionString`, overrides only the database to the approved scratch database, and does not print credentials. Oracle remains unverified.

**Verification:**

- Focused command: `dotnet test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~Held_cancellation_repairs_failed_quota_release_from_committed_source_state' --logger 'console;verbosity=minimal'` — exit 0; 2 passed, 0 failed, 0 skipped (PostgreSQL and SQL Server LocalDB). The command compiled the changed test source.
- Full command: `dotnet test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --logger 'console;verbosity=minimal'` — exit 0; 556 passed, 0 failed, 0 skipped, with both approved scratch providers enabled.
- One earlier full-suite invocation exited 1 with 11 PostgreSQL password-authentication failures. That invocation selected the first among multiple environment connection-string settings. A subsequent run explicitly selected the root `Database__ConnectionString` and passed; the initial credential mismatch was not independently isolated.
- The build emitted the installed .NET preview SDK notice, existing `System.Security.Cryptography.Pkcs` NU1902/NU1903 advisories, and NU1900 vulnerability-feed connectivity warnings. No package restore was requested.

**Behavior verified:** A held cancellation commits T13 state/history/receipt and releases capacity even when the external quota release fails; the existing reconciliation job derives used/reserved counts from persisted Venue state; a normalized retry replays the receipt and does not call quota release again. Assertions verify the failed release occurred once and reconciliation reports zero used and zero reserved for the synthetic tenant/resource.

**Limits:** The quota provider is a substitute and the database state is synthetic. This does not prove a live Entitlements service outage, distributed reconciliation-worker behavior, process-crash recovery, or Oracle semantics. It does not close `VEN-01`, `IDEM-05`, `DB-PG`, or `DB-SS`; those gates still require broader operation and failure matrices. Strict DoD remains **2/37 (5%)**.

**Party isolation:** No Party source, tests, migrations, contracts, or workspace were modified by this stage.
