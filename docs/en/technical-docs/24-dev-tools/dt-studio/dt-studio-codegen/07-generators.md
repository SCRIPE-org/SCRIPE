# Generators

Split-screen visual IDE for 26 catalog-driven generators with live @scripe/codegen file preview and dry-run diffing.

Deep architectural dive and developer guide for generators, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Catalog]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Evolve]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Wizard Node"])
    node2(["Templates Node"])
    node3{{"Generator Node"}}
    node4(["Artifacts Node"])
    node1 -->|"Select Transition"| node2
    node2 -->|"Compile Transition"| node3
    node3 -->|"Emit Transition"| node4
```

## Generators

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Generator Catalog Grid | Click Card | 26 Catalog Generators | Split-screen live preview (/api/generators/catalog, /preview, /run) via @scripe/codegen across Backend, Frontend, and Quality |
| Interactive Wizard Form | Input Fields | Default Form | Provides field validation and auto-generates CLI command preview in real-time |
| CLI Command Mirror | Select / Copy | Read-Only Preview | Displays the exact scripe command that will execute for complete auditability |
| Dry-Run Safety Toggle | Click Switch | Enabled | Runs generator in virtual AST memory to inspect preview before committing to disk |
| Execute Generator CTA | Click Button | Armed | Executes generator via Studio Engine daemon and displays terminal output stream |

### Generators

### Step 1: Generators

Split-screen visual IDE for 26 catalog-driven generators with live @scripe/codegen file preview and dry-run diffing.

<!-- Step 1: Pick Generator Template -->
```bash
Select 'CRUD Slice' Generator
```

### Step 2: Generators

Split-screen visual IDE for 26 catalog-driven generators with live @scripe/codegen file preview and dry-run diffing.

<!-- Step 2: Specify Domain Details -->
```bash
Fill Module: Venue, Entity: Court
```

### Step 3: Generators

Split-screen visual IDE for 26 catalog-driven generators with live @scripe/codegen file preview and dry-run diffing.

<!-- Step 3: Review In-Memory AST -->
```bash
Click 'Dry Run Preview'
```

<!-- Domain/Entities/GENERATORSSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.GENERATORS.Domain.Entities;

public class SampleGeneratorsEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Generators**
> 
> Split-screen visual IDE for 26 catalog-driven generators with live @scripe/codegen file preview and dry-run diffing.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

