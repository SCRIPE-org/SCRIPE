# توثيق Quality Check

مرجع معماري ودليل تشغيلي شامل لـ qualityCheck ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ qualityCheck، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
محرك SCRIPE: تم التنفيذ بنجاح لـ [Check]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Linting (oxlint + Roslynator)

```bash
$ scripe lint --fix
محرك SCRIPE: تم التنفيذ بنجاح لـ [Lint]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Formatting (CSharpier + oxfmt)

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
$ scripe check [--quick] [--fix] [--changed] [--base <ref>] [--verify-seed] [--skip-db-diff] [--json]

# Real-world usage:
$ scripe check --quick --changed --base origin/development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Fast mode: run linting, formatting, compilation, locales, and EF diff without full test suites |
| --fix | boolean | false | Auto-fix lint and formatting violations before verifying |
| --changed | boolean | false | Scope lint, format, and arch-check checks to files changed in git |
| --base <ref> | string | auto | Git base ref for --changed PR scoping (e.g. origin/development) |
| --verify-seed / --skip-db-diff | boolean | false | Run 2x idempotent seeding check or skip EF pending-model check |
| --json | boolean | false | Structured JSON audit output for CI pipelines |

### أمر Lint

يشغل Oxlint (TypeScript) وRoslynator (C#) عبر كود TypeScript الأمامي لفرض إمكانية الوصول وأنماط React الحديثة.

<!-- Syntax & Example -->
```bash
$ scripe lint [target] [--fix] [--changed] [--base <ref>] [--oxc] [--roslynator] [--dry-run]

# Real-world usage:
$ scripe lint frontend --fix
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | mobile | all | Target subsystem (oxlint for TS, Roslynator for C#, dart analyze for mobile) |
| --fix | boolean | false | Auto-fix detected issues in place |
| --changed / --base <ref> | boolean / string | false | Scope lint to branch-changed files only |
| --oxc / --roslynator | boolean | false | Explicitly invoke oxlint or Roslynator pass |
| --dry-run | boolean | false | Preview what --fix would change without modifying files |

### أمر Format

ينسق جميع ملفات الكود المصدري وفقا لقواعد التنسيق المعتمدة للمستودع.

<!-- Syntax & Example -->
```bash
$ scripe format [target] [--check] [--changed] [--base <ref>] [--csharpier] [--dry-run]

# Real-world usage:
$ scripe format --check --changed --base origin/development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | mobile | all | Target subsystem (CSharpier for C#, oxfmt+oxlint for TS, dart format for mobile) |
| --check | boolean | false | Verify-only mode (exits non-zero if unformatted) |
| --changed / --base <ref> | boolean / string | false | Format or verify only files modified against the git base ref |
| --csharpier / --dry-run | boolean | false | Target CSharpier directly or preview changes without writing |

### أمر Analyze

يشغل محللات حزم Webpack وVite لتصور أحجام كتل JavaScript للواجهة الأمامية ونقاط التقسيم.

<!-- Syntax & Example -->
```bash
$ scripe analyze [target] [--size] [--deps]

# Real-world usage:
$ scripe analyze frontend --size
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | frontend | Target subsystem |
| --size | boolean | true | Show bundle size table and Vite + TanStack Router route chunks |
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

