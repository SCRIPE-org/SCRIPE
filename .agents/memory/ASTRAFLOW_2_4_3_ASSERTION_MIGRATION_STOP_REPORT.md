# AstraFlow 2.4.3 Assertion Migration Stop Report

**Status: Paused at the user's package-fix gate. AstraFlow 2.4.3 is published and validated, but its assertion API still lacks required reason overloads.** The screenshot's boolean and object equality context overloads are present in 2.4.3 and their messages must be preserved. The user asked to stop the goal when a package parity gap remains and resume after a hotfix, so broad migration work is paused pending a verified 2.4.x release that closes the blocker.

## Release and verification state

- AstraFlow 2.4.3 is published. NuGet publish workflow run `43892449539` and repository signature verification succeeded; a fresh release audit confirmed all 16 package IDs at 2.4.3 and successful CI/publish workflows. The release's assertion compatibility PR documents the exact boolean and object equality reason forms shown in the screenshot.
- All 16 AstraFlow package versions in `SCRIPE-Backend/Directory.Packages.props` are 2.4.3. The local tool manifest and `dotnet tool list --local` also report `astraflow.cli` 2.4.3.
- The workspace is pinned to .NET SDK 10.0.400 in `global.json`; .NET 11 is excluded.
- `dotnet restore SCRIPE-Backend/SCRIPE-Backend.slnx --force --no-cache --nologo --verbosity minimal` succeeded.
- The direct Release build completed production projects but failed while compiling tests: 208 errors and 104 warnings. The errors are in test projects and include API compatibility failures plus call-site adaptations. No GitHub Actions failure was observed for the AstraFlow 2.4.3 publish workflow.

## Confirmed AstraFlow.Assertions 2.4.3 gaps

The restored `AstraFlow.Assertions` 2.4.3 `net10.0` assembly was inspected directly. Its public signatures confirm remaining missing reason/context overloads used by SCRIPE tests:

| Assertion family | 2.4.3 surface available | Consumer API still missing |
| --- | --- | --- |
| Type equality | `TypeAssertions.Be(Type)` | `Be(Type, reason, args)` |
| Numeric comparisons | `BeGreaterThan(value)`, `BeLessThan(value)` | Reason/context overloads |
| Collection count | `HaveCount(int)` | `HaveCount(int, reason, args)` |
| Collection membership | `Contain(value)`, `ContainSingle()` and predicate form | Reason/context overloads |
| Collection prefix | `StartWith(...)` | Reason/context overloads |
| Dictionary absence | `NotContainKey(key)` | `NotContainKey(key, reason, args)` |
| Synchronous exceptions | `Throw<TException>()` | `Throw<TException>(reason, args)` |
| Asynchronous exceptions | `ThrowAsync<TException>()` | `ThrowAsync<TException>(reason, args)` |
| Predicate matching | `ObjectAssertions<T>.Match(predicate)` | `Match(predicate, reason, args)` |
| String equivalent absence | no `StringAssertions.NotContainEquivalentOf(...)` | String equivalent form (a collection equivalent assertion exists) |

Representative compiler evidence includes `HaveCount` in `Core.Application.Tests/Abstractions/CrossModuleReaderFailClosedTests.cs:82`, `BeGreaterThan` in `Core.Application.Tests/EncryptedGuidModelBinderTests.cs:109`, `NotContainKey` in `API.IntegrationTests/CustomFields/CustomFieldScopeHttpPipelineTests.cs:147`, and `Throw<TException>` in `CustomFields.Application.Tests/Composition/ModuleCompositionGuardTests.cs:67`.

The 2.4.3 release partially closes the old assertion gap: `BeTrue(reason)`, boolean `Be(value, reason)`, generic object `Be(value, reason)`, and string `Be(value, reason)` are present. Remaining gaps above are independent API families. There is also a release inconsistency: the 2.4.3 changelog says formatted dictionary-key assertions were added, but the published 2.4.3 assembly exposes only `DictionaryAssertions.NotContainKey(TKey)` with no formatted-reason overload.

