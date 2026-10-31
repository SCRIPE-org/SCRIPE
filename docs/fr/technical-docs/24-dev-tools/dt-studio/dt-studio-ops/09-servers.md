# Documentation Servers

Référence architecturale et manuel opérationnel complet pour servers au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour servers, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Restart]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Super]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Super"])
    node2(["Nœud Api"])
    node3{{"Nœud Web"}}
    node4(["Nœud Docs"])
    node1 -->|"Transition Watch"| node2
    node2 -->|"Transition Watch"| node3
    node3 -->|"Transition Watch"| node4
```

## Documentation Servers

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Process Card: Backend API | Click Restart / Stop | Port 5001 (Running) | Controls dotnet watch process running ASP.NET Core API with hot-reload |
| Process Card: Frontend Portal | Click Restart / Stop | Port 3000 (Running) | Controls Next.js Turbopack development server with React Fast Refresh |
| Process Card: Docs Portal | Click Restart / Stop | Port 3002 (Running) | Controls Next.js documentation portal server |
| Process Card: Studio Engine | Click Restart | Port 4201 (Daemon) | Controls Node.js Studio RPC daemon and WebSocket terminal stream |
| Port Conflict Guard | Alert Banner | Automated | Detects rogue processes occupying required ports and offers one-click termination |
| Live Terminal Stream Tab | Click Tab | Console Output | Streams stdout and stderr logs for each process with pause and clear controls |

### Documentation Servers

### Step 1: Documentation Servers

Référence architecturale et manuel opérationnel complet pour servers au sein de l'écosystème SCRIPE.

<!-- Step 1: Start Backend in Watch Mode -->
```bash
scripe dev backend
```

### Step 2: Documentation Servers

Référence architecturale et manuel opérationnel complet pour servers au sein de l'écosystème SCRIPE.

<!-- Step 2: Start Frontend with Turbopack -->
```bash
scripe dev frontend
```

### Step 3: Documentation Servers

Référence architecturale et manuel opérationnel complet pour servers au sein de l'écosystème SCRIPE.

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
> **Documentation Servers**
> 
> Référence architecturale et manuel opérationnel complet pour servers au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

