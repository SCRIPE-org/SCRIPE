# Modules Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für modules im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für modules mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Graph]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Scaff]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Domain-Knoten"])
    node2(["App-Knoten"])
    node3{{"Infra-Knoten"}}
    node4(["Web-Knoten"])
    node1 -->|"Ddd-Übergang"| node2
    node2 -->|"Dispatch-Übergang"| node3
    node3 -->|"Impl-Übergang"| node4
```

## Modules Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Search Modules Filter | Typing in search bar | Empty | Filters module grid instantly by name, schema, or tags |
| Scope Dropdown Filter | Select Option | All Scopes | Filters modules by TenantOnly, PlatformOnly, or Both |
| New Module CTA Button | Click Button | Opens Wizard | Launches 4-step wizard to scaffold backend and frontend architecture |
| Layer Badges (5-Pill Stack) | Hover Tooltip | Verified | Inspects existence of Domain, Application, Infra, WebAPI, and Frontend |
| Open in Schema Canvas | Click Button | Canvas View | Loads all module entities directly onto the React Flow diagram stage |
| Unwire Module Action | Click 'Delete Module' | Confirmation Modal | Safely unbinds module from .slnx, API, and DI with full rollback guard |

### Modules Dokumentation

### Step 1: Modules Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für modules im SCRIPE-Ökosystem.

<!-- Step 1: Scaffold Invoicing Domain -->
```bash
scripe new-module Invoicing --workspace billing
```

### Step 2: Modules Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für modules im SCRIPE-Ökosystem.

<!-- Step 2: Add Root Entity CRUD -->
```bash
scripe new-feature Invoicing Invoice -p "Title:string:required,Amount:decimal"
```

### Step 3: Modules Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für modules im SCRIPE-Ökosystem.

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
> **Modules Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für modules im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

