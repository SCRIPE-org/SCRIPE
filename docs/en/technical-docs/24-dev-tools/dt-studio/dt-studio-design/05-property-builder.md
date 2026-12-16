# Prop Builder

Visual Property DSL editor supporting all scalar types, enums, foreign keys, validation constraints, PII flags, and UI hints.

Deep architectural dive and developer guide for propBuilder, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Dsl]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Bitwise]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Input Node"])
    node2(["Dsl Node"])
    node3{{"Validators Node"}}
    node4(["Entity Node"])
    node1 -->|"Parse Transition"| node2
    node2 -->|"Infer Transition"| node3
    node3 -->|"Emit Transition"| node4
```

## Prop Builder

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Primitive Type Dropdown | Select string/int/decimal/etc. | string | Maps selected primitive to C# CLR type, TypeScript interface, and SQL data type |
| Required Modifier Checkbox | Click Checkbox | Unchecked | Emits FluentValidation .NotEmpty(), EF .IsRequired(), and non-null TS property |
| Max / Min Bound Inputs | Enter numeric values | Empty | Sets SQL nvarchar(max) length, decimal precision(18,2), or integer range bounds |
| Enum Mode: Single vs Flags | Toggle Segment | Single | Switches between sequential values (0, 1, 2) and [Flags] bitwise powers of two (1, 2, 4, 8) |
| Auto-Sequence Token Input | Enter token pattern | Empty | Supports tokens {YYYY}, {MM}, {DD}, and {SEQ:6} for automatic reference number generation |
| Composite SQL Index Builder | Multi-Select Columns | None | Creates composite index with optional SQL filter preset like [IsDeleted] = 0 |

### Prop Builder

### Step 1: Prop Builder

Visual Property DSL editor supporting all scalar types, enums, foreign keys, validation constraints, PII flags, and UI hints.

<!-- Step 1: Add Constrained String -->
```bash
Title:string:required:max(120)
```

### Step 2: Prop Builder

Visual Property DSL editor supporting all scalar types, enums, foreign keys, validation constraints, PII flags, and UI hints.

<!-- Step 2: Add Financial Decimal -->
```bash
Amount:decimal:required
```

### Step 3: Prop Builder

Visual Property DSL editor supporting all scalar types, enums, foreign keys, validation constraints, PII flags, and UI hints.

<!-- Step 3: Add Strongly-Typed Enum -->
```bash
Status:enum(Draft=0,Sent=1,Paid=2)
```

<!-- Domain/Entities/PROPBUILDERSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.PROPBUILDER.Domain.Entities;

public class SamplePropBuilderEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Prop Builder**
> 
> Visual Property DSL editor supporting all scalar types, enums, foreign keys, validation constraints, PII flags, and UI hints.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

