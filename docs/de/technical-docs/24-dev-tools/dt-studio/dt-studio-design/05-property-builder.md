# Prop Builder Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für propBuilder im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für propBuilder mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Dsl]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Bitwise]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Input-Knoten"])
    node2(["Dsl-Knoten"])
    node3{{"Validators-Knoten"}}
    node4(["Entity-Knoten"])
    node1 -->|"Parse-Übergang"| node2
    node2 -->|"Infer-Übergang"| node3
    node3 -->|"Emit-Übergang"| node4
```

## Prop Builder Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Primitive Type Dropdown | Select string/int/decimal/etc. | string | Maps selected primitive to C# CLR type, TypeScript interface, and SQL data type |
| Required Modifier Checkbox | Click Checkbox | Unchecked | Emits FluentValidation .NotEmpty(), EF .IsRequired(), and non-null TS property |
| Max / Min Bound Inputs | Enter numeric values | Empty | Sets SQL nvarchar(max) length, decimal precision(18,2), or integer range bounds |
| Enum Mode: Single vs Flags | Toggle Segment | Single | Switches between sequential values (0, 1, 2) and [Flags] bitwise powers of two (1, 2, 4, 8) |
| Auto-Sequence Token Input | Enter token pattern | Empty | Supports tokens {YYYY}, {MM}, {DD}, and {SEQ:6} for automatic reference number generation |
| Composite SQL Index Builder | Multi-Select Columns | None | Creates composite index with optional SQL filter preset like [IsDeleted] = 0 |

### Prop Builder Dokumentation

### Step 1: Prop Builder Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für propBuilder im SCRIPE-Ökosystem.

<!-- Step 1: Add Constrained String -->
```bash
Title:string:required:max(120)
```

### Step 2: Prop Builder Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für propBuilder im SCRIPE-Ökosystem.

<!-- Step 2: Add Financial Decimal -->
```bash
Amount:decimal:required
```

### Step 3: Prop Builder Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für propBuilder im SCRIPE-Ökosystem.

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
> **Prop Builder Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für propBuilder im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

