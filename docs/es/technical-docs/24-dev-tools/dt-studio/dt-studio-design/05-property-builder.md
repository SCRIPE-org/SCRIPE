# Documentación de Prop Builder

Referencia arquitectónica y manual operativo completo para propBuilder dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para propBuilder, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Dsl]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Bitwise]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Input"])
    node2(["Nodo Dsl"])
    node3{{"Nodo Validators"}}
    node4(["Nodo Entity"])
    node1 -->|"Transición Parse"| node2
    node2 -->|"Transición Infer"| node3
    node3 -->|"Transición Emit"| node4
```

## Documentación de Prop Builder

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Primitive Type Dropdown | Select string/int/decimal/etc. | string | Maps selected primitive to C# CLR type, TypeScript interface, and SQL data type |
| Required Modifier Checkbox | Click Checkbox | Unchecked | Emits FluentValidation .NotEmpty(), EF .IsRequired(), and non-null TS property |
| Max / Min Bound Inputs | Enter numeric values | Empty | Sets SQL nvarchar(max) length, decimal precision(18,2), or integer range bounds |
| Enum Mode: Single vs Flags | Toggle Segment | Single | Switches between sequential values (0, 1, 2) and [Flags] bitwise powers of two (1, 2, 4, 8) |
| Auto-Sequence Token Input | Enter token pattern | Empty | Supports tokens {YYYY}, {MM}, {DD}, and {SEQ:6} for automatic reference number generation |
| Composite SQL Index Builder | Multi-Select Columns | None | Creates composite index with optional SQL filter preset like [IsDeleted] = 0 |

### Documentación de Prop Builder

### Step 1: Documentación de Prop Builder

Referencia arquitectónica y manual operativo completo para propBuilder dentro del ecosistema SCRIPE.

<!-- Step 1: Add Constrained String -->
```bash
Title:string:required:max(120)
```

### Step 2: Documentación de Prop Builder

Referencia arquitectónica y manual operativo completo para propBuilder dentro del ecosistema SCRIPE.

<!-- Step 2: Add Financial Decimal -->
```bash
Amount:decimal:required
```

### Step 3: Documentación de Prop Builder

Referencia arquitectónica y manual operativo completo para propBuilder dentro del ecosistema SCRIPE.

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
> **Documentación de Prop Builder**
> 
> Referencia arquitectónica y manual operativo completo para propBuilder dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

