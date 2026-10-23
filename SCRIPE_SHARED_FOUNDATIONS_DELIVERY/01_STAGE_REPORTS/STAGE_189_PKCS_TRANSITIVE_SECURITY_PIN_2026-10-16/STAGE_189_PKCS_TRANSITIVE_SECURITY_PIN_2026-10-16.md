# Stage 189 — Pin patched transitive Pkcs dependency

**Status:** PARTIAL — the vulnerable transitive package is pinned in the shared infrastructure project; the affected project build still fails before compilation and no test ran.

## Change

Added `System.Security.Cryptography.Pkcs` version `9.0.21` to `SCRIPE-Backend/src/Core/Core.Infrastructure/Core.Infrastructure.csproj`. The prior CatalogPricing build evidence showed `Microsoft.Data.SqlClient` resolving Pkcs `9.0.11`, which is within the affected range identified in the official advisory; the fixed 9.x release is `9.0.21`. Core.Infrastructure is a transitive project dependency of CatalogPricing.Infrastructure, so the pin is in the shared package graph rather than a CatalogPricing-only workaround. The package version follows the backend's inline `PackageReference` convention; no package versions were changed elsewhere.

## Verification

| Check | Evidence | Result |
|---|---|---|
| Project assets | Existing `project.assets.json` files for Core.Infrastructure, CatalogPricing.Infrastructure, and CatalogPricing.Application.Tests select `System.Security.Cryptography.Pkcs/9.0.21`. This is static resolution evidence only. | PASS — E1 |
| CatalogPricing Release build | From `SCRIPE-Backend`: `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-restore --verbosity minimal` | FAIL — exit 1, 0 warnings, 0 errors, 9.02 seconds. No compiler output was produced. |
| CatalogPricing PostgreSQL regression | Not run; the changed test assembly was not freshly built. | NOT_RUN |
| Database / migrations | No database access or migration execution in this stage. | NOT_RUN |

The local NuGet cache contains the patched package in one configured cache location. NuGet HTTPS connectivity was reported unavailable by the implementation subtask, so no restore was attempted. This does not explain the no-diagnostic `ResolvePackageAssets` build failure. No further repeat of the unchanged build/test path is justified until that failure has a concrete new diagnosis.

## Scope and safety

No Party source, tests, migrations, database, or UI were changed. The package pin is in shared Core.Infrastructure and therefore reaches its consumers; Party compatibility remains subject to regression verification. Git provenance remains unverified because backend Git metadata access is blocked. No Git operation, database operation, or external package installation occurred.

## Acceptance impact

No original DoD gate closes. The strict acceptance ledger remains **2/37 (5%)**. This is a dependency-security correction with E1 graph evidence, not proof of successful compilation, runtime compatibility, or enterprise readiness.
