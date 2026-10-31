# توثيق Packages Env

مرجع معماري ودليل تشغيلي شامل لـ packagesEnv ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ packagesEnv، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    root(["عقدة Root"])
    nuget(["عقدة Nuget"])
    pnpm{{"عقدة Pnpm"}}
    cache(["عقدة Cache"])
    root -->|"انتقال RestoreBe"| nuget
    root -->|"انتقال RestoreFe"| pnpm
    pnpm -->|"انتقال Cache"| cache
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Restore Monorepo

```bash
$ scripe restore --frozen
محرك SCRIPE: تم التنفيذ بنجاح لـ [Restore]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Deep Cleanup

```bash
$ scripe clean --deep
محرك SCRIPE: تم التنفيذ بنجاح لـ [Clean]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Layered Package Add

```bash
$ scripe add backend FluentValidation -m Billing -l Application
محرك SCRIPE: تم التنفيذ بنجاح لـ [Add]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Outdated Audit

```bash
$ scripe outdated --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Outdated]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Packages Env

### أمر Restore

تنفيذ الأمر المؤسسي Restore مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe install [target] / $ scripe restore [target] [--frozen]

# Real-world usage:
$ scripe restore --frozen
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | all | Subsystem to restore |
| --frozen | boolean | false | Enforce frozen lockfile check in CI pipeline |

### أمر Clean

تنفيذ الأمر المؤسسي Clean مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe clean [target] [--deep] [--dry-run]

# Real-world usage:
$ scripe clean --deep
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | backend | frontend | docs | docker | all | Target cleanup area |
| --deep | boolean | false | Also purge node_modules and global NuGet caches |
| --dry-run | boolean | false | Preview directories and total megabytes that would be deleted |

### أمر AddPkg

تنفيذ الأمر المؤسسي AddPkg مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe add <target> <packages...> [options] / $ scripe remove-pkg <target> <packages...>

# Real-world usage:
$ scripe add backend Polly -m Billing -l Infrastructure
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | frontend | backend | cli | - | Target platform subsystem |
| <packages...> | string (space-separated) | - | Package names to add or remove |
| -D, --dev | boolean | false | Install as devDependency (frontend only) |
| -m, --module <name> | string | - | Target backend module (required for backend) |
| -l, --layer <layer> | Domain | Application | Infrastructure | Application | Specific Clean Architecture layer csproj to mutate |
| --dry-run | boolean | false | Preview dependency mutations |

### أمر Outdated

تنفيذ الأمر المؤسسي Outdated مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe outdated [target] [--json] / $ scripe deps [target] [--tree]

# Real-world usage:
$ scripe deps backend -m Billing --tree
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | cli | docs | all | Target scope |
| --json | boolean | false | Machine-readable JSON output for CI pipeline |
| --tree | boolean | false | Render hierarchical visual dependency tree in terminal |

> [!NOTE]
> **توثيق Packages Env**
> 
> مرجع معماري ودليل تشغيلي شامل لـ packagesEnv ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

