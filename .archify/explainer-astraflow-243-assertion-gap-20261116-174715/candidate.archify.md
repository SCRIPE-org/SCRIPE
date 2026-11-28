# AstraFlow 2.4.3 restores boolean reasons, but SCRIPE stays paused on assertion API gaps {#astraflow-243-assertions}

`AstraFlow.Assertions 2.4.3` restores the screenshot's boolean assertion reasons, but several other reason-aware APIs used by SCRIPE tests are still missing. The requested migration remains paused until AstraFlow publishes a compatible 2.4.x hotfix.

- The direct .NET 10 Release build failed with 208 errors and 104 warnings while compiling test projects.
- The missing APIs include reason overloads for type equality, numeric comparisons, collection count and membership, dictionary absence, and exception assertions.
- Other compiler errors have documented call-site adaptations and are tracked separately from package gaps.

@answer scope="SCRIPE backend · .NET 10 · AstraFlow.Assertions 2.4.3"
@meta locale=en style=clean quality_profile=showcase
@source package title="AstraFlow.Assertions 2.4.3 on NuGet" url=https://www.nuget.org/packages/AstraFlow.Assertions/2.4.3
@source release title="AstraFlow 2.4.3 GitHub release" url=https://github.com/seifmoustafa/AstraFlow/releases/tag/v2.4.3

## Which screenshot change is fixed? {#boolean}

Both `BeTrue(string, object[])` and `Be(bool, string, object[])` are present in the published 2.4.3 assembly. Keep the original failure message:

```csharp
result.IsFailure.Should().BeTrue("Expected Failure but got Success");
```

The old `BeTrue(reason)` issue is resolved. It is not part of the current stop gate.

## Which APIs still block a faithful migration? {#api-gaps}

| Assertion | Published 2.4.3 surface | Missing consumer form |
| --- | --- | --- |
| Type equality | `Be(Type)` | `Be(Type, reason, args)` |
| Numeric comparison | `BeGreaterThan(value)` and `BeLessThan(value)` | Reason/context overloads |
| Collection count | `HaveCount(int)` | `HaveCount(int, reason, args)` |
| Collection membership | `Contain(value)` and `ContainSingle(...)` | Reason/context overloads |
| Collection prefix | `StartWith(...)` | Reason/context overloads |
| Dictionary absence | `NotContainKey(key)` | `NotContainKey(key, reason, args)` |
| Exceptions | `Throw<T>()` and `ThrowAsync<T>()` | Reason/context overloads |

The published XML API and reflection output show only the single-argument methods above. The 2.4.3 changelog claims a formatted dictionary-key assertion was added, but the package assembly has no `NotContainKey(key, reason, args)` method.

## Which errors are migration changes? {#adaptations}

- Use `BeOfTypeAndWhich<T>().Subject` or `BeAssignableToAndWhich<T>().Which` when a type assertion must return the typed value.
- Check nullable booleans for presence before comparing their value.
- Alias the assertion exception when both AstraFlow assertion and testing namespaces are imported.

These documented changes do not close the missing reason overloads. The test diagnostics include examples at `CrossModuleReaderFailClosedTests.cs:82`, `EncryptedGuidModelBinderTests.cs:109`, `CustomFieldScopeHttpPipelineTests.cs:147`, and `ModuleCompositionGuardTests.cs:67`.

## What opens the resume gate? {#resume}

@steps id=resume-gate
| patch | Publish the AstraFlow 2.4.x hotfix | Add and document the missing reason overloads; ensure the package API matches the changelog. | |
| release | Verify package publication | Confirm every changed package and the publish/signature workflow. | |
| compile | Rebuild SCRIPE on .NET 10 | Preserve test messages and verify the public API from NuGet. | |
| migrate | Resume the wider backend work | Remove AwesomeAssertions, adopt generated mappings, assess EF projections, and refresh version references. | |

The CLI's local manifest is 2.4.3. The `scripe astraflow status` wrapper still reports a detected 2.4.2 installation, which should be reconciled during resume. The rest of the migration remains stopped at the requested hotfix gate.
