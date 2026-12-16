# Modules

Full-stack module explorer and lifecycle manager: create/delete modules, map frontends, and launch the Visual Schema Designer.

Deep architectural dive and developer guide for modules, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Graph]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Scaff]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Domain Node"])
    node2(["App Node"])
    node3{{"Infra Node"}}
    node4(["Web Node"])
    node1 -->|"Ddd Transition"| node2
    node2 -->|"Dispatch Transition"| node3
    node3 -->|"Impl Transition"| node4
```

## Modules

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Search Modules Filter | Typing in search bar | Empty | Filters module grid instantly by name, schema, or tags |
| Scope Dropdown Filter | Select Option | All Scopes | Filters modules by TenantOnly, PlatformOnly, or Both |
| New Module CTA Button | Click Button | Opens Wizard | Launches 4-step wizard to scaffold backend and frontend architecture |
| Layer Badges (5-Pill Stack) | Hover Tooltip | Verified | Inspects existence of Domain, Application, Infra, WebAPI, and Frontend |
| Open in Schema Canvas | Click Button | Canvas View | Loads all module entities directly onto the React Flow diagram stage |
| Unwire Module Action | Click 'Delete Module' | Confirmation Modal | Safely unbinds module from .slnx, API, and DI with full rollback guard |

### Modules

### Step 1: Modules

Full-stack module explorer and lifecycle manager: create/delete modules, map frontends, and launch the Visual Schema Designer.

<!-- Step 1: Scaffold Invoicing Domain -->
```bash
scripe new-module Invoicing --workspace billing
```

### Step 2: Modules

Full-stack module explorer and lifecycle manager: create/delete modules, map frontends, and launch the Visual Schema Designer.

<!-- Step 2: Add Root Entity CRUD -->
```bash
scripe new-feature Invoicing Invoice -p "Title:string:required,Amount:decimal"
```

### Step 3: Modules

Full-stack module explorer and lifecycle manager: create/delete modules, map frontends, and launch the Visual Schema Designer.

<!-- Step 3: Generate Multi-DB Migrations -->
```bash
scripe db add-migration InitialInvoicing -m Invoicing
```

<!-- Domain/Entities/MODULESSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.MODULES.Domain.Entities;

public class SampleModulesEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Modules**
> 
> Full-stack module explorer and lifecycle manager: create/delete modules, map frontends, and launch the Visual Schema Designer.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

