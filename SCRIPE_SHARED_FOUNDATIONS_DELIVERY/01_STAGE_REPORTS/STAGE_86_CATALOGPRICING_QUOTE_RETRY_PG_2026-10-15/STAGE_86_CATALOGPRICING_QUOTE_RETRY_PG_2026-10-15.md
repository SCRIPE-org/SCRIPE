# Stage 86 — CatalogPricing quote retry over PostgreSQL (2026-10-15)

**State:** COMPLETE for the bounded CatalogPricing quote-intent retry path on PostgreSQL and SQL Server LocalDB. The Shared Foundations goal remains IN PROGRESS; this stage does not certify all idempotency, provider, security, or module-adoption gates.

## Result

The frontend quote caller now uses the established Axios retry helper with the same stable business-intent key in the request body and `Idempotency-Key` header. The key is exposed on the existing `IApiService` contract. The CatalogPricing quote handler now compares all persisted semantic request fields before replay, reapplies current resource publication, operational-scope, tenant, and Party visibility checks before returning quote details, and only treats a database write failure as a replay when a matching winner can be loaded. An unrelated database failure remains an error.

The docs portal now describes `/price-quotes/calculate` as a persisted operation with stable-key retry and changed-payload conflict behavior in all seven existing locales (English, Arabic, Spanish, German, French, Russian, and Chinese). Its permission now matches the controller's `catalog-pricing.calculate-quote.view` policy, and the endpoint page's `lastUpdated` metadata is current. The previous “simulate without persisting” description was inaccurate and has been removed.

Owner-approved PostgreSQL and SQL Server LocalDB acceptance tests now drive the real CatalogPricing handler, EF repositories, and unit of work. They verify create and durable replay, two-context same-payload race convergence, changed-payload race conflict, and persisted quote/line counts. PostgreSQL additionally verifies revoked-scope non-disclosure. Each test applies the owning provider migrations to its exact scratch database and removes generated rows in `finally`.

## Changed files and ownership

- `SCRIPE-Frontend/src/core/interfaces/api.interface.ts` — adds `postWithRetry` to the existing shared API contract.
- `SCRIPE-Frontend/src/modules/venue/commercial/src/data/services/CommercialPricingService.ts` — sends quote calculation through the shared retry helper with the stable key.
- `SCRIPE-Frontend/src/modules/venue/commercial/src/data/services/CommercialPricingService.test.ts` — asserts the quote owner calls the retry contract and carries the same intent key.
- `SCRIPE-Frontend/src/modules/shared/docs/src/data/content/modules/catalog-pricing-overview.ts` and `src/locales/pages/modules/{en,ar,es,de,fr,ru,zh}.ts` — correct the docs portal's persistence/retry contract in all published locales.
- `SCRIPE-Backend/src/Modules/CatalogPricing/CatalogPricing.Application/Commands/CalculatePriceQuoteCommandHandler.cs` — performs current-authority replay checks, request-equivalence comparison, and safe concurrent-winner recovery.
- `SCRIPE-Backend/tests/CatalogPricing.Application.Tests/Commands/CalculatePriceQuoteCommandHandlerTests.cs` — covers revoked scope, changed-payload winner, and unrelated save failure.
- `SCRIPE-Backend/tests/CatalogPricing.Application.Tests/Integration/CatalogPricingPostgreSqlAcceptanceTests.cs` — adds migration-backed PostgreSQL and SQL Server LocalDB create/replay/race acceptance.

No Party-owned source, tests, migrations, database, or active Party workspace were changed by this stage. The PostgreSQL fixture uses synthetic CatalogPricing-owned records and fake read-only Party/resource boundary adapters; it does not write Party persistence.

## Verification evidence

All commands ran on 2026-10-15. Credential values are intentionally omitted. The PostgreSQL test process read `Database__ConnectionString` privately from `SCRIPE-Backend/src/Host/API/.env.development`, required `Host=localhost`, substituted only the database name in process memory with `SCRIPE_SHARED_SF_CATALOG_TEST`, and passed that process-only value to the test fixture. No connection string was printed.

