# Stage 41 — CatalogPricing PostgreSQL regression

**State:** VERIFIED for the current CatalogPricing PostgreSQL acceptance scope — the full module test project passed with its real PostgreSQL acceptance fact enabled after the shared Core audit-interceptor changes.

**Actual stage scope:** Re-run current CatalogPricing persistence and idempotency coverage against the isolated PostgreSQL 18.6 lane. This checks the existing owner-module adapter and its interaction with the newer shared audit behavior. No CatalogPricing, Core, migration, or Party source was changed in this stage.

**Decisions and ownership:** CatalogPricing remains owner of capture intent, normalized idempotency key, persisted snapshot/lines, and its relational transaction. No shared receipt or cross-module persistence layer was introduced.

**Production adopter / module impact:** CatalogPricing is the production module under test. The PostgreSQL test applies its own migrations, persists the synthetic snapshot and line set, exercises normalized replay, changed-intent conflict and two-context same-key contention, and cleans up test data. It does not use Party or a shared development database.

**PostgreSQL evidence:** PostgreSQL 18.6 in the isolated test cluster under `05_EVIDENCE/stage38-pg-data`; target database was the exact fixture-approved `SCRIPE_SHARED_SF_CATALOG_TEST`, loopback port 55437. The cluster was started, tested, and stopped with fast shutdown inside one PowerShell process. Stop exit code was 0.

| Command | Result |
|---|---|
| `dotnet test tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Debug --logger 'console;verbosity=minimal' -p:NuGetAudit=false` | Exit 0; 118 passed, 0 failed, 0 skipped; includes PostgreSQL acceptance |

**Evidence:** `05_EVIDENCE/stage41-catalog-postgresql-tests.log`, `stage41-catalog-postgres-server.log`, and `stage41-catalog-postgres-stop.log`. The test run compiled CatalogPricing and its current dependencies. The process-only `SCRIPE_CATALOGPRICING_POSTGRESQL_TEST` override targeted only the isolated database and was removed after execution; no connection string or credential was recorded.

**Other providers:** SQL Server and Oracle runtime behavior was not exercised in this stage. Docker and Redis runtime checks were not attempted, per owner instruction.

**Known problems and unverified claims:** This is one module/provider acceptance suite. It does not establish behavior for every CatalogPricing mutation, every failure boundary, SQL Server/Oracle parity, global idempotency atomicity, or all consumers. Baseline/worktree provenance remains a separate open gate.

**Acceptance IDs closed / still open:** `CAT-01` remains PASS for its bounded PostgreSQL scenarios; this stage refreshes E3 evidence against current module source after shared Core changes. It does not promote any additional global gate. Strict DoD remains **2/37 (5%)**.

**Next stage dependencies and concrete owner actions:** Continue with the highest-value remaining search/privacy and idempotency boundary gaps. Preserve module ownership and keep Party source untouched.
