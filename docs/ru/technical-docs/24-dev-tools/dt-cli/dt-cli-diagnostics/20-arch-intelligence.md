# Документация Arch Intel

Полное архитектурное руководство и руководство по эксплуатации для archIntel в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для archIntel с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    ast(["Узел Ast"])
    rules{{"Узел Rules"}}
    matrix(["Узел Matrix"])
    gate(["Узел Gate"])
    ast -->|"Переход Parse"| rules
    rules -->|"Переход Evaluate"| matrix
    matrix -->|"Переход Enforce"| gate
```

**Интерактивная симуляция CLI и терминала**

#### Clean Arch Verification

```bash
$ scripe arch-check --changed --base origin/development
Движок SCRIPE: Успешно выполнено для [Arch]. Сгенерированные артефакты проверены без предупреждений.
```

#### Module Dependency Graph

```bash
$ scripe graph --format mermaid
Движок SCRIPE: Успешно выполнено для [Graph]. Сгенерированные артефакты проверены без предупреждений.
```

#### Dead Code Detection

```bash
$ scripe unused --all
Движок SCRIPE: Успешно выполнено для [Unused]. Сгенерированные артефакты проверены без предупреждений.
```

#### CQRS Benchmarks

```bash
$ scripe benchmark --iterations 5000
Движок SCRIPE: Успешно выполнено для [Bench]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Arch Intel

### Команда ArchCheck

Сканирует монорепозиторий на соответствие инвариантам границ Чистой Архитектуры, проверяя отсутствие недопустимых входящих зависимостей из Domain.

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

### Команда Search

Выполняет семантический поиск с учетом AST по всем сущностям, обработчикам CQRS и эндпоинтам без шума сгенерированных файлов.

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

### Команда Graph

Создает интерактивный визуальный граф зависимостей всех сборок C# и субмодулей Vite + TanStack Router в формате Mermaid, текста или JSON.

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

### Команда Unused

Сканирует монорепозиторий на наличие мертвого кода, неиспользуемых экспортов, потерянных DTO и неиспользуемых репозиториев.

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

### Команда Benchmark

Выполняет микро-бенчмарки на критических путях для обнаружения утечек памяти и регрессий.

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

### Команда DocsSync

Синхронизирует документацию Markdown и контракты OpenAPI с моделями клиентов TypeScript и схемами Zod.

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
> **Документация Arch Intel**
> 
> Полное архитектурное руководство и руководство по эксплуатации для archIntel в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

