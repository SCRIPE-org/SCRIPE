# Stage 231 — Core Search Verification Testhost Blocker

**Date:** 2026-10-17  
**Scope:** Final-state unit verification of shared multilingual/contact search helpers.  
**Code changes:** None. No database, Party source, dependency graph, or target framework was changed.

## Result

The targeted Core search suite passed **52/52, exit 0** when run outside the sandbox with stable .NET SDK **10.0.400**. The same command inside the sandbox failed before discovery because VSTest could not connect to its testhost after 90 seconds. The successful elevated run establishes that the sandbox process-isolation boundary caused those earlier runner failures. This closes the shared helper unit-test check; it does not replace PostgreSQL-backed adopter acceptance.

One sandboxed invocation used SDK `11.0.100-rc.2.26504.105`; another used stable SDK `10.0.400` with `--no-build`. Both timed out before discovery. The final elevated run used stable SDK `10.0.400`, reused the compiled `net10.0` test assembly, discovered the tests and passed all **52**. No project target framework or source file changed.

## Commands and evidence

Working directory: `D:\01_PROJECTS\SCRIPE`. Environment: Windows PowerShell; repository projects target `net10.0`; no database or external runtime was used.

| Attempt | Command | Exit / result |
|---|---|---|
| 1 | `dotnet test SCRIPE-Backend\tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~Core.Application.Tests.Search' --logger 'console;verbosity=normal' --disable-build-servers -m:1` | **1** before MSBuild: .NET CLI telemetry initialization failed because registry access was denied. No tests ran. |
| 2 | Same command with process-local `$env:DOTNET_CLI_TELEMETRY_OPTOUT='1'` | **1** after compilation: VSTest could not connect to testhost after 90 seconds. No discovery or assertions. |
| 3 | `& 'C:\Program Files\dotnet\dotnet.exe' 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test SCRIPE-Backend\tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~Core.Application.Tests.Search' --logger 'console;verbosity=normal' --disable-build-servers -m:1` | **1** after 90 seconds: same testhost connection failure before discovery. No assertions. |
| 4 | Same stable-SDK command, run outside the sandbox with `DOTNET_CLI_TELEMETRY_OPTOUT=1` process-local | **0; 52 passed, 0 failed, 0 skipped.** xUnit discovered the suite and completed assertions in 0.868 seconds. Runtime reported .NET 10.0.13. |

The filter covers normalization, fuzzy matching and ranking, contact email, region-scoped phone matching, and bounded duplicate-candidate scoring. The unit-test result is E2 evidence. PostgreSQL runtime adoption and security acceptance remain separately documented in [PostgreSQL results](../../06_RELEASE_CLOSURE/POSTGRESQL_ACCEPTANCE_RESULTS.md).

## Current implications

- Shared search helper unit verification is **PASS (52/52)**. PostgreSQL integration remains separately scoped to OrganizationCore/HRMS facts; Party adoption remains with Party owners.
- Finance SQL Server queue migration ownership remains a separate cross-provider source defect. Current SQL Server migrations have no queue-table operations; the two latest queue-related migrations are empty, while the context uses the Core initializer fallback. The current model/snapshot state gives ordinary `scripe db add-migration` no diff from which to generate table creation. No safe data-preserving generator-only adoption path was established in this stage.
- The finite objective and five completion dimensions remain authoritative. The legacy 37-gate ledger is unchanged.
