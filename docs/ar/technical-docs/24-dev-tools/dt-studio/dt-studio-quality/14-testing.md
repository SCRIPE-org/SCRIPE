# توثيق Testing

مرجع معماري ودليل تشغيلي شامل لـ testing ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ testing، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
محرك SCRIPE: تم التنفيذ بنجاح لـ [Run]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [E2e]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

```mermaid
graph TD
    node1(["عقدة Runner"])
    node2(["عقدة Vitest"])
    node3{{"عقدة Playwright"}}
    node4(["عقدة Coverage"])
    node1 -->|"انتقال Unit"| node2
    node2 -->|"انتقال E2e"| node3
    node3 -->|"انتقال Report"| node4
```

## توثيق Testing

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Test Suite Tabs | Click Suite Tab | All Tests (14) | Filters test runner by Unit Tests, Integration Tests, Vitest, or Playwright E2E |
| Run All Tests CTA | Click Button / Hotkey | Armed | Executes entire monorepo test suite with live terminal progress stream |
| Watch Mode Toggle | Click Switch | Disabled | Re-runs relevant test files automatically when saving code changes |
| Coverage Percentage Bars | Inspect Bar | 88.4% Line | Displays Line, Branch, and Method code coverage metrics per module |
| Failed Test Diagnostics Drawer | Click Error | Stack Trace | Opens detailed failure assertion with clickable file links directly to source |

### توثيق Testing

### Step 1: توثيق Testing

مرجع معماري ودليل تشغيلي شامل لـ testing ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 1: Run xUnit Backend Tests -->
```bash
scripe test backend
```

### Step 2: توثيق Testing

مرجع معماري ودليل تشغيلي شامل لـ testing ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 2: Run Vitest Frontend Tests -->
```bash
scripe test frontend
```

### Step 3: توثيق Testing

مرجع معماري ودليل تشغيلي شامل لـ testing ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 3: Run Playwright Browser E2E -->
```bash
scripe e2e --headed
```

<!-- Domain/Entities/TESTINGSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.TESTING.Domain.Entities;

public class SampleTestingEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **توثيق Testing**
> 
> مرجع معماري ودليل تشغيلي شامل لـ testing ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

