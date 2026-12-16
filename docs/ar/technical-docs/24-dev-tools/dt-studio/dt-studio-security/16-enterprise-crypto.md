# توثيق Enterprise Crypto

مرجع معماري ودليل تشغيلي شامل لـ enterpriseCrypto ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ enterpriseCrypto، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
محرك SCRIPE: تم التنفيذ بنجاح لـ [Keystore]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Rotate]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

```mermaid
graph TD
    node1(["عقدة Master"])
    node2(["عقدة Kek"])
    node3{{"عقدة Dek"}}
    node4(["عقدة Fields"])
    node1 -->|"انتقال WrapKek"| node2
    node2 -->|"انتقال WrapDek"| node3
    node3 -->|"انتقال Encrypt"| node4
```

## توثيق Enterprise Crypto

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Keyring Table | Inspect Rows | Active / Retiring | Lists Key Encryption Keys (KEK) with creation date, status, and algorithm |
| Encrypted Fields Catalog | Inspect Table | 12 Fields | Identifies all entity columns protected by [EncryptedField] attribute |
| Rotate Keyring CTA | Click Button | Safety Modal | Generates new active KEK and moves current key to retiring state with zero downtime |
| Background Re-encryption Progress | Live Progress Bar | 100% Rewrapped | Tracks asynchronous background worker re-encrypting ciphertext with new key |

### توثيق Enterprise Crypto

### Step 1: توثيق Enterprise Crypto

مرجع معماري ودليل تشغيلي شامل لـ enterpriseCrypto ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 1: Rotate Platform Keyring -->
```bash
scripe crypto rotate --platform
```

### Step 2: توثيق Enterprise Crypto

مرجع معماري ودليل تشغيلي شامل لـ enterpriseCrypto ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 2: Rewrap Field Ciphertexts -->
```bash
scripe crypto rewrap --batch 500
```

### Step 3: توثيق Enterprise Crypto

مرجع معماري ودليل تشغيلي شامل لـ enterpriseCrypto ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 3: Verify Magic Frame v2 Integrity -->
```bash
scripe crypto verify
```

<!-- Domain/Entities/ENTERPRISECRYPTOSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.ENTERPRISECRYPTO.Domain.Entities;

public class SampleEnterpriseCryptoEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **توثيق Enterprise Crypto**
> 
> مرجع معماري ودليل تشغيلي شامل لـ enterpriseCrypto ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

