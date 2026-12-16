# توثيق Scaff Blueprint

مرجع معماري ودليل تشغيلي شامل لـ scaffBlueprint ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ scaffBlueprint، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    bp(["عقدة Bp"])
    schema{{"عقدة Schema"}}
    ast(["عقدة Ast"])
    disk(["عقدة Disk"])
    bp -->|"انتقال Validate"| schema
    schema -->|"انتقال Compile"| ast
    ast -->|"انتقال Emit"| disk
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Validate Blueprint

```bash
$ scripe blueprint validate ./blueprints/billing.json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Val]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Reverse Engineer

```bash
$ scripe blueprint init -m Logistics
محرك SCRIPE: تم التنفيذ بنجاح لـ [Init]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Monorepo Rebrand

```bash
$ scripe rebrand --name "SCRIPE" --confirm
محرك SCRIPE: تم التنفيذ بنجاح لـ [Rebrand]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Codegen Gate

```bash
$ scripe verify-codegen --quick
محرك SCRIPE: تم التنفيذ بنجاح لـ [Verify]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Scaff Blueprint

### أمر Validate

تنفيذ الأمر المؤسسي Validate مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe blueprint validate [file] [--all]

# Real-world usage:
$ scripe blueprint validate .scripe/blueprints/venue.json
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [file] | string (filepath) | - | Path to .scripe-blueprint.json file to validate |
| --all | boolean | false | Scan and validate all blueprints inside .scripe/blueprints/ |

### أمر Init

تنفيذ الأمر المؤسسي Init مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe blueprint init -m <Module>

# Real-world usage:
$ scripe blueprint init -m Logistics
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string (required) | - | Existing module to inspect and reverse-engineer into a blueprint manifest |

### أمر Rebrand

تنفيذ الأمر المؤسسي Rebrand مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe rebrand -n <Name> [options]

# Real-world usage:
$ scripe rebrand -n "SCRIPE" --prefix "scripe" --domain "scripe.io" --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -n, --name <name> | string (required) | - | New enterprise brand name (e.g., SCRIPE) |
| --prefix <prefix> | string | lowercase name | Cookie, local-storage, and Redis key prefix |
| --domain <domain> | string | <name>.com | Default platform domain |
| --skip-rename | boolean | false | Skip renaming physical directories and .sln files |
| --dry-run | boolean | false | Preview replacement matches across all files |
| --confirm | boolean | false | Execute irreversible in-place replacement without prompt |

### أمر Verify

تنفيذ الأمر المؤسسي Verify مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe verify-codegen [--quick]
$ scripe catalog <discover|diff|sync> [-e <env>] [--dry-run]

# Real-world usage (powered by @scripe/codegen v5.0.0):
$ scripe verify-codegen --quick
$ scripe catalog diff -e development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Run @scripe/codegen BlueprintV1 validation and golden checks without slow builds |
| catalog discover | diff | sync | subcommand | - | Reconcile code-defined permissions, roles, features, editions, workspaces, and menus against DB |

> [!NOTE]
> **توثيق Scaff Blueprint**
> 
> مرجع معماري ودليل تشغيلي شامل لـ scaffBlueprint ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)
- [توثيق Code App](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

