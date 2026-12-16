# Docker

Visual Docker Compose orchestration with per-service checkboxes, log tailing, and volume-safe teardown.

Deep architectural dive and developer guide for docker, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Topology]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Volumes]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Studio Node"])
    node2(["Socket Node"])
    node3{{"Compose Node"}}
    node4(["Swarm Node"])
    node1 -->|"Api Transition"| node2
    node2 -->|"Deploy Transition"| node3
    node3 -->|"Orch Transition"| node4
```

## Docker

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Docker Compose Grid | Inspect Cards | 6 Containers | Displays api, frontend, postgres, redis, seq, and mailhog services |
| Container State Pill | Hover Tooltip | Green (Up) | Shows container status, CPU percentage, memory consumption, and restart count |
| Port Bindings Matrix | Inspect Cell | 5432:5432, 6379:6379 | Displays exposed container ports mapped to localhost interfaces |
| Global Docker Up / Down | Click Toolbar CTA | Ready | Executes docker compose up -d or docker compose down with volume guards |
| Service Restart Action | Click Card Menu | Per Container | Restarts individual container without disrupting adjacent infrastructure |
| Live Log Stream Console | Click 'View Logs' | Streaming | Streams docker container logs with search filter, pause, and auto-scroll |

### Docker

### Step 1: Docker

Visual Docker Compose orchestration with per-service checkboxes, log tailing, and volume-safe teardown.

<!-- Step 1: Launch Infrastructure Containers -->
```bash
scripe docker up
```

### Step 2: Docker

Visual Docker Compose orchestration with per-service checkboxes, log tailing, and volume-safe teardown.

<!-- Step 2: Inspect Live API Logs -->
```bash
scripe docker logs backend
```

### Step 3: Docker

Visual Docker Compose orchestration with per-service checkboxes, log tailing, and volume-safe teardown.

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
> **Docker**
> 
> Visual Docker Compose orchestration with per-service checkboxes, log tailing, and volume-safe teardown.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

