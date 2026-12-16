# Quality Arch

Run oxlint, Roslynator, CSharpier, oxfmt, full check gates, and the 99-rule Architecture Compliance Auditor with DOCX/HTML export.

Deep architectural dive and developer guide for qualityArch, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Ast]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Heat]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Rules Node"])
    node2(["Parser Node"])
    node3{{"Gate Node"}}
    node4(["Report Node"])
    node1 -->|"Lint Transition"| node2
    node2 -->|"Enforce Transition"| node3
    node3 -->|"Map Transition"| node4
```

## Quality Arch

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Clean Architecture Rule Visualizer | Inspect Grid | 5 Invariants | Enforces 4-layer dependency model: Domain -> App -> Infra -> WebAPI |
| Roslyn / Oxlint Diagnostics List | Click Violation | 0 Errors | Displays prohibited imports, direct DbContext queries, and unhandled throws |
| Architectural Health Gauge | Circular Meter | 100% Score | Real-time health metric calculated from code complexity and rule compliance |
| Auto-Fix All Violations CTA | Click Button | Automated | Applies automatic code refactoring to resolve formatting and namespace rules |

### Quality Arch

### Step 1: Quality Arch

Run oxlint, Roslynator, CSharpier, oxfmt, full check gates, and the 99-rule Architecture Compliance Auditor with DOCX/HTML export.

<!-- Step 1: Validate Clean Architecture -->
```bash
scripe arch-check
```

### Step 2: Quality Arch

Run oxlint, Roslynator, CSharpier, oxfmt, full check gates, and the 99-rule Architecture Compliance Auditor with DOCX/HTML export.

<!-- Step 2: Run Monorepo Linter -->
```bash
scripe lint --fix
```

### Step 3: Quality Arch

Run oxlint, Roslynator, CSharpier, oxfmt, full check gates, and the 99-rule Architecture Compliance Auditor with DOCX/HTML export.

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
> **Quality Arch**
> 
> Run oxlint, Roslynator, CSharpier, oxfmt, full check gates, and the 99-rule Architecture Compliance Auditor with DOCX/HTML export.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

