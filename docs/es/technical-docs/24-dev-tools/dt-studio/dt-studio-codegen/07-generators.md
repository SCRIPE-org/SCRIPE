# Documentación de Generators

Referencia arquitectónica y manual operativo completo para generators dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para generators, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Catalog]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Evolve]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Wizard"])
    node2(["Nodo Templates"])
    node3{{"Nodo Generator"}}
    node4(["Nodo Artifacts"])
    node1 -->|"Transición Select"| node2
    node2 -->|"Transición Compile"| node3
    node3 -->|"Transición Emit"| node4
```

## Documentación de Generators

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Generator Catalog Grid | Click Card | 26 Catalog Generators | Split-screen live preview (/api/generators/catalog, /preview, /run) via @scripe/codegen across Backend, Frontend, and Quality |
| Interactive Wizard Form | Input Fields | Default Form | Provides field validation and auto-generates CLI command preview in real-time |
| CLI Command Mirror | Select / Copy | Read-Only Preview | Displays the exact scripe command that will execute for complete auditability |
| Dry-Run Safety Toggle | Click Switch | Enabled | Runs generator in virtual AST memory to inspect preview before committing to disk |
| Execute Generator CTA | Click Button | Armed | Executes generator via Studio Engine daemon and displays terminal output stream |

### Documentación de Generators

### Step 1: Documentación de Generators

Referencia arquitectónica y manual operativo completo para generators dentro del ecosistema SCRIPE.

<!-- Step 1: Pick Generator Template -->
```bash
Select 'CRUD Slice' Generator
```

### Step 2: Documentación de Generators

Referencia arquitectónica y manual operativo completo para generators dentro del ecosistema SCRIPE.

<!-- Step 2: Specify Domain Details -->
```bash
Fill Module: Venue, Entity: Court
```

### Step 3: Documentación de Generators

Referencia arquitectónica y manual operativo completo para generators dentro del ecosistema SCRIPE.

<!-- Step 3: Review In-Memory AST -->
```bash
Click 'Dry Run Preview'
```

<!-- Domain/Entities/GENERATORSSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.GENERATORS.Domain.Entities;

public class SampleGeneratorsEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentación de Generators**
> 
> Referencia arquitectónica y manual operativo completo para generators dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

