# توثيق Quality Arch

مرجع معماري ودليل تشغيلي شامل لـ qualityArch ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ qualityArch، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
محرك SCRIPE: تم التنفيذ بنجاح لـ [Ast]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Heat]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

```mermaid
graph TD
    node1(["عقدة Rules"])
    node2(["عقدة Parser"])
    node3{{"عقدة Gate"}}
    node4(["عقدة Report"])
    node1 -->|"انتقال Lint"| node2
    node2 -->|"انتقال Enforce"| node3
    node3 -->|"انتقال Map"| node4
```

## توثيق Quality Arch

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Clean Architecture Rule Visualizer | Inspect Grid | 5 Invariants | Enforces 4-layer dependency model: Domain -> App -> Infra -> WebAPI |
| Roslyn / Oxlint Diagnostics List | Click Violation | 0 Errors | Displays prohibited imports, direct DbContext queries, and unhandled throws |
| Architectural Health Gauge | Circular Meter | 100% Score | Real-time health metric calculated from code complexity and rule compliance |
| Auto-Fix All Violations CTA | Click Button | Automated | Applies automatic code refactoring to resolve formatting and namespace rules |

### توثيق Quality Arch

### Step 1: توثيق Quality Arch

مرجع معماري ودليل تشغيلي شامل لـ qualityArch ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 1: Validate Clean Architecture -->
```bash
scripe arch-check
```

### Step 2: توثيق Quality Arch

مرجع معماري ودليل تشغيلي شامل لـ qualityArch ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 2: Run Monorepo Linter -->
```bash
scripe lint --fix
```

### Step 3: توثيق Quality Arch

مرجع معماري ودليل تشغيلي شامل لـ qualityArch ضمن بيئة منصة SCRIPE المتكاملة.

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
> **توثيق Quality Arch**
> 
> مرجع معماري ودليل تشغيلي شامل لـ qualityArch ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

