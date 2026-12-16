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
| 17 DI Controllers (182 Routes) | Inspect Specs | GET/POST/PUT/DELETE | Documents /api/modules, /api/codegen, /api/catalog, /api/astraflow, /api/database, /api/docs, and /api/diagnostics |
| Socket.io Command Streamer | Inspect Protocol | ws://127.0.0.1:4201 | Streams real-time command:output, command:complete, command:error, and health:update events |
| Bearer Engine Token Auth | Inspect Header | .studio/token | Authorization: Bearer <token> via Next.js /api/token loopback guard on all 181 non-health endpoints |
| @scripe/codegen Live Engine | Inspect Layer | Zero-I/O SSOT | Renders BlueprintV1 files and Mermaid ERDs identically in browser and Node.js before disk apply |

### Engine Api Dokumentation

### Step 1: Engine Api Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für engineApi im SCRIPE-Ökosystem.

<!-- Step 1: Query Modules State -->
```bash
curl -H "Authorization: Bearer $STUDIO_TOKEN" http://127.0.0.1:4201/api/modules
```

### Step 2: Engine Api Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für engineApi im SCRIPE-Ökosystem.

<!-- Step 2: Connect Studio UI & Socket.io -->
```bash
scripe studio --dev --port 4200 --engine-port 4201
```

### Step 3: Engine Api Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für engineApi im SCRIPE-Ökosystem.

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
> **Engine Api Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für engineApi im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

