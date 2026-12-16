# Documentación de Engine Api

Referencia arquitectónica y manual operativo completo para engineApi dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para engineApi, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Rest]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Ws]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Client"])
    node2(["Nodo Rest"])
    node3{{"Nodo Ws"}}
    node4(["Nodo Dispatcher"])
    node1 -->|"Transición Http"| node2
    node2 -->|"Transición Bidirectional"| node3
    node3 -->|"Transición Handle"| node4
```

## Documentación de Engine Api

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| 17 DI Controllers (182 Routes) | Inspect Specs | GET/POST/PUT/DELETE | Documents /api/modules, /api/codegen, /api/catalog, /api/astraflow, /api/database, /api/docs, and /api/diagnostics |
| Socket.io Command Streamer | Inspect Protocol | ws://127.0.0.1:4201 | Streams real-time command:output, command:complete, command:error, and health:update events |
| Bearer Engine Token Auth | Inspect Header | .studio/token | Authorization: Bearer <token> via Next.js /api/token loopback guard on all 181 non-health endpoints |
| @scripe/codegen Live Engine | Inspect Layer | Zero-I/O SSOT | Renders BlueprintV1 files and Mermaid ERDs identically in browser and Node.js before disk apply |

### Documentación de Engine Api

### Step 1: Documentación de Engine Api

Referencia arquitectónica y manual operativo completo para engineApi dentro del ecosistema SCRIPE.

<!-- Step 1: Query Modules State -->
```bash
curl -H "Authorization: Bearer $STUDIO_TOKEN" http://127.0.0.1:4201/api/modules
```

### Step 2: Documentación de Engine Api

Referencia arquitectónica y manual operativo completo para engineApi dentro del ecosistema SCRIPE.

<!-- Step 2: Connect Studio UI & Socket.io -->
```bash
scripe studio --dev --port 4200 --engine-port 4201
```

### Step 3: Documentación de Engine Api

Referencia arquitectónica y manual operativo completo para engineApi dentro del ecosistema SCRIPE.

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
> **Documentación de Engine Api**
> 
> Referencia arquitectónica y manual operativo completo para engineApi dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

