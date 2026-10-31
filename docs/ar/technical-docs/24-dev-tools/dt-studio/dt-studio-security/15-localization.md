# توثيق Localization

مرجع معماري ودليل تشغيلي شامل لـ localization ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ localization، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
محرك SCRIPE: تم التنفيذ بنجاح لـ [Matrix]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Editor]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

```mermaid
graph TD
    node1(["عقدة Locales"])
    node2(["عقدة En"])
    node3{{"عقدة Editor"}}
    node4(["عقدة Parity"])
    node1 -->|"انتقال Seed"| node2
    node2 -->|"انتقال Sync"| node3
    node3 -->|"انتقال Validate"| node4
```

## توثيق Localization

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| 7-Language Parity Matrix | Inspect Grid | 100% Complete | Tracks translation parity across EN, AR, DE, ES, FR, RU, and ZH |
| Untranslated / Missing Filter | Click Filter | 0 Missing | Isolates keys present in English but missing in target language catalogs |
| Sync Locales One-Click Button | Click Button | Automated | Auto-scaffolds missing key templates across all 7 language files |
| RTL / LTR Live Preview Switcher | Click Toggle | LTR (English) | Renders UI components in Right-to-Left Arabic mode to verify layout integrity |

### توثيق Localization

### Step 1: توثيق Localization

مرجع معماري ودليل تشغيلي شامل لـ localization ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 1: Audit Translation Parity -->
```bash
scripe validate-locales
```

### Step 2: توثيق Localization

مرجع معماري ودليل تشغيلي شامل لـ localization ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 2: Sync Module Translations -->
```bash
scripe locale sync ar -m Billing
```

### Step 3: توثيق Localization

مرجع معماري ودليل تشغيلي شامل لـ localization ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 3: Scaffold New Language -->
```bash
scripe locale add es -m Billing
```

<!-- Domain/Entities/LOCALIZATIONSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.LOCALIZATION.Domain.Entities;

public class SampleLocalizationEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **توثيق Localization**
> 
> مرجع معماري ودليل تشغيلي شامل لـ localization ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

