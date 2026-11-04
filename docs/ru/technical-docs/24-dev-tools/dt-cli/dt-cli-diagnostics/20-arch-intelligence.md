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
$ scripe arch-check --strict
Движок SCRIPE: Успешно выполнено для [Arch]. Сгенерированные артефакты проверены без предупреждений.
```

#### Module Dependency Graph

```bash
$ scripe graph --svg ./dist/graph.svg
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
$ scripe arch-check [--target frontend|backend] [--json] [--strict]

# Real-world usage:
$ scripe arch-check --strict
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --target <target> | frontend | backend | all | all | Scope architecture enforcement to specific layer |
| --json | boolean | false | Output dependency graph violations as structured JSON |
| --strict | boolean | false | Fail immediately if Domain imports Application, or View imports IApiService |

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

Создает интерактивный визуальный граф зависимостей всех сборок C# и субмодулей Next.js в формате DOT или JSON.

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
$ scripe docs sync [--validate] [--coverage]

# Real-world usage:
$ scripe docs sync --validate
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --validate | boolean | false | Assert all TypeScript symbols and API routes match documentation specs |
| --coverage | boolean | false | Calculate documentation coverage percentage across all platform modules |

> [!NOTE]
> **Документация Arch Intel**
> 
> Полное архитектурное руководство и руководство по эксплуатации для archIntel в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

