# توثيق Env Config

مرجع معماري ودليل تشغيلي شامل لـ envConfig ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ envConfig، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    env(["عقدة Env"])
    appsettings(["عقدة AppSettings"])
    validator{{"عقدة Validator"}}
    runtime(["عقدة Runtime"])
    env -->|"انتقال Merge"| appsettings
    appsettings -->|"انتقال Schema"| validator
    validator -->|"انتقال Inject"| runtime
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Validate Configuration

```bash
$ scripe env validate --strict
محرك SCRIPE: تم التنفيذ بنجاح لـ [Validate]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Scaffold .env

```bash
$ scripe env init --template docker-compose
محرك SCRIPE: تم التنفيذ بنجاح لـ [Init]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Inspect Active Config

```bash
$ scripe config show --mask-secrets
محرك SCRIPE: تم التنفيذ بنجاح لـ [Show]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Set Config Key

```bash
$ scripe config set Database:Mode Multi
محرك SCRIPE: تم التنفيذ بنجاح لـ [Set]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Env Config

### أمر EnvInit

تنفيذ الأمر المؤسسي EnvInit مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe env init [--template <name>] [--overwrite]

# Real-world usage:
$ scripe env init --template docker-compose
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --template <name> | string | development | Template preset: development, docker-compose, staging, production |
| --overwrite | boolean | false | Overwrite existing .env and .env.local files |

### أمر EnvValidate

تنفيذ الأمر المؤسسي EnvValidate مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe env validate [--strict] [--file <path>]

# Real-world usage:
$ scripe env validate --strict
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --strict | boolean | false | Verify that all required environment variables are set and non-empty |
| --file <path> | string (filepath) | .env | Specific environment file to validate against configuration schema |

### أمر EnvGen

تنفيذ الأمر المؤسسي EnvGen مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe env generate [--provider <provider>] [--out <path>]

# Real-world usage:
$ scripe env generate --provider PostgreSql
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --provider <provider> | SqlServer | PostgreSql | Oracle | PostgreSql | Target database provider connection string template |
| --out <path> | string (filepath) | .env.generated | Target output path for generated environment file |

### أمر ConfigShow

تنفيذ الأمر المؤسسي ConfigShow مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe config show [--mask-secrets] [--json]

# Real-world usage:
$ scripe config show --mask-secrets
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --mask-secrets | boolean | true | Redact sensitive password, token, and JWT private keys in stdout display |
| --json | boolean | false | Display effective merged appsettings configuration as structured JSON |

### أمر ConfigGet

تنفيذ الأمر المؤسسي ConfigGet مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe config get <keyPath>

# Real-world usage:
$ scripe config get Database:Provider
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <keyPath> | string (required) | - | Hierarchical configuration path (e.g., Database:Mode, Jwt:Issuer) |

### أمر ConfigSet

تنفيذ الأمر المؤسسي ConfigSet مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe config set <keyPath> <value>

# Real-world usage:
$ scripe config set Database:Mode Multi
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <keyPath> | string (required) | - | Hierarchical key identifier to modify in appsettings.json |
| <value> | string (required) | - | New configuration value to write |

### أمر ConfigReset

تنفيذ الأمر المؤسسي ConfigReset مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe config reset [--confirm]

# Real-world usage:
$ scripe config reset --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --confirm | boolean | false | Reset appsettings.json to pristine repo boilerplate default template |

> [!NOTE]
> **توثيق Env Config**
> 
> مرجع معماري ودليل تشغيلي شامل لـ envConfig ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

