# Documentación de Quality Arch

Referencia arquitectónica y manual operativo completo para qualityArch dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para qualityArch, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Ast]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Heat]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Rules"])
    node2(["Nodo Parser"])
    node3{{"Nodo Gate"}}
    node4(["Nodo Report"])
    node1 -->|"Transición Lint"| node2
    node2 -->|"Transición Enforce"| node3
    node3 -->|"Transición Map"| node4
```

## Documentación de Quality Arch

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Clean Architecture Rule Visualizer | Inspect Grid | 5 Invariants | Enforces 4-layer dependency model: Domain -> App -> Infra -> WebAPI |
| Roslyn / Oxlint Diagnostics List | Click Violation | 0 Errors | Displays prohibited imports, direct DbContext queries, and unhandled throws |
| Architectural Health Gauge | Circular Meter | 100% Score | Real-time health metric calculated from code complexity and rule compliance |
| Auto-Fix All Violations CTA | Click Button | Automated | Applies automatic code refactoring to resolve formatting and namespace rules |

### Documentación de Quality Arch

### Step 1: Documentación de Quality Arch

Referencia arquitectónica y manual operativo completo para qualityArch dentro del ecosistema SCRIPE.

<!-- Step 1: Validate Clean Architecture -->
```bash
scripe arch-check
```

### Step 2: Documentación de Quality Arch

Referencia arquitectónica y manual operativo completo para qualityArch dentro del ecosistema SCRIPE.

<!-- Step 2: Run Monorepo Linter -->
```bash
scripe lint --fix
```

### Step 3: Documentación de Quality Arch

Referencia arquitectónica y manual operativo completo para qualityArch dentro del ecosistema SCRIPE.

<!-- Step 3: Verify Code Formatting -->
```bash
scripe format --check
```

<!-- Domain/Entities/QUALITYARCHSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.QUALITYARCH.Domain.Entities;

public class SampleQualityArchEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentación de Quality Arch**
> 
> Referencia arquitectónica y manual operativo completo para qualityArch dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

