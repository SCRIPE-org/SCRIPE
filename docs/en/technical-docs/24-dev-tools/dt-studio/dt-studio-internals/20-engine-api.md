# Engine Api

Express 5 + Socket.io + better-sqlite3 v12 Engine internals: 17 DI controllers, 182 REST endpoints, Bearer token auth, and @scripe/codegen preview.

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
| 17 DI Controllers (182 Routes) | Inspect Specs | GET/POST/PUT/DELETE | Documents /api/modules, /api/codegen, /api/catalog, /api/astraflow, /api/database, /api/docs, and /api/diagnostics |
| Socket.io Command Streamer | Inspect Protocol | ws://127.0.0.1:4201 | Streams real-time command:output, command:complete, command:error, and health:update events |
| Bearer Engine Token Auth | Inspect Header | .studio/token | Authorization: Bearer <token> via Next.js /api/token loopback guard on all 181 non-health endpoints |
| @scripe/codegen Live Engine | Inspect Layer | Zero-I/O SSOT | Renders BlueprintV1 files and Mermaid ERDs identically in browser and Node.js before disk apply |

### Engine Api

### Step 1: Engine Api

Express 5 + Socket.io + better-sqlite3 v12 Engine internals: 17 DI controllers, 182 REST endpoints, Bearer token auth, and @scripe/codegen preview.

<!-- Step 1: Query Modules State -->
```bash
curl -H "Authorization: Bearer $STUDIO_TOKEN" http://127.0.0.1:4201/api/modules
```

### Step 2: Engine Api

Express 5 + Socket.io + better-sqlite3 v12 Engine internals: 17 DI controllers, 182 REST endpoints, Bearer token auth, and @scripe/codegen preview.

<!-- Step 2: Connect Studio UI & Socket.io -->
```bash
scripe studio --dev --port 4200 --engine-port 4201
```

### Step 3: Engine Api

Express 5 + Socket.io + better-sqlite3 v12 Engine internals: 17 DI controllers, 182 REST endpoints, Bearer token auth, and @scripe/codegen preview.

<!-- Step 3: Preview @scripe/codegen Blueprint -->
```bash
curl -X POST -H "Authorization: Bearer $STUDIO_TOKEN" -H "Content-Type: application/json" http://127.0.0.1:4201/api/codegen/preview -d '{}'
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
> Express 5 + Socket.io + better-sqlite3 v12 Engine internals: 17 DI controllers, 182 REST endpoints, Bearer token auth, and @scripe/codegen preview.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