| Command | Working directory | Result |
|---|---|---|
| `dotnet test tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-restore -m:1 --filter "FullyQualifiedName~CatalogPricingPostgreSqlAcceptanceTests.CalculateQuote_persists" --logger "console;verbosity=minimal"` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; PostgreSQL acceptance **1 passed, 0 failed, 0 skipped**. The test applies migrations and exercises real PostgreSQL persistence and independent-context races. |
| `dotnet test tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-restore -m:1 --logger "console;verbosity=minimal"` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; **122 passed, 0 failed, 0 skipped** with the guarded PostgreSQL acceptance enabled. Includes the new handler unit tests and existing CatalogPricing PostgreSQL test. |
| Same full CatalogPricing command with both `SCRIPE_CATALOGPRICING_POSTGRESQL_TEST` and `SCRIPE_CATALOGPRICING_SQLSERVER_TEST` set to their exact approved scratch databases | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; **123 passed, 0 failed, 0 skipped**, including migration-backed PostgreSQL and SQL Server LocalDB quote acceptance. |
| Focused SQL Server acceptance: `dotnet test tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-restore -m:1 --filter "FullyQualifiedName~CalculateQuote_persists_replays_and_resolves_same_and_changed_payload_races_on_localdb" --logger "console;verbosity=minimal"` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; **1 passed, 0 failed, 0 skipped** against `SCRIPE_SHARED_SF_CATALOG_SQLSERVER_TEST` with LocalDB integrated security. |
| `node node_modules\typescript\bin\tsc --noEmit` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` | Exit 0; no TypeScript diagnostics after all locale, content, and permission edits. |
| `node node_modules\eslint\bin\eslint.js src\core\interfaces\api.interface.ts src\modules\venue\commercial\src\data\services\CommercialPricingService.ts src\modules\venue\commercial\src\data\services\CommercialPricingService.test.ts src\modules\shared\docs\src\data\content\modules\catalog-pricing-overview.ts src\modules\shared\docs\src\locales\pages\modules\en.ts src\modules\shared\docs\src\locales\pages\modules\ar.ts src\modules\shared\docs\src\locales\pages\modules\es.ts src\modules\shared\docs\src\locales\pages\modules\de.ts src\modules\shared\docs\src\locales\pages\modules\fr.ts src\modules\shared\docs\src\locales\pages\modules\ru.ts src\modules\shared\docs\src\locales\pages\modules\zh.ts` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` | Exit 0; no lint diagnostics. |
| `node node_modules\vitest\vitest.mjs run src\modules\venue\commercial\src\data\services\CommercialPricingService.test.ts src\core\services\__tests__\api-service-business-intent.test.ts` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` | Exit 0; **13 passed, 0 failed**. |
| Existing docs integrity/navigation suites: `node node_modules\vitest\vitest.mjs run src\modules\shared\docs\src\locales\docsDeepAudit.test.ts src\modules\shared\docs\src\locales\docsNavigation.test.ts` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` | Exit 0; **5 passed, 0 failed**. A sandboxed attempt failed before test collection on an OS temp-file rename (`EPERM`); the approved local runner completed the same command. |
| `node node_modules\next\dist\bin\next build --webpack` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` | Exit 0; webpack compiled in 109s, TypeScript completed in 117s, and **146/146** static pages generated after retry docs/locales were updated. The later one-line docs permission correction was verified by current TypeScript and lint runs. Initial sandbox build failed creating `.next/types`; approved local runner passed. |

One initial restricted-runner test invocation failed to connect to its VSTest testhost after 90 seconds; the testhost was still running, so it was not force-terminated. The approved local test invocation then ran successfully. An initial PostgreSQL acceptance run reached the database and exposed an incorrect test-only expected total (expected 50, actual 25 for quantity one); cleanup ran in `finally`, the assertion was corrected, and the rerun plus complete project suite passed. A first connection-string safety parser treated the plain Npgsql string as a generic nested key and rejected it before database access; the subsequent bounded raw-string check required localhost and the approved database-name substitution. No test or migration was run against the configured development database name.

Backend builds emitted existing `NU1902` and `NU1903` advisories for `System.Security.Cryptography.Pkcs` 9.0.11. This stage did not change dependencies.

## Architectural and compatibility limits

The change keeps quote pricing and quote persistence in CatalogPricing. Core only exposes the shared API transport contract already implemented by Axios. The existing caller now opts into retry behavior only for this persisted quote calculation. Durable correctness still depends on CatalogPricing's owning-provider unique constraint and transaction. This stage proves PostgreSQL and SQL Server LocalDB; Oracle quote races were not run because its listener remains blocked as documented in Stage 68. The mocked Party reader proves only the handler's current call boundary, not the Party module's production authorization implementation.

The handler's post-race recovery works with the real PostgreSQL EF tracker/transaction behavior in this acceptance scenario. It does not prove every cancellation, timeout, process-crash, provider-specific exception classification, or quote-retention case.

## Acceptance and next work

- `CAT-01`: remains PASS within its existing bounded CatalogPricing scope; current project evidence advances to 122/122 and includes calculated-quote replay/races.
- `IDEM-02`: remains PARTIAL. A production frontend intent caller and PostgreSQL/SQL Server LocalDB durable replay and race behavior are verified; Oracle quote-race evidence and broader idempotency coverage remain open.
- Strict overall DoD remains **2/37 (5%)**. This stage closes no additional gate because the remaining provider and cross-module conditions in the gates are not satisfied.
- Next highest-value action: close other bounded acceptance gaps using existing module-owned patterns. Oracle remains separately blocked by the listener/service permission documented in Stage 68. Continue next with bounded acceptance gaps in the living ledger; do not expand the shared framework surface.

