# Documentación de Engine Api

Referencia arquitectónica y manual operativo completo para engineApi dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para engineApi, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Rest]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Ws]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Client"])
    node2(["Nodo Rest"])
    node3{{"Nodo Ws"}}
    node4(["Nodo Dispatcher"])
    node1 -->|"Transición Http"| node2
    node2 -->|"Transición Bidirectional"| node3
    node3 -->|"Transición Handle"| node4
```

## Documentación de Engine Api

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| REST API Endpoints Table | Inspect Specs | GET/POST/PUT | Documents /api/workspace, /api/scaffold, /api/diff, and /api/process |
| WebSocket JSON-RPC 2.0 Bus | Inspect Protocol | ws://:4201/rpc | Details real-time terminal streaming, process exits, and file change events |
| X-Studio-Token Security Header | Inspect Header | Single-Use Secret | Secures local daemon communication against unauthorized browser requests |
| Virtual Filesystem Sandbox | Inspect Layer | In-Memory AST | Documents the in-memory compiler isolating changes until explicit user apply |

### Documentación de Engine Api

### Step 1: Documentación de Engine Api

Referencia arquitectónica y manual operativo completo para engineApi dentro del ecosistema SCRIPE.

<!-- Step 1: Query Workspace State -->
```bash
curl http://localhost:4201/api/workspace
```

### Step 2: Documentación de Engine Api

Referencia arquitectónica y manual operativo completo para engineApi dentro del ecosistema SCRIPE.

<!-- Step 2: Connect WebSocket RPC -->
```bash
wscat -c ws://localhost:4201/rpc
```

### Step 3: Documentación de Engine Api

Referencia arquitectónica y manual operativo completo para engineApi dentro del ecosistema SCRIPE.

<!-- Step 3: Compute AST Diff -->
```bash
curl -X POST http://localhost:4201/api/diff
```

<!-- Domain/Entities/ENGINEAPISample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.ENGINEAPI.Domain.Entities;

public class SampleEngineApiEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentación de Engine Api**
> 
> Referencia arquitectónica y manual operativo completo para engineApi dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

