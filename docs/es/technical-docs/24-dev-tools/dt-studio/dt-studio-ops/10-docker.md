# Documentación de Docker

Referencia arquitectónica y manual operativo completo para docker dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para docker, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Topology]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Volumes]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Studio"])
    node2(["Nodo Socket"])
    node3{{"Nodo Compose"}}
    node4(["Nodo Swarm"])
    node1 -->|"Transición Api"| node2
    node2 -->|"Transición Deploy"| node3
    node3 -->|"Transición Orch"| node4
```

## Documentación de Docker

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Docker Compose Grid | Inspect Cards | 6 Containers | Displays api, frontend, postgres, redis, seq, and mailhog services |
| Container State Pill | Hover Tooltip | Green (Up) | Shows container status, CPU percentage, memory consumption, and restart count |
| Port Bindings Matrix | Inspect Cell | 5432:5432, 6379:6379 | Displays exposed container ports mapped to localhost interfaces |
| Global Docker Up / Down | Click Toolbar CTA | Ready | Executes docker compose up -d or docker compose down with volume guards |
| Service Restart Action | Click Card Menu | Per Container | Restarts individual container without disrupting adjacent infrastructure |
| Live Log Stream Console | Click 'View Logs' | Streaming | Streams docker container logs with search filter, pause, and auto-scroll |

### Documentación de Docker

### Step 1: Documentación de Docker

Referencia arquitectónica y manual operativo completo para docker dentro del ecosistema SCRIPE.

<!-- Step 1: Launch Infrastructure Containers -->
```bash
scripe docker up
```

### Step 2: Documentación de Docker

Referencia arquitectónica y manual operativo completo para docker dentro del ecosistema SCRIPE.

<!-- Step 2: Inspect Live API Logs -->
```bash
scripe docker logs backend
```

### Step 3: Documentación de Docker

Referencia arquitectónica y manual operativo completo para docker dentro del ecosistema SCRIPE.

<!-- Step 3: Cleanly Stop Environment -->
```bash
scripe docker down
```

<!-- Domain/Entities/DOCKERSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.DOCKER.Domain.Entities;

public class SampleDockerEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentación de Docker**
> 
> Referencia arquitectónica y manual operativo completo para docker dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

