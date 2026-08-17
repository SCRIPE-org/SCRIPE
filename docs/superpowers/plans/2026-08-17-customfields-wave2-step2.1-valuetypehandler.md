# CustomFields Wave 2 Step 2.1 — `IValueTypeHandler` + Registry — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to
> implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the 18 hardcoded `CustomFieldValueType` dispatch sites across 9 backend
files with one `IValueTypeHandler` per type, resolved from a registry — with ZERO behavior
change for the 5 existing types (Text/Number/Boolean/Date/Select). Prove the exit gate
("adding a type touches exactly one backend class, one registration") by porting the 5
existing types onto the new contract; adding a 6th type is Step 2.2's own exit-gate proof
once the frontend registry exists too, not this plan's job.

**Architecture:** One `IValueTypeHandler` implementation per `CustomFieldValueType` member,
each owning its own `Parse`/`Validate`/`Project`/`IsEmpty`/`Write` logic, resolved via a
`IValueTypeHandlerRegistry` keyed by `CustomFieldValueType`. Ported verbatim from the
existing switch-statement bodies — this is a mechanical extraction with careful behavior
preservation, not a redesign. Consumers (`SaveEntityCustomFieldValuesCommandHandler`,
`CustomFieldScalarExtractor`'s callers, the Options-duplication sites, the historical
backfill, the reconciliation query) are rewired one at a time, each verified against its
own pre-existing test suite to confirm zero behavior drift.

**Tech Stack:** .NET, `AstraFlow.Mediator`, xUnit + NSubstitute/FluentAssertions, Testcontainers
Postgres integration tests (may not execute in this sandbox — write them regardless).

**Governing document:**
`reports/SCRIPE_CustomFields_Wave2_Step2.1_ValueTypeHandler_Pre_Plan_Analysis.md` — every
ruling (D30–D34) cited below is defined there with full reasoning. This plan implements
Step 2.1 only; Steps 2.2–2.5 are explicitly out of scope.

## Global Constraints

- **D30:** the Select handler's legality gate reads from `CustomField.Options` (via
  `CustomFieldOptionsParser`), NEVER `FieldOption`/`FieldVersion.ConfigJson` — reaching for
  either would manufacture a Part B dependency that does not otherwise exist. `ConfigSchema`
  is not implemented in this plan (deferred to Step 2.3); the interface member may exist on
  `IValueTypeHandler` but every Step 2.1 handler returns a trivial/empty value for it.
