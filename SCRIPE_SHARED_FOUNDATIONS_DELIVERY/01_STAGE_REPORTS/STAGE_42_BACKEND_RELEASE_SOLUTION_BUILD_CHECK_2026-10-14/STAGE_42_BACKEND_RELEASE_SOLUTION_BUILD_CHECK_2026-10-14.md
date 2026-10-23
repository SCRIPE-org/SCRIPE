# Stage 42 — Backend Release solution build check

**State:** BLOCKED — the mandated solution-level Release build exits before compilation during NuGet/MSBuild solution restore-graph evaluation. Relevant module test projects have separately compiled and passed in Debug, but that is not a substitute for the solution Release gate.

**Actual stage scope:** Run the repository's required backend Release build once, then collect one diagnostic verbosity run to identify the failing phase. No source or project files were changed.

**Command and result:** Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

```text
dotnet build SCRIPE-Backend.slnx -c Release
Exit 1; Build FAILED; 0 Warning(s), 0 Error(s); elapsed 3.74 seconds.

dotnet build SCRIPE-Backend.slnx -c Release -v:diag
Exit 1; solution Restore target failed in _FilterRestoreGraphProjectInputItems before any project compile target ran; 0 warnings and 0 errors reported by the final summary.
```

Diagnostic output records MSBuild 18.9.11 and SDK 10.0.401. The workload SDK resolver reports missing directories for `Microsoft.NET.SDK.WorkloadAutoImportPropsLocator` and `Microsoft.NET.SDK.WorkloadManifestTargetsLocator` (MSB4276 resolver diagnostics). The log contains no concrete MSBuild error code explaining why the solution restore-graph task itself returned failure, so the precise root cause remains **UNVERIFIED**. The command is not counted as a passing build.

Evidence: `05_EVIDENCE/stage42-backend-release-build.log` and `stage42-backend-release-build-diagnostic.log`. Current Debug test commands for OrganizationCore, Finance, Venue and CatalogPricing successfully compiled their relevant project graphs; those scoped builds do not prove a full Release solution build.

A bounded follow-up build of `tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore` also exited 1 with 0 warnings and 0 errors after 5.84 seconds, before diagnostics. It does not replace the passing Debug test compilation and is not counted as a build pass. Evidence: `05_EVIDENCE/stage42-adopter-release-builds.log`.

**Disposition:** Keep the backend Release gate UNVERIFIED/BLOCKED by the solution restore-graph failure. No repeated build attempt is justified without changing the SDK/restore-graph execution condition. Do not infer source correctness for projects that were not built by the successful targeted test commands. Overall strict DoD remains **2/37 (5%)**.
