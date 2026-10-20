# Stage 309 — Stable .NET 10 solution-build attempt

**Date:** 2026-10-20  
**Scope:** Current-state build verification only; no source changes.

## Result

**Whole-solution build: NOT VERIFIED.** The stable .NET 10 invocation compiled the application projects through the API host and several test assemblies, but the serial solution build repeatedly waited for the NuGet vulnerability feed and emitted `NU1900` timeouts. After a second attempt with `NuGetAudit=false` failed to avoid the same delays, the process was interrupted. No compiler error was observed in the projects that completed, but the incomplete build is not a pass.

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

