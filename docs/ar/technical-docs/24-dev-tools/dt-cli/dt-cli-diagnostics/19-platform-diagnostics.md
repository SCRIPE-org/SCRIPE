# توثيق Plat Diag

مرجع معماري ودليل تشغيلي شامل لـ platDiag ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ platDiag، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    probe(["عقدة Probe"])
    toolchain(["عقدة Toolchain"])
    db{{"عقدة Db"}}
    ready(["عقدة Ready"])
    probe -->|"انتقال CheckTools"| toolchain
    toolchain -->|"انتقال CheckDb"| db
    db -->|"انتقال Verify"| ready
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Platform Doctor

```bash
$ scripe doctor --full
محرك SCRIPE: تم التنفيذ بنجاح لـ [Doctor]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### System Info

```bash
$ scripe info
محرك SCRIPE: تم التنفيذ بنجاح لـ [Info]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Safe Scaffolding Undo

```bash
$ scripe undo --last
محرك SCRIPE: تم التنفيذ بنجاح لـ [Undo]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Health Probe

```bash
$ scripe health --ready
محرك SCRIPE: تم التنفيذ بنجاح لـ [Health]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Plat Diag

### أمر Info

تنفيذ الأمر المؤسسي Info مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe info [--json]

# Real-world usage:
$ scripe info
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output system environment, Node, .NET, pnpm, and Git versions as JSON |

### أمر Doctor

تنفيذ الأمر المؤسسي Doctor مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe doctor [--full] [--fix]

# Real-world usage:
$ scripe doctor --full
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --full | boolean | false | Inspect .NET SDK, Node, pnpm, Docker, database connections, and ports |
| --fix | boolean | false | Automatically resolve toolchain configuration issues and install missing global tools |

### أمر Undo

تنفيذ الأمر المؤسسي Undo مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe undo [--last] [--id <transactionId>] [--confirm]

# Real-world usage:
$ scripe undo --last
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --last | boolean | true | Roll back the most recent scaffolding operation using transaction ledger |
| --id <id> | string | - | Specific scaffolding journal transaction ID to selectively reverse |
| --confirm | boolean | false | Bypass interactive terminal confirmation before file deletions |

### أمر List

تنفيذ الأمر المؤسسي List مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe list <modules|features|routes|permissions> [--json]

# Real-world usage:
$ scripe list modules
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <type> | modules | features | routes | permissions | modules | Category of platform components to introspect |
| --json | boolean | false | Format introspection listing as structured JSON |

### أمر Theme

تنفيذ الأمر المؤسسي Theme مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe theme [default|matrix|cyberpunk|minimal]

# Real-world usage:
$ scripe theme cyberpunk
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [name] | string | default | CLI terminal aesthetic palette to activate for terminal outputs |

### أمر Health

تنفيذ الأمر المؤسسي Health مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe health [--ready] [--url <url>]

# Real-world usage:
$ scripe health --ready
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --ready | boolean | false | Probe readiness endpoint checking DB, Redis, and message broker health |
| --url <url> | string (URI) | http://localhost:5000 | Custom target backend host to probe |

### أمر Logs

تنفيذ الأمر المؤسسي Logs مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe logs <backend|frontend> [--follow] [--level <level>]

# Real-world usage:
$ scripe logs backend --follow --level Warning
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | backend | frontend | backend | Subsystem to tail logs from |
| --follow, -f | boolean | false | Stream real-time log entries continuously to stdout |
| --level <level> | Verbose|Debug|Information|Warning|Error|Fatal | Information | Minimum log level filter |

### أمر Trace

تنفيذ الأمر المؤسسي Trace مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe trace <traceId>

# Real-world usage:
$ scripe trace tr-8f92a104
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <traceId> | string (required) | - | Distributed OpenTelemetry activity trace ID to inspect across microservices |

> [!NOTE]
> **توثيق Plat Diag**
> 
> مرجع معماري ودليل تشغيلي شامل لـ platDiag ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

