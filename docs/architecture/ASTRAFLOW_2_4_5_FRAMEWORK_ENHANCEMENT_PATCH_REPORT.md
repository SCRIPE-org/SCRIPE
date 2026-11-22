# AstraFlow 2.4.5 Framework Enhancement & Patch Report

**Status:** SCRIPE's full-family migration is paused until AstraFlow publishes a hotfix addressing the confirmed package/API gaps below.

**Consumer baseline:** SCRIPE backend targets .NET 10 and pins all 16 AstraFlow packages to 2.4.5. The 2.4.5 CLI doctor passed its SDK, family-lockstep, CPM, and generator-isolation checks.

## 2.4.5 Release Revalidation — 2026-11-18

The 2.4.5 release is live at [AstraFlow v2.4.5](https://github.com/seifmoustafa/AstraFlow/releases/tag/v2.4.5) and includes `.nupkg` assets for all 16 family packages. The [2.4.5 publish workflow](https://github.com/seifmoustafa/AstraFlow/actions/runs/44264651543) completed successfully, as did the subsequent [main-branch AstraFlow CI run](https://github.com/seifmoustafa/AstraFlow/actions/runs/44264530977). An earlier 2.4.5 promotion CI attempt failed, but the later promotion run passed; there is no currently failing release workflow.

SCRIPE was revalidated with .NET SDK 10.0.400. `scripe astraflow doctor --json` reports all 16 package pins at 2.4.5, CPM alignment across 88 projects, and correct generator isolation. The direct Release build still fails with 15 test-project compile errors, including the same two non-nullable `BeGreaterThanOrEqualTo(expected, because)` failures in Finding 1. This confirms 2.4.5 is published but does not clear SCRIPE's assertion hotfix gate. Under the requested stop-until-hotfix rule, the family migration remains halted; no assertion context was removed to force compilation.

## Finding 1 — Formatted context is missing for non-nullable inclusive assertions

### 1. Package and version

`AstraFlow.Assertions` 2.4.5, `net10.0` asset.

### 2. Observed behavior and evidence

The 2.4.5 changelog says formatted failure context was added for inclusive comparisons. The package's `docs/assertion-migration.md` also shows a reason-bearing `BeGreaterThanOrEqualTo` example.

The shipped `AstraFlow.Assertions.xml` documents a `because` overload for `NullableValueAssertions<T>.BeGreaterThanOrEqualTo`, but only the one-argument overload for `ObjectAssertions<T>.BeGreaterThanOrEqualTo`.

The backend Release build confirms the mismatch at these non-nullable integer call sites:

- `SCRIPE-Backend/tests/Entitlements.Application.Tests/EditionSeederDuplicateKeyRegressionTests.cs:97`
- `SCRIPE-Backend/tests/Entitlements.Application.Tests/Quota/QuotaReconciliationConcurrencyTests.cs:130`

Both fail with `CS1501: No overload for method 'BeGreaterThanOrEqualTo' takes 2 arguments`.

### 3. Root cause

The 2.4.5 public API surface and release documentation disagree: the reason overload is present on the nullable assertion type but absent on the non-nullable comparable assertion type used by these consumers.

### 4. SCRIPE impact and current safe state

SCRIPE cannot keep its explanatory failure context on these checks while using the documented 2.4.5 API. Removing the context would lose useful failure diagnostics, so SCRIPE has not applied that workaround.

The `.BeTrue("…")` and `.Be(expected, "…")` calls in `tests/TestCommon/Helpers/ResultAssertions.cs` are supported by 2.4.5 and are not part of this gap.

### 5. Proposed AstraFlow patch and acceptance criteria

Add formatted-context overloads for non-nullable inclusive comparisons, including `BeGreaterThanOrEqualTo(T expected, string because, params object[] becauseArgs)`, using the same safe message formatting as existing assertion overloads. Keep the current one-argument API and default failure text unchanged.

Add package tests for non-nullable `int` and `decimal` subjects, formatted context, and the default overload. Keep the migration guide example compile-tested against the `net10.0` package asset before publishing the hotfix.

## Finding 2 — FluentValidation behavior cannot return SCRIPE's Result failures

### 1. Package and version

`AstraFlow.FluentValidation` 2.4.5, `net10.0` asset.

### 2. Observed behavior and evidence

The package guide states that validation failures throw `AstraFlowValidationException`. Its public XML exposes `AddAstraFlowFluentValidation`, `AstraFlowValidationException`, its `Errors`, and `ToProblemDetailsErrors`; no Result failure factory or response adapter API is present in the inspected 2.4.5 public API/docs.

SCRIPE's `SCRIPE-Backend/src/Core/Core.Application/Behaviors/ValidationBehavior.cs` instead returns `Result` or `Result<T>` and converts validation findings into the domain `Error.Validation` shape.

### 3. Root cause

The package's built-in validation behavior is exception-based, while SCRIPE's governing application contract requires expected validation failures to be values. The package currently offers no documented extension point to select or construct a failure response for a request's `TResponse`.

### 4. SCRIPE impact and current safe state

Registering the built-in behavior would violate SCRIPE's Result contract. SCRIPE currently retains its custom behavior and uses AstraFlow validation error/diagnostic types. Full adoption of the package behavior is blocked; no behavior replacement was made.

### 5. Proposed AstraFlow patch and acceptance criteria

Add an opt-in, typed validation-failure response factory/adapter that can create `Result` and `Result<T>` failures without throwing or using runtime reflection. Keep exception behavior as the default for existing consumers.

The adapter must preserve ordered failures, aggregate and fail-fast modes, localization hooks, error codes, and severities. Add package tests proving both `Result` shapes are returned, invalid requests do not reach handlers, and the default exception contract remains unchanged.

## Finding 3 — Dictionary assertions lack a null assertion

### 1. Package and version

`AstraFlow.Assertions` 2.4.5, `net10.0` asset.

### 2. Observed behavior and evidence

`DictionaryAssertions<TKey, TValue>` does not expose `BeNull()`. The SCRIPE build reports `CS1061` for `cache.Get(tenantId).Should().BeNull()` in `SCRIPE-Backend/tests/Entitlements.Application.Tests/Quota/FeatureOverrideQuotaSyncTests.cs:1028`, even though null assertions are available for object and other specialized assertions.

### 3. Root cause

The specialized dictionary assertion surface omits the null assertion available from the general nullable/object assertion surface.

### 4. SCRIPE impact and current safe state

This does not block the migration by itself: SCRIPE can express the same expectation through a null predicate or an object assertion. It is reported as an API consistency enhancement, not as a claim that no consumer-side assertion is possible.

### 5. Proposed AstraFlow patch and acceptance criteria

Expose `BeNull` (and, consistently, `NotBeNull`) on dictionary assertions, with the same failure-context overloads and formatting behavior as other reference-type assertions. Add tests for null and non-null dictionary subjects, with and without a formatted reason.

## Build evidence and deferred work

The .NET 10 Release solution build completed with 15 compile errors in test projects. Two errors are the confirmed `BeGreaterThanOrEqualTo` API/documentation mismatch in Finding 1; one is the dictionary assertion omission in Finding 3. The other 12 compiler diagnostics are consumer-side call-shape migrations (single-item versus batch collection APIs, generic type assertion, nullable Boolean, regex timeout, and enumerable materialization) and have supported alternatives. No test suite was run because the solution did not compile.

The root `AGENTS.md` refers to `.agents/rules/astraflow-ecosystem-and-evolution.md`, but that rule file is absent from this workspace. This report follows the five-point schema in the previous AstraFlow 2.3.0 delivery report and does not send a message or open a public issue.

## Resume gate

Resume the AstraFlow migration after a hotfix is published that fixes Finding 1 and provides a documented Result-compatible FluentValidation extension or the framework owner explicitly decides that the existing custom Result behavior is the supported integration boundary. Re-pin all 16 packages and the CLI to the hotfix version, restore on .NET 10, then rebuild and classify the remaining assertion call sites before continuing ecosystem adoption.
