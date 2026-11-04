# توثيق Sec Audit

مرجع معماري ودليل تشغيلي شامل لـ secAudit ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ secAudit، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    source(["عقدة Source"])
    ast{{"عقدة Ast"}}
    trivy(["عقدة Trivy"])
    gate(["عقدة Gate"])
    source -->|"انتقال Scan"| ast
    ast -->|"انتقال DepScan"| trivy
    trivy -->|"انتقال Validate"| gate
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Security Scan

```bash
$ scripe audit --strict
محرك SCRIPE: تم التنفيذ بنجاح لـ [Audit]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Generate Keys

```bash
$ scripe secrets generate --length 64
محرك SCRIPE: تم التنفيذ بنجاح لـ [Secrets]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Secret Scan

```bash
$ scripe secret-scan --deep
محرك SCRIPE: تم التنفيذ بنجاح لـ [Scan]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Permissions Map

```bash
$ scripe permissions audit --unused
محرك SCRIPE: تم التنفيذ بنجاح لـ [Perm]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Sec Audit

### أمر SecretsGen

تنفيذ الأمر المؤسسي SecretsGen مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe secrets generate [--length <n>] [--format hex|base64] [--env-file <path>]

# Real-world usage:
$ scripe secrets generate --length 32 --format base64
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --length <n> | integer | 32 | Entropy bit-length for cryptographically secure random bytes |
| --format <fmt> | hex | base64 | hex | Output encoding format for generated secret tokens |
| --env-file <path> | string (filepath) | - | Automatically inject generated keys into specified .env file |

### أمر Audit

تنفيذ الأمر المؤسسي Audit مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe audit [frontend|backend] [--fix] [--json] [--strict]

# Real-world usage:
$ scripe audit --strict
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | all | all | Subsystem targeted for CVE vulnerability audit |
| --fix | boolean | false | Automatically update dependencies to non-vulnerable semantic versions |
| --json | boolean | false | Output vulnerabilities and CVSS scores as structured JSON |
| --strict | boolean | false | Fail immediately with exit code 1 on any Moderate or higher vulnerability |

### أمر SecretScan

تنفيذ الأمر المؤسسي SecretScan مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe secret-scan [--staged] [--deep] [--rules <path>]

# Real-world usage:
$ scripe secret-scan --staged
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --staged | boolean | false | Scan only git staged files before allowing commit execution |
| --deep | boolean | false | Scan entire git commit history for inadvertently committed tokens |
| --rules <path> | string (filepath) | - | Custom regex and entropy detection rule manifest |

### أمر License

تنفيذ الأمر المؤسسي License مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe license check [--allow <licenses>] [--json]

# Real-world usage:
$ scripe license check --allow MIT,Apache-2.0,BSD-3-Clause
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --allow <licenses> | comma-separated | MIT,Apache-2.0,BSD-3-Clause | Permitted open source license whitelist |
| --json | boolean | false | Export complete software bill of materials (SBOM) license table |

### أمر Cors

تنفيذ الأمر المؤسسي Cors مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe cors check [--env <env>]

# Real-world usage:
$ scripe cors check --env production
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --env <env> | string | production | Target environment configuration to verify against wildcard origin rules |

### أمر PermAudit

تنفيذ الأمر المؤسسي PermAudit مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe permissions audit [--unused] [--orphans]

# Real-world usage:
$ scripe permissions audit --unused
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --unused | boolean | false | Detect PBAC permissions registered in code but unreferenced in controllers |
| --orphans | boolean | false | Identify permissions in database missing from frontend route guards |

> [!NOTE]
> **توثيق Sec Audit**
> 
> مرجع معماري ودليل تشغيلي شامل لـ secAudit ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

