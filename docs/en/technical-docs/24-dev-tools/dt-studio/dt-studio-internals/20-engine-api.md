# Engine Api

Comprehensive architectural reference and operational manual for engineApi within the SCRIPE ecosystem.

Deep architectural dive and developer guide for engineApi, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Rest]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Ws]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Client Node"])
    node2(["Rest Node"])
    node3{{"Ws Node"}}
    node4(["Dispatcher Node"])
    node1 -->|"Http Transition"| node2
    node2 -->|"Bidirectional Transition"| node3
    node3 -->|"Handle Transition"| node4
```

## Engine Api

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| REST API Endpoints Table | Inspect Specs | GET/POST/PUT | Documents /api/workspace, /api/scaffold, /api/diff, and /api/process |
| WebSocket JSON-RPC 2.0 Bus | Inspect Protocol | ws://:4201/rpc | Details real-time terminal streaming, process exits, and file change events |
| X-Studio-Token Security Header | Inspect Header | Single-Use Secret | Secures local daemon communication against unauthorized browser requests |
| Virtual Filesystem Sandbox | Inspect Layer | In-Memory AST | Documents the in-memory compiler isolating changes until explicit user apply |

### Engine Api

### Step 1: Engine Api

Comprehensive architectural reference and operational manual for engineApi within the SCRIPE ecosystem.

<!-- Step 1: Query Workspace State -->
```bash
curl http://localhost:4201/api/workspace
```

### Step 2: Engine Api

Comprehensive architectural reference and operational manual for engineApi within the SCRIPE ecosystem.

<!-- Step 2: Connect WebSocket RPC -->
```bash
wscat -c ws://localhost:4201/rpc
```

### Step 3: Engine Api

Comprehensive architectural reference and operational manual for engineApi within the SCRIPE ecosystem.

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
> **Engine Api**
> 
> Comprehensive architectural reference and operational manual for engineApi within the SCRIPE ecosystem.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

