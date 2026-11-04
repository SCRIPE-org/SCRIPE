# Documentación de Servers

Referencia arquitectónica y manual operativo completo para servers dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para servers, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Restart]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Super]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Super"])
    node2(["Nodo Api"])
    node3{{"Nodo Web"}}
    node4(["Nodo Docs"])
    node1 -->|"Transición Watch"| node2
    node2 -->|"Transición Watch"| node3
    node3 -->|"Transición Watch"| node4
```

## Documentación de Servers

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Process Card: Backend API | Click Restart / Stop | Port 5001 (Running) | Controls dotnet watch process running ASP.NET Core API with hot-reload |
| Process Card: Frontend Portal | Click Restart / Stop | Port 3000 (Running) | Controls Next.js Turbopack development server with React Fast Refresh |
| Process Card: Docs Portal | Click Restart / Stop | Port 3002 (Running) | Controls Next.js documentation portal server |
| Process Card: Studio Engine | Click Restart | Port 4201 (Daemon) | Controls Node.js Studio RPC daemon and WebSocket terminal stream |
| Port Conflict Guard | Alert Banner | Automated | Detects rogue processes occupying required ports and offers one-click termination |
| Live Terminal Stream Tab | Click Tab | Console Output | Streams stdout and stderr logs for each process with pause and clear controls |

### Documentación de Servers

### Step 1: Documentación de Servers

Referencia arquitectónica y manual operativo completo para servers dentro del ecosistema SCRIPE.

<!-- Step 1: Start Backend in Watch Mode -->
```bash
scripe dev backend
```

### Step 2: Documentación de Servers

Referencia arquitectónica y manual operativo completo para servers dentro del ecosistema SCRIPE.

<!-- Step 2: Start Frontend with Turbopack -->
```bash
scripe dev frontend
```

### Step 3: Documentación de Servers

Referencia arquitectónica y manual operativo completo para servers dentro del ecosistema SCRIPE.

<!-- Step 3: Launch Full Orchestrated Stack -->
```bash
scripe dev all
```

<!-- Domain/Entities/SERVERSSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.SERVERS.Domain.Entities;

public class SampleServersEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentación de Servers**
> 
> Referencia arquitectónica y manual operativo completo para servers dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

