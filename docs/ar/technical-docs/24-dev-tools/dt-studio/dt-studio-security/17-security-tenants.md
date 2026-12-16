# توثيق Sec Tenants

مرجع معماري ودليل تشغيلي شامل لـ secTenants ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ secTenants، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
محرك SCRIPE: تم التنفيذ بنجاح لـ [Isolation]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Pbac]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

```mermaid
graph TD
    node1(["عقدة Tenant"])
    node2(["عقدة Roles"])
    node3{{"عقدة Perms"}}
    node4(["عقدة QueryFilter"])
    node1 -->|"انتقال Bind"| node2
    node2 -->|"انتقال Authorize"| node3
    node3 -->|"انتقال Enforce"| node4
```

## توثيق Sec Tenants

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Multi-Tenant Schema Inspector | Inspect Tree | Dedicated Schemas | Displays physical schema separation per module (identity, billing, venue) |
| Tenant Quota Gauges | Inspect Meters | Tier: Enterprise | Visualizes active user counts, storage capacity, and rate limit consumption |
| PBAC Permission Matrix Editor | Toggle Checkbox | Role Mappings | Maps granular permissions (e.g. CanCreateInvoice) to roles in real-time |
| RLS Query Simulator | Run Query Test | Verified | Simulates tenant queries ensuring WHERE TenantId = @TenantId is injected |

### توثيق Sec Tenants

### Step 1: توثيق Sec Tenants

مرجع معماري ودليل تشغيلي شامل لـ secTenants ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 1: List Provisioned Tenants -->
```bash
scripe tenant list --json
```

### Step 2: توثيق Sec Tenants

مرجع معماري ودليل تشغيلي شامل لـ secTenants ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 2: Verify Tenant Isolation & Filters -->
```bash
scripe tenant verify --strict
```

### Step 3: توثيق Sec Tenants

مرجع معماري ودليل تشغيلي شامل لـ secTenants ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 3: Verify Multi-DB RLS & PBAC Permissions -->
```bash
scripe db rls verify --all && scripe permissions audit
```

<!-- Domain/Entities/SECTENANTSSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.SECTENANTS.Domain.Entities;

public class SampleSecTenantsEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **توثيق Sec Tenants**
> 
> مرجع معماري ودليل تشغيلي شامل لـ secTenants ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

