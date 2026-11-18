# Why is the SCRIPE AstraFlow 2.4.6 migration paused? {#astraflow-246-stop}

The 2.4.6 assertion fixes are published, but SCRIPE's migration is paused on an AstraFlow CLI scan false-positive: negative tests for legacy package absence are reported as migration work. The 2.4.6 source diff contains no CLI implementation change, and the 2.4.6 tool could not be installed locally, so persistence in that binary remains inferred.

- NuGet lists all 16 AstraFlow packages at 2.4.6, and the release includes all 16 package assets.[](source:release)
- AstraFlow publish, release CI, and main CI runs completed successfully.[](source:actions)
- The local scan flags two tests whose assertions reject legacy package names; the installed CLI is 2.4.5 because the NuGet service index was unreachable.
- Keep the migration paused until a fixed CLI is published and verified on .NET 10.

@answer scope="SCRIPE backend · AstraFlow 2.4.6 · .NET 10"
@meta locale=en quality_profile=showcase
@source release title="AstraFlow 2.4.6 GitHub release" url=https://github.com/seifmoustafa/AstraFlow/releases/tag/v2.4.6
@source compare title="AstraFlow v2.4.5 to v2.4.6 source comparison" url=https://github.com/seifmoustafa/AstraFlow/compare/v2.4.5...v2.4.6
@source actions title="AstraFlow 2.4.6 publish workflow" url=https://github.com/seifmoustafa/AstraFlow/actions/runs/44295167938
@source cli title="AstraFlow.Cli 2.4.6 on NuGet" url=https://www.nuget.org/packages/AstraFlow.Cli/2.4.6

## Which release gates passed? {#release-gates}

| Check | Evidence | Result |
| --- | --- | --- |
| NuGet family | All 16 flat-container indexes list `2.4.6`. | Passed {good:16 of 16} |
| GitHub assets | The public release has 16 `.nupkg` assets. | Passed {good:Published} |
| AstraFlow workflows | Publish, release CI, and main CI completed successfully. | Passed {good:Green} |
| Local CLI update | NuGet service index could not be loaded. | Blocked {caution:Installed 2.4.5} |

## Why is the scan result wrong? {#scan-false-positive}

The scan output reports `AutoMapper` and `MediatR` migration candidates in `AstraFlow16PackageEcosystemIntegrationTests.cs`. Those candidates come from `.NotContain(...)` assertions over dependency-name strings, which prove those packages are absent. They are not legacy library usage.

The `v2.4.5...v2.4.6` comparison contains no AstraFlow CLI implementation or CLI test changes. This establishes that the release source did not fix the known false-positive, although this environment could not execute the 2.4.6 CLI binary directly.

## What must happen before migration resumes? {#resume-gate}

@workflow id=gate-flow title="AstraFlow CLI migration-scan release gate"
| candidate | Check scan | backend |
| report | Report gap | backend |
| publish | Publish fixed CLI | external |
| verify | Verify scan | security |
| resume | Resume migration | backend |
| candidate > report | false positive | emphasis |
| report > publish | fix |
| publish > verify | .NET 10 |
| verify > resume | clean scan |

@steps id=gate-steps
| inspect | Check scan | Confirm that flagged evidence is a negative absence assertion. | gate-flow | candidate |
| report-gap | Report gap | Include the exact output and source call sites. | gate-flow | report |
| release-fix | Publish fixed CLI | Add scanner regression tests and release after green workflows. | gate-flow | publish |
| verify-cli | Verify scan | Install the exact package on .NET 10 and check results. | gate-flow | verify |
| continue | Resume migration | Continue the package-family audit after the scan clears. | gate-flow | resume |

@callout id=validation-contract level=note title="Separate integration item"
The previously reported FluentValidation Result-adapter enhancement is still open. SCRIPE keeps its custom Result-returning behavior and uses AstraFlow validation diagnostics; it does not adopt the exception-based behavior in a way that breaks its application contract.
