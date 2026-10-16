# Stage 40 — Venue PostgreSQL acceptance

**State:** VERIFIED for the existing Venue PostgreSQL acceptance scope — all four provider facts and the complete Venue test project pass against the isolated PostgreSQL 18.6 scratch database. Broader Venue mutations, quotas, provider parity, and host composition remain open.

**Scope:** Execute the existing Venue PostgreSQL tests covering reservation idempotency, lifecycle receipt atomicity, audit transaction behavior, and rollback. No implementation source, migration, or Party file changed.

**Isolation:** Used the preserved test cluster under `05_EVIDENCE/stage38-pg-data` and the exact test-fixture database `SCRIPE_SHARED_SF_VENUE_TEST`, with the server bound only to `127.0.0.1:55436`. The process-only `SCRIPE_VENUE_POSTGRESQL_TEST` override was cleared after each command. Neither `SCRIPE_SHARED` nor any Party database was accessed. The full-suite retry started and stopped the isolated cluster within the same PowerShell process; `pg_ctl stop -m fast -w` reported `server stopped` (exit 0). No Docker or Redis runtime check was attempted, per owner instruction.

| Check | Result |
|---|---|
| PostgreSQL server | 18.6, isolated cluster; loopback only |
| Filtered Venue PostgreSQL facts | **4 passed, 0 failed, 0 skipped; exit 0** |
| Full Venue.Application.Tests suite | **519 passed, 0 failed, 0 skipped; exit 0** |
| Failed attempt retained | Full suite initially had 515 non-provider passes and 4 provider failures from connection refusal after the separate foreground server session expired; no assertion failed. The controlled same-process retry passed all 519. |
| Shared development / Party DB access | None |

The four provider cases passed for same-key draft concurrency/payload conflict; check-in status/history/receipt commit and rollback after a post-CAS failure; failed-save audit snapshot coalescing; and audit deferral until explicit transaction commit with rollback discard. These are PostgreSQL results for those cases only; they do not establish every Venue mutation path or universal audit delivery durability.

**Commands and evidence:** Working directory was `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`. Connection overrides targeted only the isolated scratch database and did not include any credential values in output.

```text
dotnet test tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Debug --filter "FullyQualifiedName~VenuePostgreSqlAcceptanceTests" --logger "console;verbosity=normal" -p:NuGetAudit=false
Exit 0; 4 passed, 0 failed, 0 skipped.
Evidence: 05_EVIDENCE/stage40-venue-postgresql-tests.log

dotnet test tests\Venue.Application.Tests\Venue.Application.Tests.csproj --no-build --no-restore -c Debug --logger "console;verbosity=minimal"
Initial separate-session run: exit 1, 515 passed, 4 connection-refused failures. Preserved at 05_EVIDENCE/stage40-venue-full-tests.log.

The full suite was then rerun in one PowerShell session that started the isolated cluster, ran the suite, and stopped the cluster with fast shutdown.
Exit 0; 519 passed, 0 failed, 0 skipped.
Evidence: 05_EVIDENCE/stage40-venue-full-postgres-session-retry.log, stage40-venue-postgres-session.log, and stage40-venue-postgres-stop.log.
```

**Acceptance disposition:** `VEN-01` remains PARTIAL because this suite does not cover all Venue operations, quota coupling, or other providers. `SEC-02` remains PARTIAL because centralized post-commit audit persistence is still best-effort, although the save-attempt and explicit-transaction behaviors now have fresh PostgreSQL evidence. Overall strict DoD remains **2/37 (5%)**.

**Next useful work:** Continue remaining provider acceptance for CatalogPricing and the unresolved shared audit/outbox paths. Keep any Party work under its owning team; no Party source was touched.
