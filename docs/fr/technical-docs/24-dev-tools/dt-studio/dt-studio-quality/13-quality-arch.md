# Documentation Quality Arch

Référence architecturale et manuel opérationnel complet pour qualityArch au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour qualityArch, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Ast]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Heat]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Rules"])
    node2(["Nœud Parser"])
    node3{{"Nœud Gate"}}
    node4(["Nœud Report"])
    node1 -->|"Transition Lint"| node2
    node2 -->|"Transition Enforce"| node3
    node3 -->|"Transition Map"| node4
```

## Documentation Quality Arch

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Clean Architecture Rule Visualizer | Inspect Grid | 5 Invariants | Enforces 4-layer dependency model: Domain -> App -> Infra -> WebAPI |
| Roslyn / Oxlint Diagnostics List | Click Violation | 0 Errors | Displays prohibited imports, direct DbContext queries, and unhandled throws |
| Architectural Health Gauge | Circular Meter | 100% Score | Real-time health metric calculated from code complexity and rule compliance |
| Auto-Fix All Violations CTA | Click Button | Automated | Applies automatic code refactoring to resolve formatting and namespace rules |

### Documentation Quality Arch

### Step 1: Documentation Quality Arch

Référence architecturale et manuel opérationnel complet pour qualityArch au sein de l'écosystème SCRIPE.

<!-- Step 1: Validate Clean Architecture -->
```bash
scripe arch-check
```

### Step 2: Documentation Quality Arch

Référence architecturale et manuel opérationnel complet pour qualityArch au sein de l'écosystème SCRIPE.

<!-- Step 2: Run Monorepo Linter -->
```bash
scripe lint --fix
```

### Step 3: Documentation Quality Arch

Référence architecturale et manuel opérationnel complet pour qualityArch au sein de l'écosystème SCRIPE.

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
> **Documentation Quality Arch**
> 
> Référence architecturale et manuel opérationnel complet pour qualityArch au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

