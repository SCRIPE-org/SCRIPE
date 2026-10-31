# Servers Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für servers im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für servers mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Restart]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Super]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Super-Knoten"])
    node2(["Api-Knoten"])
    node3{{"Web-Knoten"}}
    node4(["Docs-Knoten"])
    node1 -->|"Watch-Übergang"| node2
    node2 -->|"Watch-Übergang"| node3
    node3 -->|"Watch-Übergang"| node4
```

## Servers Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Process Card: Backend API | Click Restart / Stop | Port 5001 (Running) | Controls dotnet watch process running ASP.NET Core API with hot-reload |
| Process Card: Frontend Portal | Click Restart / Stop | Port 3000 (Running) | Controls Next.js Turbopack development server with React Fast Refresh |
| Process Card: Docs Portal | Click Restart / Stop | Port 3002 (Running) | Controls Next.js documentation portal server |
| Process Card: Studio Engine | Click Restart | Port 4201 (Daemon) | Controls Node.js Studio RPC daemon and WebSocket terminal stream |
| Port Conflict Guard | Alert Banner | Automated | Detects rogue processes occupying required ports and offers one-click termination |
| Live Terminal Stream Tab | Click Tab | Console Output | Streams stdout and stderr logs for each process with pause and clear controls |

### Servers Dokumentation

### Step 1: Servers Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für servers im SCRIPE-Ökosystem.

<!-- Step 1: Start Backend in Watch Mode -->
```bash
scripe dev backend
```

### Step 2: Servers Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für servers im SCRIPE-Ökosystem.

<!-- Step 2: Start Frontend with Turbopack -->
```bash
scripe dev frontend
```

### Step 3: Servers Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für servers im SCRIPE-Ökosystem.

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
> **Servers Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für servers im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

