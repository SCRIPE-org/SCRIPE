# AstraFlow 2.4.2 Assertion Migration Stop Report

> Historical record: AstraFlow 2.4.3 was later published. This 2.4.2 stop was superseded by the current 2.4.3 assessment in [ASTRAFLOW_2_4_3_ASSERTION_MIGRATION_STOP_REPORT.md](ASTRAFLOW_2_4_3_ASSERTION_MIGRATION_STOP_REPORT.md).

**Status: PAUSED pending AstraFlow PR #91 to merge and its 2.4.x patch to publish.** SCRIPE must remain on .NET 10. Resume the wider migration only after the patched package family is available from NuGet and the affected assertions compile without dropping useful failure context.

## Decision

The 2.4.2 release gate passed, so SCRIPE resumed against AstraFlow 2.4.2. The assertion API audit then found public API gaps that block a clean migration of SCRIPE's existing tests. PR #91 now proposes the missing overloads, but it is still open and the package is not published. Per the user's instruction, the migration remains stopped at this gate.

The specific screenshot case is fixed in 2.4.2: `BooleanAssertions.BeTrue(string, object[])` exists in the restored package API. SCRIPE should be able to retain `BeTrue("Expected Failure but got Success")` after the migration resumes. The earlier change that removed this message was needed against 2.4.1, but is no longer required by the 2.4.2 API.

## Evidence

- On 2026-11-16, all 16 AstraFlow package IDs were confirmed at 2.4.2 on NuGet. The publish workflow run `43866549591` completed successfully, including package packing, installation, and NuGet repository-signature verification.
- `dotnet restore SCRIPE-Backend/SCRIPE-Backend.slnx --force --no-cache --nologo --verbosity minimal` succeeded against the 2.4.2 package set.
- `scripe astraflow doctor` passed SDK 10.0.400, CLI 2.4.2, package lockstep, CPM project coverage, and generator isolation.
- The direct Release build failed with **277 compiler errors and 104 warnings**. The SCRIPE wrapper reported 554 error lines because it repeats diagnostics in its summary.
- The restored `AstraFlow.Assertions` 2.4.2 XML API includes `BeTrue(string, object[])` and `BeFalse(string, object[])`, but does not expose the additional reason overloads or boolean equality assertion listed below.

## Compatibility gaps observed in the published API

| Missing API | SCRIPE compiler evidence | Why it matters |
| --- | ---: | --- |
| `BooleanAssertions.Be(bool expected)` | 43 call sites | Existing boolean equality assertions cannot migrate directly; literal cases can be rewritten, while variable expectations need branching or a new equality overload. |
| Formatted `BeNull(reason, args)` | 8 errors | Test failure messages explain the security or domain invariant that a null assertion protects. |
| Formatted `NotBeNull(reason, args)` | 7 errors | Failure messages explain why a value must be present. |
| Formatted `NotBeNullOrWhiteSpace(reason, args)` | 2 errors | Failure messages explain why an operational result must be actionable. |
| Formatted `NotContain(unexpected, reason, args)` | 6 errors | Existing collection/string checks lose context when the expected absence is violated. |
| Formatted `ContainKey(key, reason, args)` | 3 errors | Existing dictionary checks explain what the missing registration means. |
| One unambiguous public assertion exception | 2 `CS0104` errors | Both `AstraFlow.Assertions` and `AstraFlow.Testing` publicly define `AstraFlowAssertionException`, which becomes ambiguous when both namespaces are imported. |

The counts above are the exact unique source diagnostics from the saved 2.4.2 build log. They are distinct from migration changes that are already documented, such as using `BeOfTypeAndWhich<T>()` or `BeAssignableToAndWhich<T>()` when code needs the typed value after a type assertion.

## AstraFlow framework issue & evolution report

### ⚡ AstraFlow Framework Issue & Evolution Opportunity

- **AstraFlow Package & Version:** `AstraFlow.Assertions @ 2.4.2`; exception collision also involves `AstraFlow.Testing @ 2.4.2`.
- **Observed Behavior / Diagnostic:**
  - *Diagnostic Code:* `CS1501`, `CS1061`, and `CS0104`.
  - *Stack / Output:* The 2.4.2 SCRIPE Release build has 277 compiler errors. Representative diagnostics include `No overload for method 'BeNull' takes 1 arguments`, `BooleanAssertions does not contain a definition for 'Be'`, and the ambiguous reference between the two public `AstraFlowAssertionException` types.
  - The removed `BeTrue(reason)` overload is present in 2.4.2; that earlier gap is fixed.
