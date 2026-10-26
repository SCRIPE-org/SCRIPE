# توثيق Database

مرجع معماري ودليل تشغيلي شامل لـ database ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ database، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
محرك SCRIPE: تم التنفيذ بنجاح لـ [Mig]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Seed]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

```mermaid
graph TD
    node1(["عقدة Ui"])
    node2(["عقدة Ef"])
    node3{{"عقدة Pg"}}
    node4(["عقدة SqlServer"])
    node1 -->|"انتقال Plan"| node2
    node2 -->|"انتقال Migrate"| node3
    node3 -->|"انتقال Plan"| node4
```

## توثيق Database

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Provider Selector | Toggle PG / MSSQL / Oracle | PostgreSQL | Switches target EF Core database engine and schema dialect |
| Migration Stepper Timeline | Scroll / Inspect | Chronological | Displays historical migrations with status (Applied green / Pending yellow) |
| Add Migration CTA | Click Button | Modal Open | Prompts for PascalCase migration name and runs dotnet ef migrations add |
| Update Database Button | Click 'Update Database' | Safety Armed | Executes scripe db update applying pending migrations with zero-downtime |
| Run Seeders Drawer | Click 'Seed Data' | Drawer Open | Triggers production system seeders, dev sample data seeders, or reset seeders |
| Backup / Restore Modal | Click 'Backup Manager' | Modal Open | Creates compressed SQL dump archive or restores snapshot with one click |

### توثيق Database

### Step 1: توثيق Database

مرجع معماري ودليل تشغيلي شامل لـ database ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 1: Scaffold Migration -->
```bash
scripe db add-migration AddInvoiceLineItems -m Billing
```

### Step 2: توثيق Database

مرجع معماري ودليل تشغيلي شامل لـ database ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 2: Apply Pending Migration -->
```bash
scripe db update -m Billing --no-build
```

### Step 3: توثيق Database

مرجع معماري ودليل تشغيلي شامل لـ database ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 3: Seed Development Fixtures -->
```bash
scripe db seed --dev -m Billing
```

<!-- Domain/Entities/DATABASESample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.DATABASE.Domain.Entities;

public class SampleDatabaseEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **توثيق Database**
> 
> مرجع معماري ودليل تشغيلي شامل لـ database ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

