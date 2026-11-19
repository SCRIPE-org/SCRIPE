# AstraFlow CLI 2.4.7 Assertion Analysis Context Limitation

**Status:** AstraFlow confirmed this is expected behavior; no package defect or 2.4.8 hotfix is warranted.

## Package and environment

- Package: `AstraFlow.Cli 2.4.7`
- Consumer: SCRIPE backend, targeting `.NET 10`
- Analyzer subcommand: `assertions analyze`
- Direct-reference project: `SCRIPE-Backend/tests/TestCommon/TestCommon.csproj`

## Reproduction

Run the analyzer against the solution or a project that directly references `AstraFlow.Assertions`:

```powershell
node SCRIPE-Dev-Tools/scripe.js astraflow run -- assertions analyze SCRIPE-Backend/SCRIPE-Backend.slnx --format text
node SCRIPE-Dev-Tools/scripe.js astraflow run -- assertions analyze SCRIPE-Backend/tests/TestCommon/TestCommon.csproj --format text
```

Both commands exit nonzero with `Status: partial`. The project run reports `Resolution context: project-assets-metadata` and `AFCLI2403`: only a literal target framework and existing package compile assets are read; conditional symbols, project source inclusion, project references, and MSBuild evaluation are unavailable. It then reports the project's AstraFlow assertion calls (`BeTrue`, `Be`, and others) as `AFCLI2404 unknown`.

The consumer evidence confirms the assertion package context: `TestCommon.csproj` directly references `AstraFlow.Assertions`, `Helpers/ResultAssertions.cs` directly imports it on line 1, and `obj/project.assets.json` contains `AstraFlow.Assertions/2.4.7` with the `lib/net10.0/AstraFlow.Assertions.dll` compile asset. The receiver type is `Core.Application.Common.Result`, supplied by a `ProjectReference` to `Core.Application`. Because the analyzer intentionally does not load project references or evaluate MSBuild, it cannot bind the full `result.IsSuccess.Should()` chain from this project.

The solution run reports `Resolution context: host-framework-only` and the calls across 7,405 analyzed files are also unresolved. AstraFlow triage confirmed this solution-wide fallback is intentional; solution scans do not load every project. The analyzer help advertises C# file, project, solution, and directory inputs.

## Expected and actual behavior

- **Expected:** Project mode reads direct package compile assets and returns partial results when source types require project-reference or MSBuild context that it does not load. Solution mode remains host-framework-only.
- **Actual:** The analyzer returns the documented partial metadata-only results. It cannot bind these chains because their receiver type comes from a project reference; the minimal direct-package fixture binds the assertion calls successfully.

## Impact and scope

This limits the analyzer's coverage when call receivers come from project references. It does not indicate an `AstraFlow.Assertions` or `AstraFlow.Cli` defect on current evidence: the SCRIPE Release build and assertion tests compile and pass, and AstraFlow's minimal direct-package fixture also binds the calls successfully.

## Triage outcome

The AstraFlow team reproduced the direct-package case and confirmed the project-reference receiver explains SCRIPE's unresolved call chain. Resolving it would require project-reference-aware analysis, a separate capability from direct package-asset mode. No 2.4.x hotfix is requested. No consumer secrets or database data are involved.
