# Engine Api Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für engineApi im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für engineApi mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Rest]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Ws]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Client-Knoten"])
    node2(["Rest-Knoten"])
    node3{{"Ws-Knoten"}}
    node4(["Dispatcher-Knoten"])
    node1 -->|"Http-Übergang"| node2
    node2 -->|"Bidirectional-Übergang"| node3
    node3 -->|"Handle-Übergang"| node4
```

## Engine Api Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| REST API Endpoints Table | Inspect Specs | GET/POST/PUT | Documents /api/workspace, /api/scaffold, /api/diff, and /api/process |
| WebSocket JSON-RPC 2.0 Bus | Inspect Protocol | ws://:4201/rpc | Details real-time terminal streaming, process exits, and file change events |
| X-Studio-Token Security Header | Inspect Header | Single-Use Secret | Secures local daemon communication against unauthorized browser requests |
| Virtual Filesystem Sandbox | Inspect Layer | In-Memory AST | Documents the in-memory compiler isolating changes until explicit user apply |

### Engine Api Dokumentation

### Step 1: Engine Api Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für engineApi im SCRIPE-Ökosystem.

<!-- Step 1: Query Workspace State -->
```bash
curl http://localhost:4201/api/workspace
```

### Step 2: Engine Api Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für engineApi im SCRIPE-Ökosystem.

<!-- Step 2: Connect WebSocket RPC -->
```bash
wscat -c ws://localhost:4201/rpc
```

### Step 3: Engine Api Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für engineApi im SCRIPE-Ökosystem.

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
> **Engine Api Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für engineApi im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

