# Documentación de Overview

Referencia arquitectónica y manual operativo completo para overview dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para overview, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Start]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Daemon]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Ui"])
    node2(["Nodo Ipc"])
    node3{{"Nodo Engine"}}
    node4(["Nodo Monorepo"])
    node1 -->|"Transición Ws"| node2
    node2 -->|"Transición Rpc"| node3
    node3 -->|"Transición Fs"| node4
```

## Documentación de Overview

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Global Command Palette | Ctrl + K / Cmd + K | Hidden | Fuzzy search across 88 static commands, generators, blueprints, and dynamic workspace modules |
| Live IDE File Search | Ctrl + P / Cmd + P | Focused | Filters AST preview file tree by relative path with nearest substring matching |
| Target Stack Tabs | Tab Click (Full/BE/FE) | Full Stack | Filters file tree to show both, backend-only (.cs), or frontend-only (.ts/.tsx) |
| Mermaid ERD Modal | Click 'View ERD' | Closed | Opens interactive zoomable entity-relationship diagram with markdown copy button |
| Auto-Layout Canvas | Shift + L | Manual | Executes Dagre layout algorithm to organize entity nodes without overlapping edges |
| Apply Changes to Disk | Click 'Apply Changes' | Safety Guarded | Flushes sandboxed in-memory AST modifications to disk with automatic git staging |

### Documentación de Overview

### Step 1: Documentación de Overview

Referencia arquitectónica y manual operativo completo para overview dentro del ecosistema SCRIPE.

<!-- Step 1: Launch Studio Daemon & UI -->
```bash
scripe studio --dev
```

### Step 2: Documentación de Overview

Referencia arquitectónica y manual operativo completo para overview dentro del ecosistema SCRIPE.

<!-- Step 2: Scaffold Initial Domain Module -->
```bash
scripe new-module Logistics --workspace logistics
```

### Step 3: Documentación de Overview

Referencia arquitectónica y manual operativo completo para overview dentro del ecosistema SCRIPE.

<!-- Step 3: Universal Quality Gate Verification -->
```bash
scripe check --quick
```

<!-- Domain/Entities/OVERVIEWSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.OVERVIEW.Domain.Entities;

public class SampleOverviewEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentación de Overview**
> 
> Referencia arquitectónica y manual operativo completo para overview dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

