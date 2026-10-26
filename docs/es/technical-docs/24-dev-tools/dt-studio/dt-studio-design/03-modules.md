# Documentación de Modules

Referencia arquitectónica y manual operativo completo para modules dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para modules, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Graph]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Scaff]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Domain"])
    node2(["Nodo App"])
    node3{{"Nodo Infra"}}
    node4(["Nodo Web"])
    node1 -->|"Transición Ddd"| node2
    node2 -->|"Transición Dispatch"| node3
    node3 -->|"Transición Impl"| node4
```

## Documentación de Modules

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Search Modules Filter | Typing in search bar | Empty | Filters module grid instantly by name, schema, or tags |
| Scope Dropdown Filter | Select Option | All Scopes | Filters modules by TenantOnly, PlatformOnly, or Both |
| New Module CTA Button | Click Button | Opens Wizard | Launches 4-step wizard to scaffold backend and frontend architecture |
| Layer Badges (5-Pill Stack) | Hover Tooltip | Verified | Inspects existence of Domain, Application, Infra, WebAPI, and Frontend |
| Open in Schema Canvas | Click Button | Canvas View | Loads all module entities directly onto the React Flow diagram stage |
| Unwire Module Action | Click 'Delete Module' | Confirmation Modal | Safely unbinds module from .slnx, API, and DI with full rollback guard |

### Documentación de Modules

### Step 1: Documentación de Modules

Referencia arquitectónica y manual operativo completo para modules dentro del ecosistema SCRIPE.

<!-- Step 1: Scaffold Invoicing Domain -->
```bash
scripe new-module Invoicing --workspace billing
```

### Step 2: Documentación de Modules

Referencia arquitectónica y manual operativo completo para modules dentro del ecosistema SCRIPE.

<!-- Step 2: Add Root Entity CRUD -->
```bash
scripe new-feature Invoicing Invoice -p "Title:string:required,Amount:decimal"
```

### Step 3: Documentación de Modules

Referencia arquitectónica y manual operativo completo para modules dentro del ecosistema SCRIPE.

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
> **Documentación de Modules**
> 
> Referencia arquitectónica y manual operativo completo para modules dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

