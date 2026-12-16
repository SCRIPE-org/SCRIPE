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
| 17 DI Controllers (182 Routes) | Inspect Specs | GET/POST/PUT/DELETE | Documents /api/modules, /api/codegen, /api/catalog, /api/astraflow, /api/database, /api/docs, and /api/diagnostics |
| Socket.io Command Streamer | Inspect Protocol | ws://127.0.0.1:4201 | Streams real-time command:output, command:complete, command:error, and health:update events |
| Bearer Engine Token Auth | Inspect Header | .studio/token | Authorization: Bearer <token> via Next.js /api/token loopback guard on all 181 non-health endpoints |
| @scripe/codegen Live Engine | Inspect Layer | Zero-I/O SSOT | Renders BlueprintV1 files and Mermaid ERDs identically in browser and Node.js before disk apply |

### توثيق Engine Api

### Step 1: توثيق Engine Api

مرجع معماري ودليل تشغيلي شامل لـ engineApi ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 1: Query Modules State -->
```bash
curl -H "Authorization: Bearer $STUDIO_TOKEN" http://127.0.0.1:4201/api/modules
```

### Step 2: توثيق Engine Api

مرجع معماري ودليل تشغيلي شامل لـ engineApi ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 2: Connect Studio UI & Socket.io -->
```bash
scripe studio --dev --port 4200 --engine-port 4201
```

### Step 3: توثيق Engine Api

مرجع معماري ودليل تشغيلي شامل لـ engineApi ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 3: Preview @scripe/codegen Blueprint -->
```bash
curl -X POST -H "Authorization: Bearer $STUDIO_TOKEN" -H "Content-Type: application/json" http://127.0.0.1:4201/api/codegen/preview -d '{}'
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

