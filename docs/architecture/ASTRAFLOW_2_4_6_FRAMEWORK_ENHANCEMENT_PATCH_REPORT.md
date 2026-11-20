# AstraFlow 2.4.6 Framework Enhancement & Patch Report

**Status:** SCRIPE's AstraFlow migration is paused because its installed 2.4.5 CLI scan reports a false-positive and AstraFlow 2.4.6's source diff contains no CLI implementation fix. The 2.4.6 CLI binary was not run locally, so its runtime behavior remains unverified. The .NET 10 target is unchanged. All 16 package pins and the CLI pin target 2.4.6; the local CLI installation is still 2.4.5 because its update could not reach NuGet.

## Release gate evidence

- NuGet's live flat-container indexes list 2.4.6 for all 16 AstraFlow packages.
- GitHub release `v2.4.6` is public and includes all 16 `.nupkg` assets.
- The AstraFlow 2.4.6 publish workflow, release CI, and main CI completed successfully.
- The release notes include the missing non-nullable `BeGreaterThanOrEqualTo` formatted overload and dictionary `BeNull` / `NotBeNull` APIs. The prior Assertions gap is addressed in the release source.
- `scripe astraflow update` failed before installing the new CLI because this environment could not load `https://api.nuget.org/v3/index.json`.

## Finding 1 — 2.4.6 source leaves the CLI scan false-positive unaddressed

### 1. Package and version

`AstraFlow.Cli` 2.4.6. The installed CLI available for local reproduction was 2.4.5; the consumer pin is 2.4.6. The behavior was observed on 2.4.5 and is inferred to remain in 2.4.6 because the tagged CLI implementation is unchanged; the 2.4.6 binary still needs direct verification.

### 2. Observed behavior and evidence

`node .\\SCRIPE-Dev-Tools\\scripe.js astraflow scan --output json` returned two `migration-candidates` for MediatR and AutoMapper from:

`SCRIPE-Backend/tests/Core.Application.Tests/AstraFlow/AstraFlow16PackageEcosystemIntegrationTests.cs`

The flagged source expressions are negative assertions over package-reference names:

```csharp
packageVersions.Keys.Should().NotContain(k => k.Contains("AutoMapper", StringComparison.OrdinalIgnoreCase));
packageVersions.Keys.Should().NotContain(k => k.Contains("MediatR", StringComparison.OrdinalIgnoreCase));
```

These tests prove those legacy packages are absent; they do not use either library. `scan --help` has no exclusion or semantic-analysis option. Comparing AstraFlow tags `v2.4.5...v2.4.6` shows no changed `src/AstraFlow.Cli/**` implementation or CLI test files, so this false-positive has no release-source fix in 2.4.6. The 2.4.6 CLI binary could not be installed and executed locally because NuGet's service index was unreachable; persistence in the packaged binary is therefore inferred from the unchanged CLI source, not directly reproduced on that binary.

### 3. Likely root cause

The scanner appears to treat legacy framework-name references as migration evidence without distinguishing executable/API references from negative string or predicate assertions. Maintainers should confirm the implementation-level cause.

### 4. SCRIPE impact and safe state

The scan produces a false legacy-usage warning in a test suite that verifies the opposite. This undermines the CLI's ecosystem migration inventory and can cause clean SCRIPE adoption checks to report work that is already complete. No scan result was used to remove or rewrite code. Migration work is paused pending a corrected CLI package and verification.

### 5. Proposed AstraFlow patch and acceptance criteria

Make migration scanning distinguish actual MediatR / AutoMapper symbol, namespace, project-reference, and package-reference use from string literals and negative assertions. If semantic analysis is unavailable, report uncertain text matches separately from actionable migration candidates.

Add regression coverage that:

1. Does not flag negative package-absence assertions containing `"AutoMapper"` or `"MediatR"`.
2. Still flags real `using MediatR;`, `using AutoMapper;`, API/type references, and legacy package references.
3. Produces stable JSON/Markdown output and continues to run read-only.
4. Passes the CLI package clean-install smoke test on .NET 10.

## Previously reported FluentValidation compatibility item

The existing SCRIPE report records that `AstraFlow.FluentValidation`'s built-in behavior returns failures by throwing `AstraFlowValidationException`, while SCRIPE's application contract returns `Result` / `Result<T>`. AstraFlow's 2.4.6 release notes and changed files do not add a typed Result response adapter. This remains a separately tracked compatibility enhancement; SCRIPE continues to use its custom Result-returning behavior and AstraFlow validation diagnostics rather than violating its Result contract.

## Resume gate

Resume the broad AstraFlow family migration after the CLI false-positive is fixed in a published 2.4.x/2.5.x package, its release workflow is green, and the corrected scan is verified on .NET 10. Then continue the package-by-package capability audit; this report does not mark the broader migration complete.
