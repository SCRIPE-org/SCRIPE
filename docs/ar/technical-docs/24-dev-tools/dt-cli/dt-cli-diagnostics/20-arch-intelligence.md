# توثيق Arch Intel

مرجع معماري ودليل تشغيلي شامل لـ archIntel ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ archIntel، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    ast(["عقدة Ast"])
    rules{{"عقدة Rules"}}
    matrix(["عقدة Matrix"])
    gate(["عقدة Gate"])
    ast -->|"انتقال Parse"| rules
    rules -->|"انتقال Evaluate"| matrix
    matrix -->|"انتقال Enforce"| gate
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Clean Arch Verification

```bash
$ scripe arch-check --strict
محرك SCRIPE: تم التنفيذ بنجاح لـ [Arch]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Module Dependency Graph

```bash
$ scripe graph --svg ./dist/graph.svg
محرك SCRIPE: تم التنفيذ بنجاح لـ [Graph]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Dead Code Detection

```bash
$ scripe unused --all
محرك SCRIPE: تم التنفيذ بنجاح لـ [Unused]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### CQRS Benchmarks

```bash
$ scripe benchmark --iterations 5000
محرك SCRIPE: تم التنفيذ بنجاح لـ [Bench]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Arch Intel

### أمر ArchCheck

يفحص المشروع الشامل مقابل ثوابت حدود الهندسة النظيفة، متحققا من عدم وجود أي تبعيات داخلية غير قانونية من النطاق إلى الطبقات الخارجية.

<!-- Syntax & Example -->
```bash
$ scripe arch-check [--target frontend|backend] [--json] [--strict]

# Real-world usage:
$ scripe arch-check --strict
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --target <target> | frontend | backend | all | all | Scope architecture enforcement to specific layer |
| --json | boolean | false | Output dependency graph violations as structured JSON |
| --strict | boolean | false | Fail immediately if Domain imports Application, or View imports IApiService |

### أمر Search

ينفذ بحثا دلاليا واعيا بـ AST عبر جميع الكيانات ومعالجات CQRS ونقاط النهاية دون ضوضاء من الملفات المولدة.

<!-- Syntax & Example -->
```bash
$ scripe search <query> [--type entity|handler|hook|route]

# Real-world usage:
$ scripe search Invoice --type entity
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <query> | string (required) | - | Symbol or term to locate across monorepo AST index |
| --type <type> | entity | handler | hook | route | all | all | Filter results by semantic architectural symbol type |

### أمر Graph

يولد رسما بيانيا مرئيا وتفاعليا لجميع تجميعات C# ووحدات Next.js الفرعية الأمامية بتنسيق DOT أو JSON.

<!-- Syntax & Example -->
```bash
$ scripe graph [--format dot|json|svg] [--out <path>]

# Real-world usage:
$ scripe graph --format svg --out ./dist/modules.svg
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --format <fmt> | dot | json | svg | dot | Output diagram format for visual graph visualization |
| --out <path> | string (filepath) | - | Destination file path for generated module dependency diagram |

### أمر Unused

يفحص المشروع بحثا عن الكود الميت، والصادرات غير المستخدمة، وDTOs المهملة، ومستودعات قواعد البيانات غير المشار إليها.

<!-- Syntax & Example -->
```bash
$ scripe unused [--all] [--fix]

# Real-world usage:
$ scripe unused --all
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --all | boolean | true | Detect unused DTOs, mappers, domain events, and React hooks |
| --fix | boolean | false | Safely unregister or delete unreferenced boilerplate files |

### أمر Benchmark

ينفذ اختبارات أداء دقيقة على المسارات الحرجة (مثل وسيط AstraFlow، وتسلسل JSON، وتخزين L2 المؤقت) لاكتشاف تراجعات الذاكرة.

<!-- Syntax & Example -->
```bash
$ scripe benchmark [--iterations <n>] [--profile memory|throughput]

# Real-world usage:
$ scripe benchmark --iterations 10000
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --iterations <n> | integer | 1000 | Number of operations to benchmark in tight loop execution |
| --profile <type> | memory | throughput | all | all | Performance profiling focus: allocations or RPS |

### أمر DocsSync

يزامن توثيق markdown وعقود OpenAPI مع نماذج عميل TypeScript ومخططات التحقق Zod.

<!-- Syntax & Example -->
```bash
$ scripe docs sync [--validate] [--coverage]

# Real-world usage:
$ scripe docs sync --validate
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --validate | boolean | false | Assert all TypeScript symbols and API routes match documentation specs |
| --coverage | boolean | false | Calculate documentation coverage percentage across all platform modules |

> [!NOTE]
> **توثيق Arch Intel**
> 
> مرجع معماري ودليل تشغيلي شامل لـ archIntel ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

