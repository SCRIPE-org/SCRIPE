# Documentation Modules

Référence architecturale et manuel opérationnel complet pour modules au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour modules, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Graph]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Scaff]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Domain"])
    node2(["Nœud App"])
    node3{{"Nœud Infra"}}
    node4(["Nœud Web"])
    node1 -->|"Transition Ddd"| node2
    node2 -->|"Transition Dispatch"| node3
    node3 -->|"Transition Impl"| node4
```

## Documentation Modules

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Search Modules Filter | Typing in search bar | Empty | Filters module grid instantly by name, schema, or tags |
| Scope Dropdown Filter | Select Option | All Scopes | Filters modules by TenantOnly, PlatformOnly, or Both |
| New Module CTA Button | Click Button | Opens Wizard | Launches 4-step wizard to scaffold backend and frontend architecture |
| Layer Badges (5-Pill Stack) | Hover Tooltip | Verified | Inspects existence of Domain, Application, Infra, WebAPI, and Frontend |
| Open in Schema Canvas | Click Button | Canvas View | Loads all module entities directly onto the React Flow diagram stage |
| Unwire Module Action | Click 'Delete Module' | Confirmation Modal | Safely unbinds module from .slnx, API, and DI with full rollback guard |

### Documentation Modules

### Step 1: Documentation Modules

Référence architecturale et manuel opérationnel complet pour modules au sein de l'écosystème SCRIPE.

<!-- Step 1: Scaffold Invoicing Domain -->
```bash
scripe new-module Invoicing --workspace billing
```

### Step 2: Documentation Modules

Référence architecturale et manuel opérationnel complet pour modules au sein de l'écosystème SCRIPE.

<!-- Step 2: Add Root Entity CRUD -->
```bash
scripe new-feature Invoicing Invoice -p "Title:string:required,Amount:decimal"
```

### Step 3: Documentation Modules

Référence architecturale et manuel opérationnel complet pour modules au sein de l'écosystème SCRIPE.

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
> **Documentation Modules**
> 
> Référence architecturale et manuel opérationnel complet pour modules au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