- **Root Cause in Framework Engine:**
  - The public assertion surface has no formatted context overloads for several commonly used assertions and no `Be(bool)` method. The two packages also export distinct types with the same fully qualified simple type name under imported namespaces. This finding is based on the published package XML API and consumer compiler diagnostics; internal implementation causes have not been inspected.
- **Immediate Safe Workaround Applied in SCRIPE:**
  - Stop the assertion migration and do not remove diagnostic reasons or weaken assertions to make the build pass. No additional assertion call sites were changed in this stop-gate review. Keep the package family on 2.4.2 and .NET 10 while awaiting the patch.
- **Proposed AstraFlow Framework Patch / Enhancement:**
  - *Target Component:* `AstraFlow.Assertions` public API and migration compatibility tests; `AstraFlow.Testing` public exception API.
  - *Proposed Framework Code / Logic:* Add consistent `because` and `becauseArgs` overloads for null, non-null, whitespace, containment, and dictionary-key assertions. Add `Be(bool expected, string? because = null, params object?[] becauseArgs)` or document a concise equivalent that preserves reason strings. Keep the assertion exception name unambiguous across the two packages, and add compile-tested consumer cases for both packages imported together.
  - *Impact on .NET Ecosystem:* Consumers can migrate common assertions without losing actionable test diagnostics, and mixed assertion/testing imports compile without aliases or namespace collisions.

## Resume gate

1. Confirm PR #91 merges into `development` and its required GitHub checks pass.
2. Confirm the 2.4.x patch is published for every package whose API changed and its NuGet publish workflow succeeds.
3. Restore SCRIPE and verify the complete AstraFlow package family is lockstep on that version.
4. Confirm the listed compatibility examples compile while preserving their failure reasons.
5. Resume the wider AstraFlow capability migration on .NET 10.

## Hotfix tracking update — 2026-11-16

- [PR #91](https://github.com/seifmoustafa/AstraFlow/pull/91), `Add missing assertion migration compatibility overloads`, is open against `development` from `hotfix/assertion-migration-compat-2-4-x`. It adds `BooleanAssertions.Be(bool)`, formatted reason overloads, regression coverage, API baselines, migration documentation, and changelog updates. The 2.5.0 candidate was checked; these specific APIs were not already present there.
- PR #91's description reports a clean full Release solution build, 300 passing Assertions tests, 46 API-baseline combinations, and passing portal checks. These are PR-provided verification results, not a SCRIPE build result.
- The PR's [GitHub Actions run](https://github.com/seifmoustafa/AstraFlow/actions/runs/43882046305) completed successfully. Its JavaScript/TypeScript and Actions analyses passed; C# analysis passed. CodeQL is neutral and the Vercel check passed. No failed GitHub Action was observed.
- PR #91 remains unmerged and unpublished. The current 2.4.2 NuGet packages therefore still have the reported gaps, and the SCRIPE migration remains paused.
- The public exception-name collision remains by design for 2.4.x source compatibility. PR #91 documents namespace qualification/aliases. SCRIPE can apply that documented adaptation after the hotfix; a unified public exception name requires a breaking-version decision.
- The updated PR state is recorded here. No public issue was opened.

The current migration is not merge-ready. The assertion import trial and other in-progress changes remain in the shared worktree; this report does not revert or overwrite them. No public GitHub issue was opened. The findings were sent to the AstraFlow 2.5.0 review thread and the internal AstraFlow fixes thread. The 2.5.0 candidate did not already contain the missing overloads; PR #91 addresses them in 2.4.x. The exception-name collision remains a breaking-version decision.

## Local evidence locations

- The temporary compiler log was removed after the diagnostic counts were captured.
- Published API XML: `%USERPROFILE%/.nuget/packages/astraflow.assertions/2.4.2/lib/netstandard2.0/AstraFlow.Assertions.xml`.
- Migration guide: `%USERPROFILE%/.nuget/packages/astraflow.assertions/2.4.2/docs/assertion-migration.md`.
