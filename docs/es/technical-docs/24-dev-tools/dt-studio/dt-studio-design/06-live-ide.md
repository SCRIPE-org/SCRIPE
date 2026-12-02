# Documentación de Live Ide

Referencia arquitectónica y manual operativo completo para liveIde dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para liveIde, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Preview]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Diff]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Canvas"])
    node2(["Nodo Ast"])
    node3{{"Nodo Monaco"}}
    node4(["Nodo Disk"])
    node1 -->|"Transición Transform"| node2
    node2 -->|"Transición Stream"| node3
    node3 -->|"Transición Persist"| node4
```

## Documentación de Live Ide

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Target Stack Filter Tabs | Click Full / BE / FE | Full Stack | Filters file tree to show all files, backend C# only, or frontend TypeScript only |
| Diff Mode Toggle | Click 'AST Diff' | Live Preview | Switches from full file rendering to side-by-side on-disk diff inspection |
| Fuzzy File Search Input | Ctrl + P / Focus Input | All Files | Filters file tree dynamically by typing file path substrings |
| Status Badge: + NEW | Visual Tag | Green | Indicates file does not exist on disk and will be newly scaffolded |
| Status Badge: MOD | Visual Tag | Yellow | Indicates existing file will be modified with new registrations or methods |
| Status Badge: ON DISK | Visual Tag | Neutral | Indicates file already exists on physical disk and is unmodified in this session |
| Mermaid ERD Toolbar (+, -, 100%, Reset) | Toolbar Buttons | Interactive | Allows zooming and panning across the visual entity-relationship diagram |
| Copy Mermaid Markdown | Click Copy Button | Copies to Clipboard | Copies raw Mermaid markdown block for immediate pasting into PRs or docs |

### Documentación de Live Ide

### Step 1: Documentación de Live Ide

Referencia arquitectónica y manual operativo completo para liveIde dentro del ecosistema SCRIPE.

<!-- Step 1: Filter File Tree -->
```bash
Select Target Stack: Backend Only
```

### Step 2: Documentación de Live Ide

Referencia arquitectónica y manual operativo completo para liveIde dentro del ecosistema SCRIPE.

<!-- Step 2: Jump to Entity Configuration -->
```bash
Press Ctrl+P and type 'Config'
```

### Step 3: Documentación de Live Ide

Referencia arquitectónica y manual operativo completo para liveIde dentro del ecosistema SCRIPE.

<!-- Step 3: Inspect In-Memory Diff -->
```bash
Toggle AST Diff Mode
```

### Step 4: Documentación de Live Ide

Referencia arquitectónica y manual operativo completo para liveIde dentro del ecosistema SCRIPE.

<!-- Step 4: Review Visual Relational Map -->
```bash
Click 'View ERD' Modal
```

<!-- Domain/Entities/LIVEIDESample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.LIVEIDE.Domain.Entities;

public class SampleLiveIdeEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentación de Live Ide**
> 
> Referencia arquitectónica y manual operativo completo para liveIde dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

