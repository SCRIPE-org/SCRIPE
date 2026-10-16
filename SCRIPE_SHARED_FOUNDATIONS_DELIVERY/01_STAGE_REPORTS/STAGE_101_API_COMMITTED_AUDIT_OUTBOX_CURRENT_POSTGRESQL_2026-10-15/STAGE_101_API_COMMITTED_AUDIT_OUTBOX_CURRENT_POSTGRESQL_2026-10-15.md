# Stage 101 — Current API committed-audit and Outbox integration

**State:** Focused real API-host PostgreSQL integration class passes 2/2 on current source.

**Scope:** Re-execute the API tests for central committed-audit delivery and the Venue-to-Identity outbox path after the Stage 95 change that resolves each domain-event publisher from its own DI scope. The tests use the production API test host and production dispatcher/publisher paths.

**Execution safety:** The API test host used `SCRIPE_SHARED_SF_API_TEST`; the Venue provider used `SCRIPE_SHARED_SF_VENUE_TEST`. Both were derived from API development settings inside the process, required loopback, and replaced the configured database name with the exact per-suite disposable target. Credentials and connection values were neither emitted nor saved. Tests used synthetic GUID-scoped rows and their existing cleanup. No Party source or dedicated Party database was used.

**Command:**

```powershell
dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore -m:1 --filter 'FullyQualifiedName~CommittedEntityAuditPostgreSqlTests' --logger 'console;verbosity=minimal'
```

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.  
Current result: **exit 0; 2 passed, 0 failed, 0 skipped, 2 total; 18 seconds.** The assertions cover committed audit after source outbox delivery and a Venue mutation delivered through the production dispatcher to central Identity audit, including a simulated lost acknowledgment and one-row replay result.

**Setup attempt:** An initial invocation enabled only the API scratch connection. One fact passed; the other stopped at its guard because it separately requires the approved Venue scratch connection. That run exited 1 with 1 pass and 1 setup failure before the second test accessed a database. The corrected invocation supplied both guarded target databases and passed 2/2. No product assertion failed in the initial run.

**Evidence level:** E3 for these two production-composition flows on PostgreSQL. This does not prove physical process-crash recovery, cross-database outage recovery, all consumer types, multi-host lock fencing, or SQL Server/Oracle central audit delivery. `SEC-02` and `REL-01` remain PARTIAL; strict DoD remains **2/37 (5%)**.

Docker and Redis were not used.
