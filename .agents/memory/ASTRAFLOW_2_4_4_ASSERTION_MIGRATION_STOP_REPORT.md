# AstraFlow 2.4.4 SCRIPE Migration Stop Report

**Status: Paused at the user's package-fix gate.** AstraFlow 2.4.4 is available and the SCRIPE package family is pinned to it, but confirmed assertion API gaps remain for failure-context and nullable equality call shapes. The wider AstraFlow capability migration is stopped until a 2.4.x patch addresses or explicitly resolves those gaps.

## Decision

The screenshot's `BeTrue("Expected Failure but got Success")` form is supported by AstraFlow.Assertions 2.4.4. The four helper call sites in `SCRIPE-Backend/tests/TestCommon/Helpers/ResultAssertions.cs` still preserve that reason. The same package does not yet provide consistent context overloads for several other assertion forms used by SCRIPE, and nullable-to-nullable equality cannot use the current `NullableValueAssertions<T>.Be(T)` signature.

The missing context is not part of test pass/fail semantics, but SCRIPE's migration gate requires preserving actionable failure messages. I am therefore treating these public API gaps as an AstraFlow enhancement blocker rather than deleting reasons or adding a local compatibility shim.

## Release and .NET 10 evidence

- All 16 package pins in `SCRIPE-Backend/Directory.Packages.props` are 2.4.4. The local AstraFlow CLI manifest, installed tool, and SCRIPE CLI status also report 2.4.4.
- The repository remains pinned to .NET SDK 10.0.400. No .NET 11 upgrade was made.
- `dotnet restore SCRIPE-Backend/SCRIPE-Backend.slnx` restored all 88 backend projects successfully.
- The focused `Media.Application.Tests` suite passed: 127 passed, 0 failed.
- The first full backend test run failed during compilation with 161 unique compiler errors. After converting 109 typed-result assertion chains to the documented `BeOfTypeAndWhich` / `BeAssignableToAndWhich` APIs, the isolated solution rebuild still produced 66 unique compiler errors.
- The build output contains both ordinary call-site migrations and the API gaps below; the 66-error count is not a count of framework defects. The all-family adoption audit is incomplete because the user asked to stop when an AstraFlow gap is found.

## Confirmed AstraFlow.Assertions 2.4.4 gaps

The published package's `docs/assertion-migration.md` states that AstraFlow.Assertions is not a drop-in replacement for every AwesomeAssertions API and limits its compatibility examples. The restored 2.4.4 XML API signatures and SCRIPE compiler output confirm these remaining gaps:

| API area | Published 2.4.4 signature | SCRIPE call shape blocked |
| --- | --- | --- |
| String prefix context | `StringAssertions.StartWith(string)` | `StartWith(prefix, reason)` in `CatalogPricingPermissionProviderTests.cs:40` |
| Regex context | `StringAssertions.MatchRegex(string, TimeSpan)` | A reason string cannot be supplied while retaining the required finite regex timeout; `CatalogPricingPermissionProviderTests.cs:47`, `CustomFields.Application.Tests/Commands/BackfillFieldGroupStableKeysCommandHandlerTests.cs:256`, and `DataTransfer.Application.Tests/EnterpriseHardeningSlicesTests.cs:524` |
| Nullable equality | `NullableValueAssertions<T>.Be(T)` and `Be(T, string, object[])` | A nullable expected value such as `decimal?` or `DateTime?` cannot be passed to preserve equality when either side may be null; representative sites are `CatalogPricing.Domain.Tests/PricingEngine/PricingEngineDeterminismTests.cs:40` and `API.IntegrationTests/CustomFields/CurrencyDurationTimeColorIntegrationTests.cs:155` |
| Inclusive comparison context | `NullableValueAssertions<T>.BeGreaterThanOrEqualTo(T)` has no formatted-reason overload | `BeGreaterThanOrEqualTo(0, reason)` in `Entitlements.Application.Tests/Quota/QuotaReconciliationConcurrencyTests.cs:130` |
| Reference / GUID inequality context | `BeSameAs(T)` and `GuidAssertions.NotBe(Guid)` have no formatted-reason overload | Existing explanatory messages fail overload resolution at `Entitlements.Application.Tests/PersistedGatewaySecretDecryptionTests.cs:211` and `CustomFields.Application.Tests/TypeChange/ChangeFieldTypeCommandHandlerTests.cs:242` |

These are public-surface observations only; no internal AstraFlow implementation cause is claimed. The 2.4.4 migration guide's collection `StartWith` context example does not supply the missing `StringAssertions.StartWith` overload. The regex timeout requirement is retained as a security property; the requested enhancement is a reason overload that also accepts the explicit timeout.

## Call-site adaptations that are not package defects

- Typed values now use `BeOfTypeAndWhich<T>()` or `BeAssignableToAndWhich<T>()`; this preserves exact-type and assignability semantics.
- Nullable booleans use the nullable equality/value APIs rather than `BeTrue()` on a nullable assertion object.
- Regex checks must supply a finite timeout.
- Type assertions compare against `typeof(T)`.
- Multi-item collection expectations are passed as a single collection argument where AstraFlow's overloads require it.
- Property selection uses `IncludingPath(...)` instead of a lambda-based `Including(...)` option.

These changes must not be confused with the missing failure-context overloads listed above.

## AstraFlow Framework Enhancement & Patch Report

- **Package and version:** `AstraFlow.Assertions 2.4.4`.
- **Observed behavior:** The package preserves reasons for several common assertions, including the screenshot's boolean check, but the public API lacks equivalent reason overloads for string prefix/regex checks, inclusive comparisons, reference/GUID inequality, and equality against a nullable expected value.
- **Consumer evidence:** The backend .NET 10 solution build reproduces these mismatches at the SCRIPE locations in the table. The package's own 2.4.4 migration guide documents its partial parity boundary.
- **Requested patch:** Add formatted context overloads for `StringAssertions.StartWith`, `MatchRegex(pattern, timeout, reason, args)`, `BeGreaterThanOrEqualTo`, `BeSameAs`, and `GuidAssertions.NotBe`. Add nullable-aware equality overloads for nullable expected values. Add compile-tested migration fixtures for these exact call shapes and document the supported matrix.
- **Expected effect:** SCRIPE can complete the AstraFlow.Assertions migration without losing assertion context or introducing local compatibility shims.
- **Public issue:** None opened. The user authorized an internal report to the existing AstraFlow fixes thread; this report is prepared for that handoff.

## Resume gate

1. Publish the patched AstraFlow 2.4.x package(s) and verify the relevant NuGet package version and GitHub Actions publish workflow.
2. Confirm the signatures and migration fixtures cover the listed cases.
3. Resume the backend migration on .NET 10, complete the remaining assertion conversions, then continue the package-family audit for generators, mapping/projection, mediator, validation, diagnostics, telemetry, security, ASP.NET Core, testing, analyzers, and CLI.
4. Re-run the full backend build and test gates after the assertion migration compiles.

The migration is incomplete and remains paused until this gate is met.

