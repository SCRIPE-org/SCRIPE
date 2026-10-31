# توثيق Tenant Mgmt

مرجع معماري ودليل تشغيلي شامل لـ tenantMgmt ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ tenantMgmt، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    req(["عقدة Req"])
    gate{{"عقدة Gate"}}
    filter(["عقدة Filter"])
    db(["عقدة Db"])
    req -->|"انتقال Resolve"| gate
    gate -->|"انتقال Scope"| filter
    filter -->|"انتقال Isolate"| db
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### List Tenants

```bash
$ scripe tenant list --active
محرك SCRIPE: تم التنفيذ بنجاح لـ [List]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Verify Isolation

```bash
$ scripe tenant verify --all --leak-check
محرك SCRIPE: تم التنفيذ بنجاح لـ [Verify]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Clone Tenant

```bash
$ scripe tenant clone 8a1e-4bf2 --target staging-demo
محرك SCRIPE: تم التنفيذ بنجاح لـ [Clone]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### GDPR DSR Export

```bash
$ scripe tenant export 8a1e-4bf2 --format zip
محرك SCRIPE: تم التنفيذ بنجاح لـ [Export]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Tenant Mgmt

### أمر TenantList

تنفيذ الأمر المؤسسي TenantList مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe tenant list [--active] [--status <status>] [--json]

# Real-world usage:
$ scripe tenant list --active
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --active | boolean | false | Filter output to currently active, non-suspended tenant accounts |
| --status <status> | string | all | Filter by tenant subscription lifecycle: trial, active, grace, suspended |
| --json | boolean | false | Format tenant metadata and resource allocation stats as JSON |

### أمر TenantVerify

تنفيذ الأمر المؤسسي TenantVerify مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe tenant verify [id] [--all] [--leak-check] [--strict]

# Real-world usage:
$ scripe tenant verify --all --leak-check
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [id] | guid | - | Specific tenant ID to verify against cross-tenant isolation predicates |
| --all | boolean | false | Execute cross-tenant leakage matrix check across all tenant databases |
| --leak-check | boolean | true | Inject foreign keys and verify that DbContext query filters block access |
| --strict | boolean | false | Halt build pipeline if any entity query misses HasQueryFilter(TenantId) |

### أمر TenantClone

تنفيذ الأمر المؤسسي TenantClone مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe tenant clone <sourceId> --target <newIdentifier> [--anonymize]

# Real-world usage:
$ scripe tenant clone 8a1e-4bf2 --target staging-demo --anonymize
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <sourceId> | guid (required) | - | Source tenant identifier to clone data from |
| --target <name> | string (required) | - | Identifier name for newly created destination tenant workspace |
| --anonymize | boolean | false | Scramble PII data (names, emails, phone numbers) during copy pass |

### أمر TenantExport

تنفيذ الأمر المؤسسي TenantExport مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe tenant export <id> [--format json|zip] [--out <path>]

# Real-world usage:
$ scripe tenant export 8a1e-4bf2 --format zip --out ./dsr-exports
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <id> | guid (required) | - | Tenant ID to package for GDPR/CCPA data portability compliance |
| --format <fmt> | json | zip | zip | Package format: raw JSON stream or compressed archive |
| --out <path> | string (filepath) | ./exports | Destination folder for exported data archives |

> [!NOTE]
> **توثيق Tenant Mgmt**
> 
> مرجع معماري ودليل تشغيلي شامل لـ tenantMgmt ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

