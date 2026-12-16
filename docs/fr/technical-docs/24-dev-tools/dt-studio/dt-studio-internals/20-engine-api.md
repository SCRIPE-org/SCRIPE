# Documentation Engine Api

Référence architecturale et manuel opérationnel complet pour engineApi au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour engineApi, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Rest]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Ws]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Client"])
    node2(["Nœud Rest"])
    node3{{"Nœud Ws"}}
    node4(["Nœud Dispatcher"])
    node1 -->|"Transition Http"| node2
    node2 -->|"Transition Bidirectional"| node3
    node3 -->|"Transition Handle"| node4
```

## Documentation Engine Api

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| 17 DI Controllers (182 Routes) | Inspect Specs | GET/POST/PUT/DELETE | Documents /api/modules, /api/codegen, /api/catalog, /api/astraflow, /api/database, /api/docs, and /api/diagnostics |
| Socket.io Command Streamer | Inspect Protocol | ws://127.0.0.1:4201 | Streams real-time command:output, command:complete, command:error, and health:update events |
| Bearer Engine Token Auth | Inspect Header | .studio/token | Authorization: Bearer <token> via Next.js /api/token loopback guard on all 181 non-health endpoints |
| @scripe/codegen Live Engine | Inspect Layer | Zero-I/O SSOT | Renders BlueprintV1 files and Mermaid ERDs identically in browser and Node.js before disk apply |

### Documentation Engine Api

### Step 1: Documentation Engine Api

Référence architecturale et manuel opérationnel complet pour engineApi au sein de l'écosystème SCRIPE.

<!-- Step 1: Query Modules State -->
```bash
curl -H "Authorization: Bearer $STUDIO_TOKEN" http://127.0.0.1:4201/api/modules
```

### Step 2: Documentation Engine Api

Référence architecturale et manuel opérationnel complet pour engineApi au sein de l'écosystème SCRIPE.

<!-- Step 2: Connect Studio UI & Socket.io -->
```bash
scripe studio --dev --port 4200 --engine-port 4201
```

### Step 3: Documentation Engine Api

Référence architecturale et manuel opérationnel complet pour engineApi au sein de l'écosystème SCRIPE.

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
> **Documentation Engine Api**
> 
> Référence architecturale et manuel opérationnel complet pour engineApi au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

