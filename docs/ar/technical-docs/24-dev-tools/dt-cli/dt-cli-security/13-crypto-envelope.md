# توثيق Crypto Envelope

مرجع معماري ودليل تشغيلي شامل لـ cryptoEnvelope ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ cryptoEnvelope، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    kek["عقدة Kek"]
    dek{{"عقدة Dek"}}
    data(["عقدة Data"])
    cipher(["عقدة Cipher"])
    kek -->|"انتقال Wrap"| dek
    dek -->|"انتقال Encrypt"| data
    data -->|"انتقال Persist"| cipher
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Key Hierarchy

```bash
$ scripe crypto status
محرك SCRIPE: تم التنفيذ بنجاح لـ [Status]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Rotate KEK

```bash
$ scripe crypto rotate --kek --dry-run
محرك SCRIPE: تم التنفيذ بنجاح لـ [Rotate]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Rewrap DEKs

```bash
$ scripe crypto rewrap --all-tenants --batch 500
محرك SCRIPE: تم التنفيذ بنجاح لـ [Rewrap]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Integrity Audit

```bash
$ scripe crypto verify --tamper-check
محرك SCRIPE: تم التنفيذ بنجاح لـ [Verify]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Crypto Envelope

### أمر CryptoStatus

تنفيذ الأمر المؤسسي CryptoStatus مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe crypto status [--tenant <id>] [--json]

# Real-world usage:
$ scripe crypto status
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --tenant <id> | guid | - | Inspect encryption keys associated with a specific tenant boundary |
| --json | boolean | false | Print key versions, creation timestamps, and rotation horizons as JSON |

### أمر CryptoRotate

تنفيذ الأمر المؤسسي CryptoRotate مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe crypto rotate [--kek] [--dek] [--tenant <id>] [--dry-run]

# Real-world usage:
$ scripe crypto rotate --kek
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --kek | boolean | false | Rotate Master Key Encryption Key (KEK) and archive preceding version |
| --dek | boolean | false | Generate fresh Data Encryption Keys (DEK) for active tenant scopes |
| --tenant <id> | guid | - | Scope rotation to a specific tenant workspace |
| --dry-run | boolean | false | Simulate key rotation without altering keystore records |

### أمر CryptoRewrap

تنفيذ الأمر المؤسسي CryptoRewrap مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe crypto rewrap [--all-tenants] [--batch <size>] [--concurrency <n>]

# Real-world usage:
$ scripe crypto rewrap --all-tenants --batch 500
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --all-tenants | boolean | true | Rewrap DEKs across all active tenant databases |
| --batch <size> | integer | 250 | Transaction chunk size for rewrapping ciphertext entries |
| --concurrency <n> | integer | 4 | Parallel worker thread count for high-volume keystores |

### أمر CryptoVerify

تنفيذ الأمر المؤسسي CryptoVerify مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe crypto verify [--tamper-check] [--tenant <id>]

# Real-world usage:
$ scripe crypto verify --tamper-check
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --tamper-check | boolean | true | Validate HMAC signatures and cryptographic integrity of stored envelopes |
| --tenant <id> | guid | - | Scope cryptographic audit to single tenant record store |

### أمر CryptoRevoke

تنفيذ الأمر المؤسسي CryptoRevoke مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe crypto revoke <keyId> --reason <reason> [--confirm]

# Real-world usage:
$ scripe crypto revoke key-7f91a --reason "Key compromised" --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <keyId> | string (required) | - | Cryptographic key identifier targeted for permanent de-activation |
| --reason <reason> | string (required) | - | Audit justification record logged into platform audit ledger |
| --confirm | boolean | false | Bypass interactive terminal confirmation safeguards |

### أمر CryptoAll

تنفيذ الأمر المؤسسي CryptoAll مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe crypto all [--report-file <path>]

# Real-world usage:
$ scripe crypto all --report-file ./audit/crypto-report.json
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --report-file <path> | string (filepath) | - | Export full cryptographic posture assessment to file |

> [!NOTE]
> **توثيق Crypto Envelope**
> 
> مرجع معماري ودليل تشغيلي شامل لـ cryptoEnvelope ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

