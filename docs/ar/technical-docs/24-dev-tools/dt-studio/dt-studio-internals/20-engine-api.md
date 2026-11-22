# توثيق Engine Api

مرجع معماري ودليل تشغيلي شامل لـ engineApi ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ engineApi، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
محرك SCRIPE: تم التنفيذ بنجاح لـ [Rest]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Ws]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

```mermaid
graph TD
    node1(["عقدة Client"])
    node2(["عقدة Rest"])
    node3{{"عقدة Ws"}}
    node4(["عقدة Dispatcher"])
    node1 -->|"انتقال Http"| node2
    node2 -->|"انتقال Bidirectional"| node3
    node3 -->|"انتقال Handle"| node4
```

## توثيق Engine Api

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| REST API Endpoints Table | Inspect Specs | GET/POST/PUT | Documents /api/workspace, /api/scaffold, /api/diff, and /api/process |
| WebSocket JSON-RPC 2.0 Bus | Inspect Protocol | ws://:4201/rpc | Details real-time terminal streaming, process exits, and file change events |
| X-Studio-Token Security Header | Inspect Header | Single-Use Secret | Secures local daemon communication against unauthorized browser requests |
| Virtual Filesystem Sandbox | Inspect Layer | In-Memory AST | Documents the in-memory compiler isolating changes until explicit user apply |

### توثيق Engine Api

### Step 1: توثيق Engine Api

مرجع معماري ودليل تشغيلي شامل لـ engineApi ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 1: Query Workspace State -->
```bash
curl http://localhost:4201/api/workspace
```

### Step 2: توثيق Engine Api

مرجع معماري ودليل تشغيلي شامل لـ engineApi ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 2: Connect WebSocket RPC -->
```bash
wscat -c ws://localhost:4201/rpc
```

### Step 3: توثيق Engine Api

مرجع معماري ودليل تشغيلي شامل لـ engineApi ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 3: Compute AST Diff -->
```bash
curl -X POST http://localhost:4201/api/diff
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
> **توثيق Engine Api**
> 
> مرجع معماري ودليل تشغيلي شامل لـ engineApi ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

