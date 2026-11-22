# توثيق Loc Engine

مرجع معماري ودليل تشغيلي شامل لـ locEngine ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ locEngine، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    en(["عقدة En"])
    ast(["عقدة Ast"])
    matrix{{"عقدة Matrix"}}
    sync(["عقدة Sync"])
    en -->|"انتقال Extract"| ast
    ast -->|"انتقال Compare"| matrix
    matrix -->|"انتقال Backfill"| sync
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Key Parity Gate

```bash
$ scripe validate-locales --strict
محرك SCRIPE: تم التنفيذ بنجاح لـ [Validate]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Sync Missing Keys

```bash
$ scripe locale sync ar -m Invoicing
محرك SCRIPE: تم التنفيذ بنجاح لـ [Sync]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Language Coverage

```bash
$ scripe locale stats --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Stats]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Fix Undefined Values

```bash
$ scripe locale fix-undefined --dry-run
محرك SCRIPE: تم التنفيذ بنجاح لـ [Fix]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Loc Engine

### أمر ValidateLocales

تنفيذ الأمر المؤسسي ValidateLocales مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe validate-locales [--strict] [--docs] [--fix]

# Real-world usage:
$ scripe validate-locales --strict
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --strict | boolean | false | Fail verification gate if any language has missing keys or empty strings |
| --docs | boolean | false | Audit documentation portal translations across all 7 supported locales |
| --fix | boolean | false | Automatically backfill missing keys from English baseline with TODO placeholder |

### أمر LocaleAdd

تنفيذ الأمر المؤسسي LocaleAdd مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe locale add <langCode> [-m <module>]

# Real-world usage:
$ scripe locale add ja -m Invoicing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <langCode> | string (ISO-639-1) | - | Two-letter language code to scaffold (e.g. ja, it, pt) |
| -m, --module <name> | string | all | Target module to receive new locale dictionary structure |

### أمر LocaleSync

تنفيذ الأمر المؤسسي LocaleSync مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe locale sync <langCode> [-m <module>] [--dry-run]

# Real-world usage:
$ scripe locale sync ar -m Invoicing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <langCode> | string (required) | - | Target language to synchronize with English baseline |
| -m, --module <name> | string | all | Target module to synchronize |
| --dry-run | boolean | false | Preview keys to add without modifying filesystem dictionary files |

### أمر LocaleStats

تنفيذ الأمر المؤسسي LocaleStats مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe locale stats [--json]

# Real-world usage:
$ scripe locale stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output completion percentages across all 7 official platform locales |

### أمر LocaleFixUndef

تنفيذ الأمر المؤسسي LocaleFixUndef مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe locale fix-undefined [--dry-run]

# Real-world usage:
$ scripe locale fix-undefined
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --dry-run | boolean | false | Report undefined/null dictionary entries without modifying files |

### أمر LocaleExport

تنفيذ الأمر المؤسسي LocaleExport مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe locale export [--format csv|xliff] [--out <dir>]

# Real-world usage:
$ scripe locale export --format xliff --out ./translations
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --format <fmt> | csv | xliff | xliff | Export translation files for professional localization agencies |
| --out <dir> | string (filepath) | ./i18n-exports | Destination folder path for translation bundles |

> [!NOTE]
> **توثيق Loc Engine**
> 
> مرجع معماري ودليل تشغيلي شامل لـ locEngine ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

