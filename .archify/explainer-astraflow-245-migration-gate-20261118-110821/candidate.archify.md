# Why the AstraFlow 2.4.5 backend migration is paused {#astraflow-245-gate}

SCRIPE’s .NET 10 production projects compile against AstraFlow 2.4.5. The full migration remains paused for two package gates: an Assertions API/documentation mismatch and no FluentValidation adapter that returns SCRIPE’s required `Result` values.

- All 16 AstraFlow pins and the CLI align at 2.4.5 on .NET SDK 10.0.400.
- The Release build fails in test projects with 15 assertion-call compile errors; two are the confirmed inclusive-comparison mismatch.
- The `.BeTrue("context")` and `.Be(expected, "context")` forms are supported; those were not the current blocker.
- The migration resumes after AstraFlow publishes the required hotfix or its owner confirms the existing custom Result behavior is the intended integration boundary.

@answer scope="SCRIPE backend · .NET 10 · AstraFlow 2.4.5"
@meta locale=en
@source assertions title="AstraFlow.Assertions 2.4.5 on NuGet" url=https://www.nuget.org/packages/AstraFlow.Assertions/2.4.5
@source validation title="AstraFlow.FluentValidation 2.4.5 on NuGet" url=https://www.nuget.org/packages/AstraFlow.FluentValidation/2.4.5

## Which assertion calls are supported? {#assertion-api}

| Call shape | 2.4.5 status | Evidence |
| --- | --- | --- |
| `.BeTrue("context")` | Supported {good:No gap} | The migration guide lists it. |
| `.Be(expected, "context")` | Supported {good:No gap} | The migration guide lists it. |
| Non-nullable `.BeGreaterThanOrEqualTo(expected, "context")` | Missing {bad:Compile blocker} | Release notes/docs promise context, but the `net10.0` XML only has a context overload for nullable values. |

The current Result assertion helper keeps its `.BeTrue` and `.Be` context strings. Removing them would discard test failure context without solving the two non-nullable comparison errors.

## Why can’t SCRIPE use the built-in validation behavior? {#validation-contract}

SCRIPE’s pipeline returns `Result` and `Result<T>` for expected validation failures. AstraFlow’s documented FluentValidation behavior throws `AstraFlowValidationException` instead, and 2.4.5 exposes no typed failure-response adapter. Registering that behavior would break the backend’s Result contract.

## What must happen before work resumes? {#resume}

@workflow id=resume-gate title="AstraFlow 2.4.5 migration gate"
| pins | Align all 16 pins | backend |
| restore | Restore on .NET 10 | backend |
| compile | Compare docs with API | backend |
| report | File the package gaps | backend |
| hotfix | Publish compatible APIs | external |
| resume | Re-pin and rebuild | backend |
| pins > restore | 2.4.5 |
| restore > compile | |
| compile > report | contract mismatch | emphasis |
| report > hotfix | patch requested |
| hotfix > resume | verified |

@steps id=resume-steps
| step-pins | Align all 16 pins | Keep the package family and CLI on the same hotfix. | resume-gate | pins |
| step-restore | Restore on .NET 10 | Confirm the available package artifacts resolve for all projects. | resume-gate | restore |
| step-compile | Compare docs with API | Compile the documented assertion overload and Result adapter. | resume-gate | compile |
| step-report | File the package gaps | The internal five-point report is in `docs/architecture/ASTRAFLOW_2_4_5_FRAMEWORK_ENHANCEMENT_PATCH_REPORT.md`. | resume-gate | report |
| step-hotfix | Publish compatible APIs | Add a non-nullable comparison context overload and a typed Result failure adapter. | resume-gate | hotfix |
| step-resume | Re-pin and rebuild | Re-run restore and compile before continuing full-family adoption. | resume-gate | resume |

@callout id=hold level=warning title="Current gate"
Wait for the Assertions overload fix and a Result-compatible FluentValidation decision before continuing the full AstraFlow adoption.
