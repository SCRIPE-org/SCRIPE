# توثيق Quality Check

مرجع معماري ودليل تشغيلي شامل لـ qualityCheck ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ qualityCheck، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
محرك SCRIPE: تم التنفيذ بنجاح لـ [Check]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Linting (oxlint)

```bash
$ scripe lint --fix
محرك SCRIPE: تم التنفيذ بنجاح لـ [Lint]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Formatting (CSharpier)

```bash
$ scripe format --check
محرك SCRIPE: تم التنفيذ بنجاح لـ [Format]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Bundle Analyzer

```bash
$ scripe analyze frontend --size
محرك SCRIPE: تم التنفيذ بنجاح لـ [Analyze]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Quality Check

### أمر Check

بوابة الجودة الشاملة: تنفذ فحص التنسيق، والبناء الخلفي والأمامي، ومجموعة الاختبارات، وتدقيق تطابق اللغات.

<!-- Syntax & Example -->
```bash
$ scripe check [--quick] [--fix] [--json]

# Real-world usage:
$ scripe check --fix
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Fast mode: run linting + compilation only, skipping test execution |
| --fix | boolean | false | Automatically auto-fix lint and code formatting violations before verifying |
| --json | boolean | false | Structured JSON audit output for pull request gatekeepers |

### أمر Lint

يشغل Oxlint وESLint عبر كود TypeScript الأمامي لفرض إمكانية الوصول وأنماط React الحديثة.

<!-- Syntax & Example -->
```bash
$ scripe lint [target] [--fix] [--dry-run]

# Real-world usage:
$ scripe lint frontend --fix
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | all | Target codebase subsystem |
| --fix | boolean | false | Auto-fix detected stylistic issues in place |
| --dry-run | boolean | false | Preview what --fix would change without modifying files |

### أمر Format

ينسق جميع ملفات الكود المصدري وفقا لقواعد التنسيق المعتمدة للمستودع.

<!-- Syntax & Example -->
```bash
$ scripe format [target] [--check] [--dry-run]

# Real-world usage:
$ scripe format --check
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | all | Target subsystem |
| --check | boolean | false | Verify-only mode (fails with non-zero exit code if unformatted) |
| --dry-run | boolean | false | Show unified diff of unformatted files |

### أمر Analyze

يشغل محللات حزم Webpack وTurbopack لتصور أحجام كتل JavaScript للواجهة الأمامية ونقاط التقسيم.

<!-- Syntax & Example -->
```bash
$ scripe analyze [target] [--size] [--deps]

# Real-world usage:
$ scripe analyze frontend --size
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | frontend | Target subsystem |
| --size | boolean | true | Show bundle size table and Next.js route chunks |
| --deps | boolean | false | Show dependency count breakdown per module |

> [!NOTE]
> **توثيق Quality Check**
> 
> مرجع معماري ودليل تشغيلي شامل لـ qualityCheck ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

