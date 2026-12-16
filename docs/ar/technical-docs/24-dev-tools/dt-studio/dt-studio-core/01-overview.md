# توثيق Overview

مرجع معماري ودليل تشغيلي شامل لـ overview ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ overview، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
محرك SCRIPE: تم التنفيذ بنجاح لـ [Start]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Daemon]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

```mermaid
graph TD
    node1(["عقدة Ui"])
    node2(["عقدة Ipc"])
    node3{{"عقدة Engine"}}
    node4(["عقدة Monorepo"])
    node1 -->|"انتقال Ws"| node2
    node2 -->|"انتقال Rpc"| node3
    node3 -->|"انتقال Fs"| node4
```

## توثيق Overview

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Global Command Palette | Ctrl + K / Cmd + K | Hidden | Fuzzy search across 88 static commands, generators, blueprints, and dynamic workspace modules |
| Live IDE File Search | Ctrl + P / Cmd + P | Focused | Filters AST preview file tree by relative path with nearest substring matching |
| Target Stack Tabs | Tab Click (Full/BE/FE) | Full Stack | Filters file tree to show both, backend-only (.cs), or frontend-only (.ts/.tsx) |
| Mermaid ERD Modal | Click 'View ERD' | Closed | Opens interactive zoomable entity-relationship diagram with markdown copy button |
| Auto-Layout Canvas | Shift + L | Manual | Executes Dagre layout algorithm to organize entity nodes without overlapping edges |
| Apply Changes to Disk | Click 'Apply Changes' | Safety Guarded | Flushes sandboxed in-memory AST modifications to disk with automatic git staging |

### توثيق Overview

### Step 1: توثيق Overview

مرجع معماري ودليل تشغيلي شامل لـ overview ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 1: Launch Studio Daemon & UI -->
```bash
scripe studio --dev
```

### Step 2: توثيق Overview

مرجع معماري ودليل تشغيلي شامل لـ overview ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 2: Scaffold Initial Domain Module -->
```bash
scripe new-module Logistics --workspace logistics
```

### Step 3: توثيق Overview

مرجع معماري ودليل تشغيلي شامل لـ overview ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 3: Universal Quality Gate Verification -->
```bash
scripe check --quick
```

<!-- Domain/Entities/OVERVIEWSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.OVERVIEW.Domain.Entities;

public class SampleOverviewEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **توثيق Overview**
> 
> مرجع معماري ودليل تشغيلي شامل لـ overview ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

