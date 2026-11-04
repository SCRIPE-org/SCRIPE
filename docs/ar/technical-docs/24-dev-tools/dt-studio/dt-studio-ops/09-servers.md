# توثيق Servers

مرجع معماري ودليل تشغيلي شامل لـ servers ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ servers، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
محرك SCRIPE: تم التنفيذ بنجاح لـ [Restart]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Super]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

```mermaid
graph TD
    node1(["عقدة Super"])
    node2(["عقدة Api"])
    node3{{"عقدة Web"}}
    node4(["عقدة Docs"])
    node1 -->|"انتقال Watch"| node2
    node2 -->|"انتقال Watch"| node3
    node3 -->|"انتقال Watch"| node4
```

## توثيق Servers

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Process Card: Backend API | Click Restart / Stop | Port 5001 (Running) | Controls dotnet watch process running ASP.NET Core API with hot-reload |
| Process Card: Frontend Portal | Click Restart / Stop | Port 3000 (Running) | Controls Next.js Turbopack development server with React Fast Refresh |
| Process Card: Docs Portal | Click Restart / Stop | Port 3002 (Running) | Controls Next.js documentation portal server |
| Process Card: Studio Engine | Click Restart | Port 4201 (Daemon) | Controls Node.js Studio RPC daemon and WebSocket terminal stream |
| Port Conflict Guard | Alert Banner | Automated | Detects rogue processes occupying required ports and offers one-click termination |
| Live Terminal Stream Tab | Click Tab | Console Output | Streams stdout and stderr logs for each process with pause and clear controls |

### توثيق Servers

### Step 1: توثيق Servers

مرجع معماري ودليل تشغيلي شامل لـ servers ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 1: Start Backend in Watch Mode -->
```bash
scripe dev backend
```

### Step 2: توثيق Servers

مرجع معماري ودليل تشغيلي شامل لـ servers ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 2: Start Frontend with Turbopack -->
```bash
scripe dev frontend
```

### Step 3: توثيق Servers

مرجع معماري ودليل تشغيلي شامل لـ servers ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 3: Launch Full Orchestrated Stack -->
```bash
scripe dev all
```

<!-- Domain/Entities/SERVERSSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.SERVERS.Domain.Entities;

public class SampleServersEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **توثيق Servers**
> 
> مرجع معماري ودليل تشغيلي شامل لـ servers ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