The Core.Application test build against 2.4.3 reproduced several gaps directly: `HaveCount(int, reason)` in `CrossModuleReaderFailClosedTests.cs:82`, `BeLessThan(value, reason)` in `ApplicationServiceExtensionsTests.cs:59,81`, and `BeGreaterThan(value, reason)` in `EncryptedGuidModelBinderTests.cs:109` have no matching overloads. The published XML/API also confirms `ThrowAsync<TException>()` has no context overload. This is consistent with the rest of the table; those consumer messages remain intact and the assertions remain pending.

The 2.4.3 migration guide explicitly says the package is not a drop-in replacement for every AwesomeAssertions API and that its examples cover selected patterns. The requested SCRIPE migration must preserve the current test failure context, so these missing overloads are a blocker rather than a reason to delete the messages.

## Fixed APIs and documented call-site changes

The screenshot's message-removal edits were unnecessary for the APIs they show. The exact 2.4.3 assembly exposes `BooleanAssertions.BeTrue(string, object[])`, `BooleanAssertions.Be(bool, string, object[])`, `ObjectAssertions<T>.Be(T, string, object[])`, and `StringAssertions.Be(string, string, object[])`; those messages are restored in `tests/TestCommon/Helpers/ResultAssertions.cs`. `TypeAssertions.Be(Type)` is a separate assertion family and still has no reason overload.

Some other errors are documented call-site changes, not package defects:

- Replace `BeOfType<T>().Subject` with `BeOfTypeAndWhich<T>().Subject`, and use `BeAssignableToAndWhich<T>().Which` when a typed value is needed.
- Nullable booleans need a presence/value assertion before testing `true`.
- Alias or qualify `AstraFlowAssertionException` when both `AstraFlow.Assertions` and `AstraFlow.Testing` are imported; the 2.4.x type-name collision is documented.

These are documented call-site changes. The remaining reason overloads and string equivalent assertion are API gaps; keep their `AwesomeAssertions` consumers unchanged until a published patch provides equivalent behavior. No assertion messages should be removed to make the migration pass.

## Broader AstraFlow migration scope after the hotfix

The read-only backend inventory found that 27 test projects still reference both assertion packages. Production code has no AutoMapper or MediatR dependency. Generator mappings are present in 13 application modules. After the three migrated rules below, 25 `IDeclaredObjectMappingRule` classes remain across 8 modules, alongside 99 `_mapper.Map<T>` production call sites. `AstraFlow.Mapper.EntityFrameworkCore` is referenced but has no current `ProjectTo`-style usage. AstraFlow diagnostics and OpenTelemetry integrations are already registered; version comments and docs still contain older AstraFlow versions. In the first resumed migration slices, WorkManagement's two query handlers now use generated mappings and its obsolete rule is removed; the Analytics events query uses its existing generated mapping and its runtime rule is removed. Focused .NET 10 tests pass: WorkManagement 41/41; Analytics 26 passed, 2 PostgreSQL acceptance tests skipped by their existing environment gate. `TestCommon` compiled with the restored failure-context assertions.

OrganizationCore's team detail/list handlers also use their existing generated maps and `TeamMappingRule` has been removed; its full targeted test project passes 281 tests with 13 database acceptance tests skipped by existing environment gates. `Core.Application.Tests` still fails compilation on the reported 2.4.3 assertion API gaps. The test's typed assertion and temporal-order call sites were updated only where AstraFlow 2.4.3 documents equivalent APIs.

The SCRIPE CLI's AstraFlow doctor reports: .NET SDK 10.0.400; all 16 package pins at 2.4.3; CPM alignment across 88 projects; generator isolation passes. It warns that its detected installed AstraFlow CLI is 2.4.2 while the repository-local tool manifest and `dotnet tool list --local` are 2.4.3. `scripe build backend` reached all 71 projects but failed with 304 reported errors and 1,250 warnings; its Debug output also included file-lock retries from the already-running Visual Studio API process. The full clean Release build has not yet been captured. The doctor also flags two test files for legacy AutoMapper/MediatR names; source/package-reference search shows those names only in the ecosystem test that asserts their absence, so this scanner finding appears to be a test-text false positive.

