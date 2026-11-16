# AstraFlow 2.4.1 SCRIPE Migration Stop Report

**Status: PAUSED at the user's request.** Resume the SCRIPE migration after AstraFlow publishes a hot-fix/API patch for the assertion compatibility gaps below, then reassess against the available 2.4.x version. Keep SCRIPE on .NET 10.

## Decision and evidence

AstraFlow 2.4.1 is released, and its package family restores from NuGet. The initial backend build after pinning the AstraFlow family to 2.4.1 and adding `AstraFlow.Assertions` references, while leaving the original AwesomeAssertions imports in place, completed with **0 errors and 94 warnings**. The release gate itself is therefore no longer the blocker.

The blocker appeared when migrating test imports to `AstraFlow.Assertions`. The trial changed 674 C# test source files. The full backend solution build then reported **579 errors and 81 warnings**; the compiler output contains **573 C# errors across 108 distinct diagnostic signatures**. This is broad API incompatibility, not an isolated `BeTrue` call.

### Fresh package/build recheck — 2026-11-16

- `dotnet restore SCRIPE-Backend/SCRIPE-Backend.slnx --force --no-cache --nologo --verbosity minimal` succeeded against the configured NuGet source with the backend pinned to AstraFlow 2.4.1. NuGet also surfaced existing transitive-package vulnerability warnings; those are separate from the AstraFlow assertion mismatch.
- `scripe build backend` then failed again against the refreshed restore. The SCRIPE CLI reported **1,202 errors and 112 warnings** and reproduced the same missing signatures, including `BeTrue(reason)`, two-argument `Be`, `BeEmpty(reason)`, and absent assertion members. This CLI aggregate count is from a separate run and is not directly comparable to the earlier 579-error direct compiler count; both runs confirm the compatibility blocker.
- `scripe restore backend` itself exited after its NuGet restore stage because access to the global `astraflow.cli` tool resolver cache was denied. The direct no-cache NuGet restore completed successfully, so this is a local tool-cache permission issue rather than a 2.4.1 package-feed failure.

The user's screenshot shows one concrete diagnostic regression: `BeTrue("Expected Failure but got Success")` has no matching overload in AstraFlow Assertions 2.4.1. Replacing it with `BeTrue()` may satisfy that call but drops the useful failure context. The same limitation applies to other common assertion methods that previously accepted a reason/message.

| Compatibility area | Representative build evidence |
|---|---|
| Reason/message overloads | 53 two-argument `Be` failures; 46 `BeTrue` reason-overload failures; 10 `BeFalse` reason-overload failures; 49 `BeEmpty` and 15 `NotBeEmpty` message-overload failures; `NotThrowAsync` message-overload failures. |
| Fluent result access | `.Subject` missing on `ObjectResult` (43 errors) and `OkObjectResult` (14); `.Which` missing on several typed assertions; dictionary `.WhoseValue` missing. |
| Assertion methods/signatures | `GuidAssertions.NotBe` missing (14); `BeOneOf`, `NotBeOfType`, collection `NotEqual`, and collection `NotBeAssignableTo` gaps; stream null assertions unavailable. |
| Structural/collection equivalency | Generic inference failures for string and GUID collection `BeEquivalentTo`; old reason argument cannot bind to the new options callback; `WithStrictOrdering` is unavailable at a SCRIPE call site. |
| Public API collision / changed contract | `AstraFlowAssertionException` is ambiguous between `AstraFlow.Assertions` and `AstraFlow.Testing` (2 errors). `MatchRegex` requires an explicit timeout, which needs a migration guide and deliberate value. |

These diagnostics establish that the new API requires more than mechanical import replacement. Some changes may be intentional design differences, but the current package surface and migration guidance do not provide a practical path to preserve SCRIPE's high-frequency assertion semantics and diagnostic messages.

## AstraFlow framework issue report

### ⚡ AstraFlow Framework Issue & Evolution Opportunity

