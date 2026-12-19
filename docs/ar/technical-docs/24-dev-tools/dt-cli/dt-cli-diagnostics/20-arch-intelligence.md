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
$ scripe arch-check --changed --base origin/development
محرك SCRIPE: تم التنفيذ بنجاح لـ [Arch]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Module Dependency Graph

```bash
$ scripe graph --format mermaid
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
$ scripe arch-check [--target all|frontend|backend|mobile] [--depth quick|standard|deep] [--rules <ids...>] [--changed] [--base <ref>] [--export html|docx|json] [--fix] [--json]

# Real-world usage (99 active rules: 50 BE, 44 FE, 5 MO):
$ scripe arch-check --changed --base origin/development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --target <target> | all | frontend | backend | mobile | all | Scope audit to backend (BE-000..051), frontend (FE-001..047), or mobile (MO-001..005) |
| --depth <depth> | quick | standard | deep | deep | Scan depth from structural checks to full AST/security rules |
| --rules <rules...> | string[] | all | Run specific rules (e.g. BE-043,BE-044,BE-045,FE-037) |
| --changed / --base <ref> | boolean / string | false | Scope reported violations to PR-changed files against git base ref |
| --export <fmt> / -o <dir> | docx | html | json | - | Export compliance report or emit JSON to stdout (--json) |
| --fix | boolean | false | Auto-remediate supported frontend barrel/import findings |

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

يولد رسما بيانيا مرئيا وتفاعليا لجميع تجميعات C# ووحدات Vite + TanStack Router الفرعية الأمامية بتنسيق Mermaid أو text أو JSON.

<!-- Syntax & Example -->
```bash
$ scripe graph [--format mermaid|text|json] [--json]

# Real-world usage:
$ scripe graph --format mermaid
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --format <fmt> | mermaid | text | json | mermaid | Output dependency graph diagram format |
| --json | boolean | false | Emit machine-readable adjacency graph JSON |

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
$ scripe docs <sync|validate|coverage|health|stats|list|search|diff|open|new|export|clean|ci> [options]

# Sync dev-tools across all 7 languages & run CI drift gate:
$ scripe docs sync --category dev-tools --lang all
$ scripe docs export --format pdf --book --toc --lang en
$ scripe docs ci --fail-on-drift --fail-on-orphans
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| sync / validate / coverage / health | subcommand | - | Compile Portal TS sources to 7-language Markdown, audit quality, and score pages (0–100) |
| export --format <md|html|pdf|docx> | subcommand | - | Export single pages or full --book bundles with --toc, --cover, and --theme |
| list / search / diff / open / new / clean | subcommand | - | Browse, full-text search, diff, scaffold, or prune generated docs |
| ci --fail-on-drift | subcommand | - | CI gate exiting 1 on drift, orphans, missing coverage, or low health |

> [!NOTE]
> **توثيق Arch Intel**
> 
> مرجع معماري ودليل تشغيلي شامل لـ archIntel ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

