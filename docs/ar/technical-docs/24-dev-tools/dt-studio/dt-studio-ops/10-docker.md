# توثيق Docker

مرجع معماري ودليل تشغيلي شامل لـ docker ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ docker، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
محرك SCRIPE: تم التنفيذ بنجاح لـ [Topology]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Volumes]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

```mermaid
graph TD
    node1(["عقدة Studio"])
    node2(["عقدة Socket"])
    node3{{"عقدة Compose"}}
    node4(["عقدة Swarm"])
    node1 -->|"انتقال Api"| node2
    node2 -->|"انتقال Deploy"| node3
    node3 -->|"انتقال Orch"| node4
```

## توثيق Docker

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Docker Compose Grid | Inspect Cards | 6 Containers | Displays api, frontend, postgres, redis, seq, and mailhog services |
| Container State Pill | Hover Tooltip | Green (Up) | Shows container status, CPU percentage, memory consumption, and restart count |
| Port Bindings Matrix | Inspect Cell | 5432:5432, 6379:6379 | Displays exposed container ports mapped to localhost interfaces |
| Global Docker Up / Down | Click Toolbar CTA | Ready | Executes docker compose up -d or docker compose down with volume guards |
| Service Restart Action | Click Card Menu | Per Container | Restarts individual container without disrupting adjacent infrastructure |
| Live Log Stream Console | Click 'View Logs' | Streaming | Streams docker container logs with search filter, pause, and auto-scroll |

### توثيق Docker

### Step 1: توثيق Docker

مرجع معماري ودليل تشغيلي شامل لـ docker ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 1: Launch Infrastructure Containers -->
```bash
scripe docker up
```

### Step 2: توثيق Docker

مرجع معماري ودليل تشغيلي شامل لـ docker ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 2: Inspect Live API Logs -->
```bash
scripe docker logs backend
```

### Step 3: توثيق Docker

مرجع معماري ودليل تشغيلي شامل لـ docker ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 3: Cleanly Stop Environment -->
```bash
scripe docker down
```

<!-- Domain/Entities/DOCKERSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.DOCKER.Domain.Entities;

public class SampleDockerEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **توثيق Docker**
> 
> مرجع معماري ودليل تشغيلي شامل لـ docker ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

