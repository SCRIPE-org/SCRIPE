# Docker Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für docker im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für docker mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Topology]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Volumes]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Studio-Knoten"])
    node2(["Socket-Knoten"])
    node3{{"Compose-Knoten"}}
    node4(["Swarm-Knoten"])
    node1 -->|"Api-Übergang"| node2
    node2 -->|"Deploy-Übergang"| node3
    node3 -->|"Orch-Übergang"| node4
```

## Docker Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Docker Compose Grid | Inspect Cards | 6 Containers | Displays api, frontend, postgres, redis, seq, and mailhog services |
| Container State Pill | Hover Tooltip | Green (Up) | Shows container status, CPU percentage, memory consumption, and restart count |
| Port Bindings Matrix | Inspect Cell | 5432:5432, 6379:6379 | Displays exposed container ports mapped to localhost interfaces |
| Global Docker Up / Down | Click Toolbar CTA | Ready | Executes docker compose up -d or docker compose down with volume guards |
| Service Restart Action | Click Card Menu | Per Container | Restarts individual container without disrupting adjacent infrastructure |
| Live Log Stream Console | Click 'View Logs' | Streaming | Streams docker container logs with search filter, pause, and auto-scroll |

### Docker Dokumentation

### Step 1: Docker Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für docker im SCRIPE-Ökosystem.

<!-- Step 1: Launch Infrastructure Containers -->
```bash
scripe docker up
```

### Step 2: Docker Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für docker im SCRIPE-Ökosystem.

<!-- Step 2: Inspect Live API Logs -->
```bash
scripe docker logs backend
```

### Step 3: Docker Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für docker im SCRIPE-Ökosystem.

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
> **Docker Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für docker im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