- **D31:** handler lookup supports being keyed by `CustomFieldValueType` directly (the live
  write path's primary need) and via a `FieldVersion.ValueType` for historical/read-side
  consumers (`ReconcileEntityFieldValuesQueryHandler`'s existing convention) — both are real
  needs already present in the module, not hypothetical.
- **D32:** the interface includes `bool IsEmpty(object? scalar)` — a required, real member
  for all 5 handlers, even though all 5 implementations are currently identical
  (`scalar is null || (scalar is string s && string.IsNullOrWhiteSpace(s))`).
- **D33:** `CustomFieldOptionsParser` is absorbed into the Select handler — no longer a
  standalone `internal static class` other code can reach into.
- **D34:** every currently-hardcoded 5-case `CustomFieldValueType` switch this plan touches
  must be replaced by a registry lookup, not left as a second, parallel hardcoded switch that
  could drift from the registry.
- **Zero behavior change is the acceptance bar for every task** — every existing test for
  every file this plan touches must still pass, unchanged, after that file's port. A test
  needing its assertions changed (not just its constructor call) to stay green is a sign the
  port introduced a behavior change and must be treated as a bug, not accepted.
- Never use raw `dotnet build`/`dotnet test` — always `scripe build backend`/
  `scripe test backend` from `D:\01_PROJECTS\SCRIPE`. **This CLI has no `--filter` flag —
  always run the full unfiltered suite as a plain synchronous foreground command and read
  its real output directly. Never background it and wait for a notification — subagents
  never receive those.**
- Never reference Claude/Anthropic in commit messages, code, or comments.

---

### Task 1: Define `IValueTypeHandler`, `IValueTypeHandlerRegistry`, and DI registration

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/ValueTypes/IValueTypeHandler.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/ValueTypes/IValueTypeHandlerRegistry.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/ValueTypes/ValueTypeHandlerRegistry.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/DependencyInjection.cs`
- Test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/ValueTypes/ValueTypeHandlerRegistryTests.cs`

This task defines the contract and the registry ONLY — no handler implementations, no
consumer rewiring. It is deliberately foundational and low-risk: nothing calls this code
yet, so there is zero behavior-change surface.

- [ ] **Step 1: Define the interface**

```csharp
// IValueTypeHandler.cs
using Core.Application.Common;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;

namespace CustomFields.Application.ValueTypes;

/// <summary>
/// One implementation per CustomFieldValueType member -- the extension point Wave 2
/// Step 2.1 introduces to replace the module's 18 hardcoded per-type switch
/// statements (design spec §4.2, ruling doc D25-D34). Ported from the existing
/// switch-case bodies verbatim; this is behavior-preserving extraction, not a
/// redesign -- see SCRIPE_CustomFields_Wave2_Step2.1_ValueTypeHandler_Pre_Plan_Analysis.md.
/// </summary>
public interface IValueTypeHandler
{
    /// <summary>Identity -- the enum member this handler owns.</summary>
    CustomFieldValueType Type { get; }

    /// <summary>
    /// Unwraps a raw request-body value (a JsonElement or already-CLR scalar) into a
    /// plain scalar this handler's Validate/Write methods can consume. Returns
    /// (null, true) for an absent/null value; (null, false) when the JSON shape
    /// cannot possibly represent this type (array/object, or a number out of
    /// decimal's range) -- callers turn a false into a clean validation error, never
    /// an unhandled exception.
    /// </summary>
    (object? Scalar, bool WasExtractable) Parse(object? raw);

    /// <summary>
    /// True for "no value" per this handler's own type -- D32. All 5 Step 2.1
    /// implementations return the same check (null or all-whitespace string); a
    /// future non-scalar type (e.g. Wave 3.1's MultiSelect) can override this
    /// meaningfully without a breaking interface change.
    /// </summary>
    bool IsEmpty(object? scalar);

    /// <summary>
    /// Validates a parsed scalar against the owning definition and, on success,
    /// returns the value to persist (which may differ from the input -- e.g. Select
    /// trims and case-normalizes nothing, but returns the matched allowed-list
    /// string). Returns a validation Error on failure, using this handler's own
    /// localized error key.
    /// </summary>
    Result<object?> Validate(object? scalar, CustomField definition);

    /// <summary>
    /// Writes a validated scalar onto the four shared typed columns (exactly one
    /// populated, the rest nulled) -- the shape both CustomFieldValue and
    /// EntityFieldValue share. Callers pass accessor delegates rather than the
    /// concrete entity type so one Write implementation serves both shapes (D25's
    /// established dual-write convention).
    /// </summary>
    void Write(object? validatedScalar, Action<string?> setText, Action<decimal?> setNumber,
        Action<bool?> setBoolean, Action<DateTime?> setDate);

    /// <summary>
    /// Read-mode projection: given the four typed columns, return this type's scalar
    /// value for the API response. Column-selection half of what
    /// CustomFieldScalarExtractor did before this port.
    /// </summary>
    object? Project(string? text, decimal? number, bool? boolean, DateTime? date);
}
```

- [ ] **Step 2: Define the registry interface and implementation**

```csharp
// IValueTypeHandlerRegistry.cs
using CustomFields.Domain.Enums;

namespace CustomFields.Application.ValueTypes;

public interface IValueTypeHandlerRegistry
{
    /// <summary>Throws InvalidOperationException if no handler is registered for
    /// this type -- every CustomFieldValueType member must have exactly one handler,
    /// so a miss here is a genuine configuration bug, not a runtime-reachable state
    /// for any value currently in this enum.</summary>
    IValueTypeHandler Get(CustomFieldValueType type);

    /// <summary>Non-throwing lookup, for the one real Step 2.4-adjacent case this
    /// step DOES need to handle safely: a stored ValueType that is technically valid
    /// today but whose handler registration was somehow removed -- mirrors the
    /// existing `default:` defensive branches this plan's ports are replacing.</summary>
    bool TryGet(CustomFieldValueType type, out IValueTypeHandler? handler);
}

// ValueTypeHandlerRegistry.cs
namespace CustomFields.Application.ValueTypes;

public sealed class ValueTypeHandlerRegistry : IValueTypeHandlerRegistry
{
    private readonly Dictionary<CustomFieldValueType, IValueTypeHandler> _handlers;

    public ValueTypeHandlerRegistry(IEnumerable<IValueTypeHandler> handlers)
    {
        _handlers = handlers.ToDictionary(h => h.Type);
    }

    public IValueTypeHandler Get(CustomFieldValueType type) =>
        _handlers.TryGetValue(type, out var handler)
            ? handler
            : throw new InvalidOperationException($"No IValueTypeHandler registered for {type}.");

    public bool TryGet(CustomFieldValueType type, out IValueTypeHandler? handler) =>
        _handlers.TryGetValue(type, out handler);
}
```

- [ ] **Step 3: Register in DI**

`CustomFields.Application/DependencyInjection.cs` is currently an empty shell (`return
services;`). Read the real file first to confirm this and match its actual method
signature. Add:

```csharp
services.AddSingleton<IValueTypeHandlerRegistry, ValueTypeHandlerRegistry>();
// Individual IValueTypeHandler registrations are added by Tasks 2-6, one
// services.AddSingleton<IValueTypeHandler, XxxValueTypeHandler>() call each --
// do not add them here now, since no handlers exist yet.
```

- [ ] **Step 4: Write the registry's own tests**

```csharp
public sealed class ValueTypeHandlerRegistryTests
{
    private sealed class FakeHandler : IValueTypeHandler
    {
        public FakeHandler(CustomFieldValueType type) => Type = type;
        public CustomFieldValueType Type { get; }
        public (object?, bool) Parse(object? raw) => (raw, true);
        public bool IsEmpty(object? scalar) => scalar is null;
        public Result<object?> Validate(object? scalar, CustomField definition) => scalar;
        public void Write(object? v, Action<string?> t, Action<decimal?> n, Action<bool?> b, Action<DateTime?> d) { }
        public object? Project(string? t, decimal? n, bool? b, DateTime? d) => null;
    }

    [Fact]
    public void Get_ShouldReturnRegisteredHandler_ForItsOwnType()
    {
        var textHandler = new FakeHandler(CustomFieldValueType.Text);
        var registry = new ValueTypeHandlerRegistry(new[] { textHandler });

        registry.Get(CustomFieldValueType.Text).Should().BeSameAs(textHandler);
    }

    [Fact]
    public void Get_ShouldThrow_WhenNoHandlerRegisteredForType()
    {
        var registry = new ValueTypeHandlerRegistry(Array.Empty<IValueTypeHandler>());

        var act = () => registry.Get(CustomFieldValueType.Text);

        act.Should().Throw<InvalidOperationException>();
    }

    [Fact]
    public void TryGet_ShouldReturnFalse_WhenNoHandlerRegisteredForType()
    {
        var registry = new ValueTypeHandlerRegistry(Array.Empty<IValueTypeHandler>());

        var found = registry.TryGet(CustomFieldValueType.Text, out var handler);

        found.Should().BeFalse();
        handler.Should().BeNull();
    }

    [Fact]
    public void Constructor_ShouldThrow_WhenTwoHandlersRegisterTheSameType()
    {
        var act = () => new ValueTypeHandlerRegistry(new[]
        {
            new FakeHandler(CustomFieldValueType.Text),
            new FakeHandler(CustomFieldValueType.Text),
        });

        act.Should().Throw<ArgumentException>(); // ToDictionary's own duplicate-key behavior
    }
}
```

- [ ] **Step 5: Build, test, commit**

```bash
scripe build backend
scripe test backend
git add src/Modules/CustomFields/CustomFields.Application/ValueTypes/
git add src/Modules/CustomFields/CustomFields.Application/DependencyInjection.cs
git add tests/CustomFields.Application.Tests/ValueTypes/ValueTypeHandlerRegistryTests.cs
git commit -m "feat: define IValueTypeHandler contract and registry (Wave 2 Step 2.1)"
```

---

### Task 2: Port `TextValueTypeHandler`

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/ValueTypes/TextValueTypeHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/DependencyInjection.cs`
- Test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/ValueTypes/TextValueTypeHandlerTests.cs`

Text is the simplest type — port it first to establish and prove the pattern before Select's
extra complexity. Ported verbatim from `SaveEntityCustomFieldValuesCommandHandler.cs`'s
existing `AssignScalar`'s Text case (`row.ValueText = scalar.ToString();`, no validation
failure path at all for Text) and `CustomFieldScalarExtractor`'s `Text or Select => text`
line (Text's own share of it).

- [ ] **Step 1: Write the failing tests**

```csharp
public sealed class TextValueTypeHandlerTests
{
    private readonly TextValueTypeHandler _handler = new();

    [Fact]
    public void Type_ShouldBeText() => _handler.Type.Should().Be(CustomFieldValueType.Text);

    [Fact]
    public void Validate_ShouldSucceed_ForAnyNonNullScalar()
    {
        var definition = new CustomField { ValueType = CustomFieldValueType.Text };

        var result = _handler.Validate("hello", definition);

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().Be("hello");
    }

    [Fact]
    public void Write_ShouldSetTextColumnOnly()
    {
        string? text = null; decimal? number = 1; bool? boolean = true; DateTime? date = DateTime.UtcNow;

        _handler.Write("hello", v => text = v, v => number = v, v => boolean = v, v => date = v);

        text.Should().Be("hello");
        number.Should().BeNull();
        boolean.Should().BeNull();
        date.Should().BeNull();
    }

    [Fact]
    public void Project_ShouldReturnTextColumn()
    {
        _handler.Project("hello", null, null, null).Should().Be("hello");
    }

    [Fact]
    public void IsEmpty_ShouldBeTrue_ForNullOrWhitespace()
    {
        _handler.IsEmpty(null).Should().BeTrue();
        _handler.IsEmpty("   ").Should().BeTrue();
        _handler.IsEmpty("x").Should().BeFalse();
    }
}
```

- [ ] **Step 2: Run to verify failure, then implement**

```csharp
using Core.Application.Common;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;

namespace CustomFields.Application.ValueTypes;

/// <summary>
/// Ported verbatim from SaveEntityCustomFieldValuesCommandHandler.AssignScalar's
/// Text case and CustomFieldScalarExtractor's Text arm (Wave 2 Step 2.1).
/// </summary>
public sealed class TextValueTypeHandler : IValueTypeHandler
{
    public CustomFieldValueType Type => CustomFieldValueType.Text;

    public (object?, bool) Parse(object? raw) => ValueTypeParsing.ExtractScalar(raw);

    public bool IsEmpty(object? scalar) =>
        scalar is null || (scalar is string s && string.IsNullOrWhiteSpace(s));

    public Result<object?> Validate(object? scalar, CustomField definition) =>
        scalar?.ToString();

    public void Write(object? validatedScalar, Action<string?> setText, Action<decimal?> setNumber,
        Action<bool?> setBoolean, Action<DateTime?> setDate)
    {
        setText(validatedScalar as string);
        setNumber(null);
        setBoolean(null);
        setDate(null);
    }

    public object? Project(string? text, decimal? number, bool? boolean, DateTime? date) => text;
}
```

`ValueTypeParsing.ExtractScalar` is a small static helper this task ALSO creates
(`SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/ValueTypes/ValueTypeParsing.cs`)
by moving `SaveEntityCustomFieldValuesCommandHandler.ExtractScalar`'s exact current body
out to a shared location every handler's `Parse` can call — it is genuinely type-agnostic
JSON-unwrapping, not per-type logic, so it does NOT belong inside any one handler (unlike
`TryToDecimal`/`TryToBoolean`/`TryToDate`, which Tasks 3-5 move INTO their owning handler).
Verified against the real current source
(`SaveEntityCustomFieldValuesCommandHandler.cs:437-470`) as of 2026-08-17 — re-`Read` it
yourself before copying in case a concurrent session has touched the file since:

```csharp
using System.Text.Json;

namespace CustomFields.Application.ValueTypes;

/// <summary>
/// Moved verbatim from SaveEntityCustomFieldValuesCommandHandler.ExtractScalar
/// (Wave 2 Step 2.1) -- shared JSON-unwrapping every IValueTypeHandler.Parse
/// delegates to. Never throws: WasExtractable = false signals a JSON shape that
/// can't be any scalar type (array/object, or a number out of decimal's range),
/// which callers turn into a clean Error.Validation instead of an unhandled
/// exception reaching the global exception handler.
/// </summary>
public static class ValueTypeParsing
{
    public static (object? Scalar, bool WasExtractable) ExtractScalar(object? raw)
    {
        if (raw is null)
        {
            return (null, true);
        }

        if (raw is JsonElement element)
        {
            switch (element.ValueKind)
            {
                case JsonValueKind.Null:
                case JsonValueKind.Undefined:
                    return (null, true);
                case JsonValueKind.String:
                    return (element.GetString(), true);
                case JsonValueKind.Number:
                    return element.TryGetDecimal(out var number) ? (number, true) : (null, false);
                case JsonValueKind.True:
                    return (true, true);
                case JsonValueKind.False:
                    return (false, true);
                default:
                    return (null, false);
            }
        }

        return (raw, true);
    }
}
```

Add a unit test file `tests/CustomFields.Application.Tests/ValueTypes/ValueTypeParsingTests.cs`
covering: null → `(null, true)`; a `JsonElement` of each `ValueKind` (String/Number/True/
False/Null/Array) → the matching tuple, including the Array case returning
`(null, false)`; a non-`JsonElement` CLR value (e.g. already-unwrapped `"hello"`) passed
straight through as `(raw, true)`.

- [ ] **Step 3: Register in DI, build, test, commit**

```bash
scripe build backend
scripe test backend
git add src/Modules/CustomFields/CustomFields.Application/ValueTypes/
git add src/Modules/CustomFields/CustomFields.Application/DependencyInjection.cs
git add tests/CustomFields.Application.Tests/ValueTypes/TextValueTypeHandlerTests.cs
git commit -m "feat: port TextValueTypeHandler + shared ExtractScalar helper (Wave 2 Step 2.1)"
```

---

### Task 3: Port `NumberValueTypeHandler`

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/ValueTypes/NumberValueTypeHandler.cs`
- Modify: `DependencyInjection.cs`
- Test: `tests/CustomFields.Application.Tests/ValueTypes/NumberValueTypeHandlerTests.cs`

Same pattern as Task 2. This handler needs `ILocalizer` injected via constructor (Text
didn't, since Text's `Validate` can never fail) — check the real current constructor
signature `SaveEntityCustomFieldValuesCommandHandler` uses for `_l` (`ILocalizer` or a
project-specific interface of that shape) and match it exactly.

- [ ] **Step 1: Write the failing tests**

```csharp
public sealed class NumberValueTypeHandlerTests
{
    private readonly ILocalizer _localizer = Substitute.For<ILocalizer>();
    private NumberValueTypeHandler CreateHandler() => new(_localizer);

    [Fact]
    public void Type_ShouldBeNumber() =>
        CreateHandler().Type.Should().Be(CustomFieldValueType.Number);

    [Theory]
    [InlineData(12.5)]
    [InlineData(12)]
    [InlineData("12.5")]
    public void Validate_ShouldSucceed_ForNumericScalar(object input)
    {
        var definition = new CustomField { ValueType = CustomFieldValueType.Number };

        var result = CreateHandler().Validate(input, definition);

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().Be(12.5m == Convert.ToDecimal(input) ? 12.5m : Convert.ToDecimal(input));
    }

    [Fact]
    public void Validate_ShouldFail_ForNonNumericString()
    {
        var definition = new CustomField { ValueType = CustomFieldValueType.Number, Key = "score" };
        _localizer["customFields.values.numberExpected", Arg.Any<object>()].Returns("Number expected");

        var result = CreateHandler().Validate("not-a-number", definition);

        result.IsSuccess.Should().BeFalse();
        result.Error!.Code.Should().Be(ErrorCodes.InvalidFormat);
    }

    [Fact]
    public void Write_ShouldSetNumberColumnOnly()
    {
        string? text = "x"; decimal? number = null; bool? boolean = true; DateTime? date = DateTime.UtcNow;

        CreateHandler().Write(12.5m, v => text = v, v => number = v, v => boolean = v, v => date = v);

        number.Should().Be(12.5m);
        text.Should().BeNull();
        boolean.Should().BeNull();
        date.Should().BeNull();
    }

    [Fact]
    public void Project_ShouldReturnNumberColumn() =>
        CreateHandler().Project(null, 12.5m, null, null).Should().Be(12.5m);

    [Fact]
    public void IsEmpty_ShouldBeTrue_ForNull() => CreateHandler().IsEmpty(null).Should().BeTrue();
}
```

- [ ] **Step 2: Run to verify failure, then implement**

Port `TryToDecimal`'s exact current body (verified against the real source at
`SaveEntityCustomFieldValuesCommandHandler.cs:472-483`) into this handler as a private
static method, unchanged:

```csharp
using Core.Application.Common;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;
using System.Globalization;

namespace CustomFields.Application.ValueTypes;

/// <summary>
/// Ported verbatim from SaveEntityCustomFieldValuesCommandHandler.AssignScalar's
/// Number case and TryToDecimal (Wave 2 Step 2.1).
/// </summary>
public sealed class NumberValueTypeHandler : IValueTypeHandler
{
    private readonly ILocalizer _l;

    public NumberValueTypeHandler(ILocalizer localizer) => _l = localizer;

    public CustomFieldValueType Type => CustomFieldValueType.Number;

    public (object?, bool) Parse(object? raw) => ValueTypeParsing.ExtractScalar(raw);

    public bool IsEmpty(object? scalar) =>
        scalar is null || (scalar is string s && string.IsNullOrWhiteSpace(s));

    public Result<object?> Validate(object? scalar, CustomField definition)
    {
        if (!TryToDecimal(scalar!, out var number))
        {
            return Error.Validation(
                ErrorCodes.InvalidFormat,
                _l["customFields.values.numberExpected", new { key = definition.Key }]);
        }

        return (object?)number;
    }

    public void Write(object? validatedScalar, Action<string?> setText, Action<decimal?> setNumber,
        Action<bool?> setBoolean, Action<DateTime?> setDate)
    {
        setText(null);
        setNumber(validatedScalar as decimal?);
        setBoolean(null);
        setDate(null);
    }

    public object? Project(string? text, decimal? number, bool? boolean, DateTime? date) => number;

    private static bool TryToDecimal(object scalar, out decimal value)
    {
        switch (scalar)
        {
            case decimal d: value = d; return true;
            case double db: value = (decimal)db; return true;
            case int i: value = i; return true;
            case string s when decimal.TryParse(s, NumberStyles.Any, CultureInfo.InvariantCulture, out var parsed):
                value = parsed; return true;
            default: value = default; return false;
        }
    }
}
```

Before pasting this verbatim, `Read` the real current `SaveEntityCustomFieldValuesCommandHandler.cs`
around lines 350-483 yourself and confirm `TryToDecimal`'s body, the exact `ILocalizer`
(or equivalent) type name, and the `Error.Validation`/`ErrorCodes`/`Result<T>` names match —
this plan's snapshot is from 2026-08-17 and a concurrent session may have touched this file
since.

- [ ] **Step 3: Register in DI, build, test, commit**

```bash
scripe build backend
scripe test backend
git add src/Modules/CustomFields/CustomFields.Application/ValueTypes/NumberValueTypeHandler.cs
git add src/Modules/CustomFields/CustomFields.Application/DependencyInjection.cs
git add tests/CustomFields.Application.Tests/ValueTypes/NumberValueTypeHandlerTests.cs
git commit -m "feat: port NumberValueTypeHandler (Wave 2 Step 2.1)"
```

---

### Task 4: Port `BooleanValueTypeHandler`

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/ValueTypes/BooleanValueTypeHandler.cs`
- Modify: `DependencyInjection.cs`
- Test: `tests/CustomFields.Application.Tests/ValueTypes/BooleanValueTypeHandlerTests.cs`

Same shape as Task 3 (`ILocalizer`-injected, `booleanExpected` error key).

- [ ] **Step 1: Write the failing tests** — same 6-test shape as
  `NumberValueTypeHandlerTests` (Type; Validate success for `true`/`"true"`/`"False"`;
  Validate failure for a non-boolean string with `ErrorCodes.InvalidFormat`; Write sets
  boolean-only; Project reads boolean-only; IsEmpty).

- [ ] **Step 2: Run to verify failure, then implement**

Port `TryToBoolean`'s exact current body (verified against
`SaveEntityCustomFieldValuesCommandHandler.cs:485-493`) into this handler unchanged:

```csharp
using Core.Application.Common;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;

namespace CustomFields.Application.ValueTypes;

/// <summary>
/// Ported verbatim from SaveEntityCustomFieldValuesCommandHandler.AssignScalar's
/// Boolean case and TryToBoolean (Wave 2 Step 2.1).
/// </summary>
public sealed class BooleanValueTypeHandler : IValueTypeHandler
{
    private readonly ILocalizer _l;

    public BooleanValueTypeHandler(ILocalizer localizer) => _l = localizer;

    public CustomFieldValueType Type => CustomFieldValueType.Boolean;

    public (object?, bool) Parse(object? raw) => ValueTypeParsing.ExtractScalar(raw);

    public bool IsEmpty(object? scalar) =>
        scalar is null || (scalar is string s && string.IsNullOrWhiteSpace(s));

    public Result<object?> Validate(object? scalar, CustomField definition)
    {
        if (!TryToBoolean(scalar!, out var boolean))
        {
            return Error.Validation(
                ErrorCodes.InvalidFormat,
                _l["customFields.values.booleanExpected", new { key = definition.Key }]);
        }

        return (object?)boolean;
    }

    public void Write(object? validatedScalar, Action<string?> setText, Action<decimal?> setNumber,
        Action<bool?> setBoolean, Action<DateTime?> setDate)
    {
        setText(null);
        setNumber(null);
        setBoolean(validatedScalar as bool?);
        setDate(null);
    }

    public object? Project(string? text, decimal? number, bool? boolean, DateTime? date) => boolean;

    private static bool TryToBoolean(object scalar, out bool value)
    {
        switch (scalar)
        {
            case bool b: value = b; return true;
            case string s when bool.TryParse(s, out var parsed): value = parsed; return true;
            default: value = default; return false;
        }
    }
}
```

Re-verify `TryToBoolean`'s exact current body against the real source before pasting, same
caveat as Task 3.

- [ ] **Step 3: Register in DI, build, test, commit:**
  `git commit -m "feat: port BooleanValueTypeHandler (Wave 2 Step 2.1)"`

---

### Task 5: Port `DateValueTypeHandler`

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/ValueTypes/DateValueTypeHandler.cs`
- Modify: `DependencyInjection.cs`
- Test: `tests/CustomFields.Application.Tests/ValueTypes/DateValueTypeHandlerTests.cs`

Same shape as Task 3/4, with one extra behavior to preserve exactly: `AssignScalar`'s Date
case does NOT just call `TryToDate` — it also calls `DateTime.SpecifyKind(date,
DateTimeKind.Utc)` on the result
(`SaveEntityCustomFieldValuesCommandHandler.cs:415`). This is easy to drop during a port
since it looks redundant next to `TryToDate`'s own `DateTimeStyles.AdjustToUniversal |
DateTimeStyles.AssumeUniversal` flags, but it is NOT redundant: `AdjustToUniversal` affects
how an offset-bearing string is *parsed*; `SpecifyKind` stamps the resulting
`DateTime.Kind` property afterward, a separate concern — a date-only string with no
timezone offset parses with `Kind == Unspecified` unless `SpecifyKind` runs after it.

- [ ] **Step 1: Write the failing tests**

```csharp
public sealed class DateValueTypeHandlerTests
{
    private readonly ILocalizer _localizer = Substitute.For<ILocalizer>();
    private DateValueTypeHandler CreateHandler() => new(_localizer);

    [Fact]
    public void Type_ShouldBeDate() =>
        CreateHandler().Type.Should().Be(CustomFieldValueType.Date);

    [Fact]
    public void Validate_ShouldSucceed_AndStampUtcKind_ForDateOnlyStringWithNoTimezone()
    {
        var definition = new CustomField { ValueType = CustomFieldValueType.Date };

        var result = CreateHandler().Validate("2026-08-17", definition);

        result.IsSuccess.Should().BeTrue();
        ((DateTime)result.Value!).Kind.Should().Be(DateTimeKind.Utc);
    }

    [Fact]
    public void Validate_ShouldFail_ForUnparseableString()
    {
        var definition = new CustomField { ValueType = CustomFieldValueType.Date, Key = "dob" };
        _localizer["customFields.values.dateExpected", Arg.Any<object>()].Returns("Date expected");

        var result = CreateHandler().Validate("not-a-date", definition);

        result.IsSuccess.Should().BeFalse();
        result.Error!.Code.Should().Be(ErrorCodes.InvalidFormat);
    }

    [Fact]
    public void Write_ShouldSetDateColumnOnly()
    {
        string? text = "x"; decimal? number = 1; bool? boolean = true; DateTime? date = null;
        var value = new DateTime(2026, 8, 17, 0, 0, 0, DateTimeKind.Utc);

        CreateHandler().Write(value, v => text = v, v => number = v, v => boolean = v, v => date = v);

        date.Should().Be(value);
        text.Should().BeNull();
        number.Should().BeNull();
        boolean.Should().BeNull();
    }

    [Fact]
    public void Project_ShouldReturnDateColumn()
    {
        var value = new DateTime(2026, 8, 17, 0, 0, 0, DateTimeKind.Utc);
        CreateHandler().Project(null, null, null, value).Should().Be(value);
    }

    [Fact]
    public void IsEmpty_ShouldBeTrue_ForNull() => CreateHandler().IsEmpty(null).Should().BeTrue();
}
```

- [ ] **Step 2: Run to verify failure, then implement**

Port `TryToDate`'s exact current body (verified against
`SaveEntityCustomFieldValuesCommandHandler.cs:495-506`) INCLUDING its exact
`DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeUniversal` policy, plus the
`DateTime.SpecifyKind(..., DateTimeKind.Utc)` step from line 415 — do not simplify or drop
either:

```csharp
using Core.Application.Common;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;
using System.Globalization;

namespace CustomFields.Application.ValueTypes;

/// <summary>
/// Ported verbatim from SaveEntityCustomFieldValuesCommandHandler.AssignScalar's
/// Date case and TryToDate (Wave 2 Step 2.1). The DateTime.SpecifyKind step is not
/// redundant with TryToDate's AdjustToUniversal/AssumeUniversal parse flags -- those
/// affect how an offset-bearing string parses; SpecifyKind stamps Kind afterward for
/// the (common) case of a date-only string with no offset.
/// </summary>
public sealed class DateValueTypeHandler : IValueTypeHandler
{
    private readonly ILocalizer _l;

    public DateValueTypeHandler(ILocalizer localizer) => _l = localizer;

    public CustomFieldValueType Type => CustomFieldValueType.Date;

    public (object?, bool) Parse(object? raw) => ValueTypeParsing.ExtractScalar(raw);

    public bool IsEmpty(object? scalar) =>
        scalar is null || (scalar is string s && string.IsNullOrWhiteSpace(s));

    public Result<object?> Validate(object? scalar, CustomField definition)
    {
        if (!TryToDate(scalar!, out var date))
        {
            return Error.Validation(
                ErrorCodes.InvalidFormat,
                _l["customFields.values.dateExpected", new { key = definition.Key }]);
        }

        return (object?)DateTime.SpecifyKind(date, DateTimeKind.Utc);
    }

    public void Write(object? validatedScalar, Action<string?> setText, Action<decimal?> setNumber,
        Action<bool?> setBoolean, Action<DateTime?> setDate)
    {
        setText(null);
        setNumber(null);
        setBoolean(null);
        setDate(validatedScalar as DateTime?);
    }

    public object? Project(string? text, decimal? number, bool? boolean, DateTime? date) => date;

    private static bool TryToDate(object scalar, out DateTime value)
    {
        switch (scalar)
        {
            case DateTime dt: value = dt; return true;
            case string s when DateTime.TryParse(
                s, CultureInfo.InvariantCulture,
                DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeUniversal, out var parsed):
                value = parsed; return true;
            default: value = default; return false;
        }
    }
}
```

Re-verify `TryToDate`'s exact current body and line 415's `SpecifyKind` call against the
real source before pasting, same caveat as Tasks 3-4.

- [ ] **Step 3: Register in DI, build, test, commit:**
  `git commit -m "feat: port DateValueTypeHandler (Wave 2 Step 2.1)"`

---

### Task 6: Port `SelectValueTypeHandler`

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/ValueTypes/SelectValueTypeHandler.cs`
- Modify: `CustomFieldOptionsParser.cs` (visibility change only, per D33 — see below)
- Modify: `DependencyInjection.cs`
- Test: `tests/CustomFields.Application.Tests/ValueTypes/SelectValueTypeHandlerTests.cs`

The most complex port — Select is the only type whose `Validate` reads a second piece of
state (`definition.Options`) beyond the scalar itself, per D30. Port `AssignScalar`'s Select
case verbatim — verified against the real current source
(`SaveEntityCustomFieldValuesCommandHandler.cs:368-386`) as of 2026-08-17, re-`Read` before
copying:

```csharp
public Result<object?> Validate(object? scalar, CustomField definition)
{
    // Trimmed before comparison: stored options are already trimmed by
    // CustomFieldOptionsParser.ParseOptions (TrimEntries), but the submitted
    // value wasn't, so " Medium" failed against a stored "Medium" (design doc
    // W0-4/GAP 2). Comparison stays ordinal (case-sensitive) deliberately:
    // options are literal display strings the tenant controls, and two options
    // differing only by case ("Medium"/"medium") are a legitimate distinct pair
    // -- silently folding case here would make them collide.
    var text = scalar?.ToString()?.Trim();
    var allowed = ParseOptions(definition.Options);
    if (!allowed.Contains(text, StringComparer.Ordinal))
    {
        return Error.Validation(
            ErrorCodes.InvalidFormat,
            _l["customFields.values.selectInvalidOption", new { value = text, key = definition.Key }]);
    }

    return (object?)text;
}
```

with `ParseOptions` being `CustomFieldOptionsParser.ParseOptions`'s current body, moved in
per D33 (read the real current `CustomFieldOptionsParser.cs` before moving it — this plan
does not reproduce its body since D33's own scoping question, below, must be resolved
first against the real current call sites).

**D33 (absorb `CustomFieldOptionsParser`)**: change `CustomFieldOptionsParser` from
`internal static class` to a private nested detail of `SelectValueTypeHandler`, OR keep it
as its own file but change its visibility/doc-comment to make explicit it is
`SelectValueTypeHandler`'s own implementation detail, not a module-wide utility — your
judgment on which is cleaner given the real file (some other Step 1.x code, e.g.
`FieldDefinitionBundleBuilder.BuildOptions`, also calls `ParseOptions` directly and would
need updating if you make it fully private; read the real current call sites first via
`grep -rn "CustomFieldOptionsParser" src/` before deciding, and if multiple non-Select
call sites exist, either route them through `SelectValueTypeHandler` too or leave
`ParseOptions` `internal` with a strengthened doc comment — do not silently break any
existing caller).

`Write` for Select is the D12 dual-column case — sets `ValueText` always; `ValueOptionId`
resolution (the `FieldOption` label-match logic, pre-port lines 282-293) is NOT part of
`Write` (which only knows about the 4 shared scalar columns, not `EntityFieldValue`'s
Select-specific `ValueOptionId` column) — that resolution logic stays in
`SaveEntityCustomFieldValuesCommandHandler` for this task, to be addressed by Task 7's own
rewire, not duplicated here. `Project` returns `text` (Select's `Text or Select => text`
share of `CustomFieldScalarExtractor`).

- [ ] Write failing tests: `Validate` success (allowed value, exact-match and
  leading/trailing-whitespace-trimmed), `Validate` failure (not in the allowed list,
  correct localized error), case-sensitivity preserved (`"medium"` rejected when only
  `"Medium"` is configured — this is a DELIBERATE existing behavior per the pre-port
  code's own comment, not a bug to fix), `Write` sets text-only, `Project` returns
  text-only.
- [ ] Implement, build, test, commit: `git commit -m "feat: port SelectValueTypeHandler, absorb CustomFieldOptionsParser (Wave 2 Step 2.1)"`

---

### Task 7: Rewire `SaveEntityCustomFieldValuesCommandHandler` onto the registry

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/SaveEntityCustomFieldValuesCommandHandler.cs`
- Modify: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Commands/SaveEntityCustomFieldValuesCommandHandlerTests.cs`

**The highest-risk task in this plan** — this handler is the module's live write path,
already hardened through this program's own multi-round review history. Read the CURRENT
file in full before touching anything (reproduced in full in this plan's own research —
verify against the real file, not this plan's paraphrase, since concurrent sessions may
have touched it since this plan was written).

- [ ] **Step 1: Inject `IValueTypeHandlerRegistry`** as a new constructor dependency.

- [ ] **Step 2: Replace the `ExtractScalar(raw)` call** (line 176) with
  `_registry.Get(definition.ValueType).Parse(raw)` — same destructured tuple shape, same
  `unsupportedType` error on `!wasExtractable`, unchanged.

- [ ] **Step 3: Replace the `IsBlank(scalar)` call** (line 196) with
  `_registry.Get(definition.ValueType).IsEmpty(scalar)`.

- [ ] **Step 4: Replace the `AssignScalar(row, definition, scalar)` call** (line 221) with a
  call through the registry: `_registry.Get(definition.ValueType).Validate(scalar,
  definition)`, then on success, `handler.Write(validated, v => row.ValueText = v, v =>
  row.ValueNumber = v, v => row.ValueBoolean = v, v => row.ValueDate = v)`. Confirm the
  4-column null-then-set-one pattern (`AssignScalar`'s first 4 lines: `row.ValueText = null;`
  etc.) is preserved — either inside each handler's own `Write` (Tasks 2-6 already do this)
  or explicitly before calling `Write` — do not double-null or skip nulling.

- [ ] **Step 5: Replace the dual-write's inline `switch (definition.ValueType)` block**
  (lines 258-296, the SECOND switch in this file) with the same registry-based `Write` call,
  applied to the `EntityFieldValue efv` accessors instead of `CustomFieldValue row`'s. **The
  Select case's `ValueOptionId` resolution logic (lines 282-293) is NOT part of
  `IValueTypeHandler.Write` (per Task 6's own scoping) and must be preserved as
  handler-external code in this file** — after calling the generic `Write` for the 4 shared
  columns, add back the exact same `if (definition.ValueType == CustomFieldValueType.Select
  && ...)` block for `ValueOptionId` specifically, unchanged from the pre-port version. This
  is the one piece of this task that does NOT fully collapse onto the registry — document
  this explicitly with a comment explaining why (Select's `ValueOptionId` is
  `EntityFieldValue`-specific state no other type has, and `IValueTypeHandler`'s contract is
  deliberately generic across both old- and new-shape storage).

- [ ] **Step 6: Run the FULL pre-existing test suite for this file, unchanged, and confirm
  every test still passes with ONLY constructor-call updates (the new `_registry`
  substitute), never an assertion change.** Any assertion needing to change is a sign of an
  introduced behavior difference — stop and diagnose rather than "fixing" the test to match
  the new code.

- [ ] **Step 7: Build, test (full, unfiltered, synchronous), commit:**

```bash
scripe build backend
scripe test backend
git add src/Modules/CustomFields/CustomFields.Application/Commands/SaveEntityCustomFieldValuesCommandHandler.cs
git add tests/CustomFields.Application.Tests/Commands/SaveEntityCustomFieldValuesCommandHandlerTests.cs
git commit -m "refactor: SaveEntityCustomFieldValuesCommandHandler consumes IValueTypeHandlerRegistry (Wave 2 Step 2.1)"
```

---

### Task 8: Rewire the read-side `Project()` consumers

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Helpers/CustomFieldScalarExtractor.cs` (or delete it, if the registry fully replaces its role — your judgment, but if any other caller beyond the two query handlers uses it, grep first)
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetEntityCustomFieldValuesQueryHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetBulkEntityCustomFieldValuesQueryHandler.cs`

Both handlers currently call `CustomFieldScalarExtractor.ExtractScalar(valueType, text,
number, boolean, date)` inside their `ExtractScalar`/`ToScalar` private static overloads
(the shared `CustomFieldScalarExtractor` this program's own Step 1.4 already extracted).
Replace with `_registry.Get(valueType).Project(text, number, boolean, date)`. Inject
`IValueTypeHandlerRegistry` into both handlers' constructors. Run BOTH handlers' full
pre-existing test suites unchanged (same zero-behavior-change bar as Task 7).

- [ ] Rewire both handlers, run their full pre-existing test suites, confirm unchanged, build,
  test, commit: `git commit -m "refactor: read-side handlers consume IValueTypeHandlerRegistry.Project (Wave 2 Step 2.1)"`

---

### Task 9: Collapse the 7-site Options-ownership duplication [COMPLETE — see correction below]

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Services/FieldDefinitionBundleBuilder.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/CreateCustomFieldCommandHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/UpdateCustomFieldCommandHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetEntityCustomFieldValuesQueryHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetBulkEntityCustomFieldValuesQueryHandler.cs`

The 7 sites (all "Select has options, others must not" in one shape or another — see the
pre-plan analysis's §3 for the full list with line numbers) collapse onto helper methods on
`SelectValueTypeHandler` (or a small new `IValueTypeHandler`-adjacent extension the plan
author judges cleanest — e.g. `bool RequiresOptions(CustomFieldValueType type)` /
`bool AllowsOptions(CustomFieldValueType type)`, trivially `type ==
CustomFieldValueType.Select` for now but a real registry-driven decision going forward).

**CORRECTION (recorded post-implementation, 2026-08-17):** this section originally claimed
`CreateCustomFieldCommandHandler.ValidateOptions` and `UpdateCustomFieldCommandHandler`'s
inline duplicate had a "confirmed live drift." Task 9's opus review independently verified
(three ways — direct diff, `git log -S`, `git log -L`) that both blocks were born together,
byte-behaviorally identical, in a single commit; there was never an intermediate divergence.
The claim was wrong — see the pre-plan analysis doc's own correction for the full trace.
Task 9 still correctly collapsed both onto one shared method (a legitimate DRY improvement
that closes the *risk* of future drift now that only one copy exists), it just didn't fix a
pre-existing bug because there wasn't one to fix. The task's actual delivered commit message
was adjusted accordingly by the implementer; this plan text is left in place (rather than
silently rewritten) as the historical record of the incorrect premise this task started
from.

- [ ] Extract one shared options-validation method, call it from both Create and Update
  (closing the drift), route the 3 `FieldDefinitionBundleBuilder.BuildOptions` call sites
  and the 2 read-side `ParseOptions`-for-display call sites through it or an equivalent
  registry-driven check.
- [ ] Run every touched file's full pre-existing test suite; add ONE new test proving
  Create and Update now reject the exact same invalid input identically (the specific
  regression this task's own fix guards against).
- [ ] Build, test, commit: `git commit -m "refactor: collapse Options-ownership duplication onto SelectValueTypeHandler, fix Create/Update validation drift (Wave 2 Step 2.1)"`

---

### Task 10: Rewire the historical-backfill and reconciliation hardcoded switches (D34)

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/BackfillEntityFieldValuesCommandHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/ReconcileEntityFieldValuesQueryHandler.cs`

Per D34: these two files each carry their own independent hardcoded 5-case
`CustomFieldValueType` handling (the backfill's Select-vs-other branch mirroring
`SaveEntityCustomFieldValuesCommandHandler`'s old dual-write switch by hand; the reconcile
query's `isSelect` determination and its all-5-types-accounted-for scalar comparison). Both
must now consume the registry instead of an independently-maintained switch, so a future
6th type (Step 2.1's own exit-gate promise) doesn't require updating these two files by hand
and risking exactly the kind of silent drift this whole plan exists to close.

- [ ] Rewire both, being especially careful with `ReconcileEntityFieldValuesQueryHandler`'s
  `isSelect` determination (D31: this handler reads `ValueType` off `FieldVersion`, not
  `CustomField` — confirm the registry lookup uses the version-stamped type here, not the
  definition's current type, preserving this handler's own established, reviewed
  convention).
- [ ] Run both handlers' full pre-existing test suites unchanged.
- [ ] Build, test, commit: `git commit -m "refactor: historical backfill and reconciliation consume IValueTypeHandlerRegistry (Wave 2 Step 2.1, D34)"`

---

### Task 11: Real-Postgres integration tests

**Files:**
- Create: `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/ValueTypeHandlerIntegrationTests.cs`

Follow this program's established integration-test pattern exactly (direct
`PostgreSqlCustomFieldsDbContext` construction, hand-written fakes, fresh-context re-query,
no NSubstitute). Prove end-to-end, for each of the 5 types, that a real save + a real read
through the fully-rewired handlers produces byte-identical results to what this program's
existing `DualWriteIntegrationTests.cs`/`ReadCutoverIntegrationTests.cs` already proved
BEFORE this plan's port — i.e., this task is a regression suite proving the port changed
nothing observable, not new functional coverage. Include one scenario specifically
re-running Task 9's Create/Update options-validation-drift fix against a real database.

- [ ] Write all 5 type scenarios + the drift-fix scenario, build, test (Docker likely absent
  in this sandbox, consistent with every prior step — write regardless, disclose honestly),
  commit: `git commit -m "test: add real-Postgres regression coverage for the IValueTypeHandler port (Wave 2 Step 2.1)"`

---

### Task 12: Ledger and design-spec closure (doc-only)

**Files:**
- Modify: `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` (superproject, `Read` then `Edit`)
- Modify: `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` §8 (mark Step 2.1 complete)

Add a "Wave 2 Step 2.1 — `IValueTypeHandler` + Registry" section to the ledger, matching
every prior section's structure (summary blockquote; per-task table with commit/summary/
review outcome for all 11 implementation tasks; deferred/tracked items — Step 2.2's frontend
registry is the natural next checkpoint, `ConfigSchema` remains deferred to 2.3 per D30,
`Descriptor` remains an empty/trivial member per this plan's own scoping; full-range
re-verification; range end state; closing status line). Mark the design spec's Wave 2 §8
row for Step 2.1 as **COMPLETE**.

- [ ] Write and commit both doc updates as the plan's final commit (superproject), then bump
  the `SCRIPE-Backend` submodule pointer as a separate commit.