The pinned local AstraFlow CLI 2.4.3 `assertions analyze` command was also exercised on `Core.Application.Tests.csproj`: 66 files analyzed, status `partial`, one `AFCLI2403` metadata-context warning, and 544 `AFCLI2404` unknown assertion-call findings. Even with project-assets metadata selected, it could not bind any calls to the installed assertion APIs. This is a useful inventory pass but does not currently automate the API parity check; request an MSBuild/Roslyn-backed mode that can classify supported and unsupported assertion calls rather than returning only `unknown` for each call.

Continue with generated-mapper adoption and safe EF projection candidates while the assertion consumers of the remaining missing APIs stay on AwesomeAssertions. After a package patch supplies those APIs, migrate the gated assertions without losing context, remove the remaining AwesomeAssertions references, refresh stale version references, and run AstraFlow CLI diagnostics plus repository verification gates.

## Resume gate

1. Continue the broad AstraFlow adoption work that is independent of the remaining assertion API gaps.
2. When a new AstraFlow 2.4.x patch is published, verify the changed package API and publish/signature workflow before migrating the gated assertion consumers.
3. Preserve the screenshot's boolean/object reason strings and verify the .NET 10 test build after each assertion migration slice.

## Internal report delivery

This report is intended for the existing “Stand by for AstraFlow fixes” Codex thread. No public GitHub issue was opened. The Archify candidate is prepared at `.archify/explainer-astraflow-243-assertion-gap-20261116-174715/candidate.archify.md`; the installed Archify CLI entry point is absent in this workspace, so the candidate could not be finalized or published to the Docs Portal `/archify` catalog.

## Latest resumed migration and hotfix-gate evidence

After the user confirmed publication of 2.4.3, bounded non-assertion migration slices were completed on .NET 10 before the package gate was re-evaluated:

- OrganizationCore query mappings now use existing generated maps; Branch, BusinessUnit, Department, LegalEntity, Site, and Team runtime mapping rules were removed. Tests: 281 passed, 13 database acceptance tests skipped by environment gates.
- HRMS query mappings now use existing generated maps; all seven HRMS runtime mapping rules were removed. Tests: 256 passed, 2 database acceptance tests skipped by environment gates.
- PartyKernel query mappings now use existing generated maps; all seven PartyKernel runtime mapping rules were removed. Tests: 352 passed, 3 database acceptance tests skipped by environment gates.
- Integrations query mappings now use existing generated maps; its runtime mapping rule was removed. Tests: 40 passed.
- Analytics (26 passed, 2 database tests skipped) and WorkManagement (41 passed) remain green from earlier slices.
- Media query handlers now use its existing generated maps and the runtime rule was removed. `Media.Application` compiled, but the test project is blocked by the published assertion surface below.

The current source inventory reports 4 runtime mapping-rule files and 57 `_mapper.Map<T>` production call lines remaining, concentrated in CustomFields, Identity, and Entitlements. Diagnostics, telemetry, and remaining package integrations are not yet fully audited; the overall migration is incomplete.

The 2.4.3 `Media.Application.Tests` compile reproduced the assertion API blocker at `Services/DownloadServiceTests.cs:238,254`: `ThrowAsync<TException>` has no overload accepting a reason/context argument. The same build also reported `Subject`/`Which` usage in `CustomizationControllerBrandingSessionTests.cs` and `UploadsControllerOwnerPairTests.cs`; these are previously documented call-site adaptations, not package API gaps. No reason strings were deleted to force compilation. Because the missing `ThrowAsync` reason overload remains after publication, the migration is now paused at the user's gate until a hotfix release is verified.

Other directly completed .NET 10 suites remain green: OrganizationCore 281/0 failed (13 skipped), HRMS 256/0 failed (2 skipped), PartyKernel 352/0 failed (3 skipped), Integrations 40/0 failed, Analytics 26/0 failed (2 skipped), and WorkManagement 41/0 failed. The Media test project remains blocked by the API gap and the noted supported call-site adaptations. A full backend Release build and complete repository verification have not passed.
