# Stage 309 — Stable .NET 10 solution-build attempt

## Final stable SDK 10 solution build — 2026-10-21

Command from `D:\\01_PROJECTS\\SCRIPE-Backend`:

```powershell
$env:DOTNET_CLI_TELEMETRY_OPTOUT='1'; $env:DOTNET_NOLOGO='1'; & 'C:\\Program Files\\dotnet\\dotnet.exe' exec 'C:\\Program Files\\dotnet\\sdk\\10.0.400\\dotnet.dll' build 'SCRIPE-Backend.slnx' --configuration Release --no-restore --disable-build-servers -p:NuGetAudit=false --nologo --verbosity minimal -m:1
```

Executed outside the restricted sandbox using installed stable .NET SDK **10.0.400**. Result: **exit 0; 46 warnings; 0 errors; 2:11.57**. All solution projects, including API integration/unit and module test projects, compiled for `net10.0`. Output included NU1902/NU1903 vulnerability advisories for `System.Security.Cryptography.Pkcs` and `System.Security.Cryptography.Xml`, plus existing analyzer/deprecation warnings. A bounded source/assets inspection found `System.Security.Cryptography.Xml` 10.0.12 directly referenced by `API.IntegrationTests.csproj` and no 10.0.12 Pkcs/Xml package in `src/**/obj/project.assets.json`; production `Core.Infrastructure.csproj` references Pkcs 9.0.21. No matching Pkcs/Xml API usages were found in production C# source. This suggests the observed 10.0.12 advisories come from test dependency graphs; it is not a complete dependency security audit. `--no-restore` was used; no database or source changes occurred. This final result supersedes the earlier incomplete solution-build attempts documented below.

## Prior sandboxed build attempts — 2026-10-21

Prior bounded no-restore solution builds were attempted after the Communication migration apply. The default command failed before MSBuild because .NET CLI telemetry initialization threw `System.Security.SecurityException` for registry access. Telemetry-disabled attempts selected SDK `11.0.100-rc.2` (project target remained `net10.0`), reported the MSBuild server unavailable, and ended `Build FAILED` with 0 warnings/errors. These sandboxed failures are superseded by the successful stable SDK 10 build above.

**Date:** 2026-10-20  
**Scope:** Current-state build verification only; no source changes.

## Result at initial stage execution

At the initial stage execution, the whole-solution build was **NOT VERIFIED** because the stable .NET 10 invocation was interrupted after repeated NU1900 vulnerability-feed timeouts. The final stable SDK build above closes the compile gate; it does not close test execution, PostgreSQL acceptance, or dependency-vulnerability review.

## Commands and outcomes

The first default invocation failed before MSBuild because .NET telemetry attempted a registry read denied by the sandbox (exit 1). A telemetry-disabled retry selected the repository's .NET 11 preview SDK and was interrupted as soon as the preview selection was observed; this is not accepted as build evidence.

Stable SDK attempt:

```powershell
$env:DOTNET_CLI_TELEMETRY_OPTOUT='1'
$env:DOTNET_NOLOGO='1'
& 'C:\Program Files\dotnet\dotnet.exe' exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build 'SCRIPE-Backend.slnx' --configuration Release --no-restore --verbosity minimal -m:1
```

The build compiled Core, Identity, Entitlements, Compliance, Plugins, Marketplace, Communication, Integrations, Media, OrganizationCore, PartyKernel, HRMS, CustomFields, WorkManagement, Analytics, Venue, CatalogPricing, Finance and the API host. It then compiled several test projects while each subsequent test project emitted a 60-second NuGet vulnerability-feed timeout. The process was interrupted (exit 1); no final build summary or numeric warning/error totals were produced.

One bounded retry added `-p:NuGetAudit=false`. It emitted the same `NU1900` timeouts from restored project assets and was interrupted (exit 1). No further solution-build retry is justified without a change to the package-audit/network condition.

## Warnings observed

- `NU1900`: NuGet vulnerability metadata endpoint timed out while test projects were evaluated.
- `EF1002`: interpolated provider DDL in Core's outbox table initializer and Identity's guardian trigger seeder; one PostgreSQL integration-test cleanup also interpolates a schema generated from a fixed prefix and GUID.
- `CS0618`: SkiaSharp API deprecations in existing image/chart services.
- `CS8981`: migration class names generated from `has-pending-model-changes`.

The EF analyzer warnings require owner/code review; their presence alone does not establish an exploitable injection. The observed schema values are sourced from EF model metadata, but a complete validation/escaping audit was not performed in this verification stage. No code was changed to suppress or repair warnings.

## Verification boundaries

- Stable SDK: .NET SDK 10.0.400, target output `net10.0`.
- No tests, migration commands, database operations, dependency installation, or Git mutation occurred during this build attempt.
- Build outputs were ordinary ignored `bin/obj` artifacts.
- The separately completed Stage 307 OrganizationCore suite and Stage 308 full frontend suite remain valid.
- The prior Stage 277 full-solution build is historical and predates the later source changes; it does not prove the current full solution builds.

## Follow-up — direct API host project build

The API host project and its complete project-reference graph were built separately with the stable SDK after the solution wrapper continued to fail before its project build phase:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build src/Host/API/API.csproj --configuration Release --no-restore --verbosity minimal -m:1 -p:NuGetAudit=false
```

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`. Result: **exit 0, 0 warnings, 0 errors, 8.41 seconds**. This verifies the API host's project graph on the current source, including the referenced production modules; it does not substitute for a full solution build or test run. A later Finance project test build also compiled the Finance test graph, but its first runner launch failed before discovery; see Stage 312 for the successful local-IPC unit/project retry and provider skips. No project or solution source was changed by these checks.