- **AstraFlow Package & Version:** `AstraFlow.Assertions @ 2.4.1`; public exception collision also involves `AstraFlow.Testing @ 2.4.1`.
- **Observed Behavior / Diagnostic:**
  - **Diagnostic:** SCRIPE backend test build reports 579 errors (573 C# compiler errors) after the assertion migration trial, including 108 distinct compiler diagnostic signatures.
  - **Concrete example:** `result.IsFailure.Should().BeTrue("Expected Failure but got Success")` has no compatible reason/message overload. Dropping the argument compiles only by removing the test's contextual failure message.
  - Other high-frequency gaps are listed in the evidence table above. The package also exposes the same public `AstraFlowAssertionException` name from Assertions and Testing, making unqualified references ambiguous.
- **Root Cause in Framework Engine:** The observable public API does not expose method signatures and fluent result accessors needed by SCRIPE's existing assertion patterns. The `BeTrue`/`BeFalse` methods are zero-argument APIs; several commonly used fluent methods and result accessors are absent or have incompatible generic/options signatures. This conclusion is based on package API/compiler behavior; internal implementation cause has not been inspected.
- **Immediate Safe Workaround Applied in SCRIPE:** Stop the bulk assertion migration and do not treat the current trial as merge-ready. No source rollback was applied because the backend worktree also contains concurrent Identity/Passkey/Sudo changes and its submodule diff could not be safely isolated. `AwesomeAssertions` remains referenced in test projects, but test sources contain the partial AstraFlow Assertions trial; the current worktree is not at a verified compiling state. Keep the trial out of the integration until the hot-fix is available, then reconcile it without overwriting concurrent work.
- **Proposed AstraFlow Framework Patch / Enhancement:**
  - **Target Component:** `AstraFlow.Assertions` public API, `AstraFlow.Testing` public exception namespace, and 2.4.x migration documentation.
  - **Proposed Framework Code / Logic:** Add a consistent, documented reason/context overload (including formatted placeholders) for the common assertions, or provide a supported compatibility adapter that preserves failure context. Fill or explicitly map the missing `Subject`/`Which`/`WhoseValue` and assertion methods; make collection equivalency/options signatures compile for real consumer examples; remove or disambiguate the duplicate public exception type. Add a compile-tested migration matrix against representative AwesomeAssertions calls before publishing the patch.
  - **Impact on .NET Ecosystem:** Consumers can adopt AstraFlow Assertions without losing actionable test diagnostics or having to discover hundreds of API differences by compiler failure. The API remains free to evolve, but offers a clear, tested migration route.

## Additional upstream documentation gap

The installed 2.4.1 package documentation for `AstraFlow.Assertions` and `AstraFlow.Generators` still contains “unpublished” / “install when released” language even though 2.4.1 is released. This makes the package's current install and migration guidance unreliable. Update the packaged docs as part of the hot-fix release.

## AstraFlow 2.4.2 hot-fix status

The [AstraFlow 2.4.2 assertion migration compatibility PR #84](https://github.com/seifmoustafa/AstraFlow/pull/84) is currently **open and unmerged**. Its proposed changes directly target the observed gaps: formatted reason overloads, typed assertion result access, missing collection/type/GUID checks, collection-equivalency overloads, `WithStrictOrdering()`, and refreshed assertion/generator migration docs. The PR describes 2.4.2 as a separate hot-fix; it is not the published 2.4.1 package. Therefore SCRIPE remains paused on 2.4.1 until a 2.4.x patch is merged, published, restored, and re-reviewed.

## Scope and resume gate

This report captures the assertion compatibility stop gate; it does **not** certify every AstraFlow 2.4.1 capability. The wider migration of generated mappings, EF projections, mediator registration, FluentValidation, security, ASP.NET Core integration, diagnostics, OpenTelemetry, and CLI checks remains pending. Do not continue that migration while this goal is paused.

Resume when an AstraFlow 2.4.x hot-fix is available. First verify the package's published API/docs against the diagnostic categories above, then rerun the backend build before continuing the wider capability audit. Keep the repository pinned to .NET 10; .NET 11 is preview and outside this goal.

## Release and local evidence

- [AstraFlow 2.4.1 release](https://github.com/seifmoustafa/AstraFlow/releases/tag/v2.4.1)
- [NuGet publish workflow](https://github.com/seifmoustafa/AstraFlow/actions/runs/43768010109)
- [AstraFlow 2.4.2 assertion compatibility PR #84](https://github.com/seifmoustafa/AstraFlow/pull/84)
- The temporary compiler log was removed after recording its diagnostic counts in this report.
- The `AstraFlow.Assertions` migration was a compatibility trial. No claim is made that the full SCRIPE migration is complete.
