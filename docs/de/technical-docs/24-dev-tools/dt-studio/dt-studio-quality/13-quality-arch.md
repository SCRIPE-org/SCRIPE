# Quality Arch Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für qualityArch im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für qualityArch mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Ast]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Heat]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Rules-Knoten"])
    node2(["Parser-Knoten"])
    node3{{"Gate-Knoten"}}
    node4(["Report-Knoten"])
    node1 -->|"Lint-Übergang"| node2
    node2 -->|"Enforce-Übergang"| node3
    node3 -->|"Map-Übergang"| node4
```

## Quality Arch Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Clean Architecture Rule Visualizer | Inspect Grid | 5 Invariants | Enforces 4-layer dependency model: Domain -> App -> Infra -> WebAPI |
| Roslyn / Oxlint Diagnostics List | Click Violation | 0 Errors | Displays prohibited imports, direct DbContext queries, and unhandled throws |
| Architectural Health Gauge | Circular Meter | 100% Score | Real-time health metric calculated from code complexity and rule compliance |
| Auto-Fix All Violations CTA | Click Button | Automated | Applies automatic code refactoring to resolve formatting and namespace rules |

### Quality Arch Dokumentation

### Step 1: Quality Arch Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für qualityArch im SCRIPE-Ökosystem.

<!-- Step 1: Validate Clean Architecture -->
```bash
scripe arch-check
```

### Step 2: Quality Arch Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für qualityArch im SCRIPE-Ökosystem.

<!-- Step 2: Run Monorepo Linter -->
```bash
scripe lint --fix
```

### Step 3: Quality Arch Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für qualityArch im SCRIPE-Ökosystem.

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
> **Quality Arch Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für qualityArch im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

