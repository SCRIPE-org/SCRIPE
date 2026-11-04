# توثيق Term Palette

مرجع معماري ودليل تشغيلي شامل لـ termPalette ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ termPalette، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
محرك SCRIPE: تم التنفيذ بنجاح لـ [Palette]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Macro]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

```mermaid
graph TD
    node1(["عقدة Palette"])
    node2(["عقدة Hotkey"])
    node3{{"عقدة Fuzzy"}}
    node4(["عقدة Exec"])
    node1 -->|"انتقال Trigger"| node2
    node2 -->|"انتقال Search"| node3
    node3 -->|"انتقال Dispatch"| node4
```

## توثيق Term Palette

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Command Palette Input | Ctrl + K / Cmd + K | Fuzzy Search | Instant fuzzy search across all studio views, generators, and CLI tools |
| Terminal Session Tabs | Click Tab (+ / -) | Shell 1 | Multiple concurrent shell sessions running directly within the studio interface |
| Command History Buffer | Up / Down Arrow | History Stack | Quickly recalls previously executed commands with parameter arguments |
| Quick Action Macros | Click Button | Pre-Configured | One-click macros for 'Rebuild Monorepo', 'Sync Locales', or 'Clear Cache' |

### توثيق Term Palette

### Step 1: توثيق Term Palette

مرجع معماري ودليل تشغيلي شامل لـ termPalette ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 1: Open Command Palette -->
```bash
Press Ctrl+K
```

### Step 2: توثيق Term Palette

مرجع معماري ودليل تشغيلي شامل لـ termPalette ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 2: Filter Actions -->
```bash
Type 'Generate Feature'
```

### Step 3: توثيق Term Palette

مرجع معماري ودليل تشغيلي شامل لـ termPalette ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 3: Execute Selected Command -->
```bash
Press Enter
```

<!-- Domain/Entities/TERMPALETTESample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.TERMPALETTE.Domain.Entities;

public class SampleTermPaletteEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **توثيق Term Palette**
> 
> مرجع معماري ودليل تشغيلي شامل لـ termPalette ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

