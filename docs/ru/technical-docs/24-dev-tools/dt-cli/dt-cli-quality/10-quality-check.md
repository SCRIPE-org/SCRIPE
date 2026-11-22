# Документация Quality Check

Полное архитектурное руководство и руководство по эксплуатации для qualityCheck в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для qualityCheck с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
Движок SCRIPE: Успешно выполнено для [Check]. Сгенерированные артефакты проверены без предупреждений.
```

#### Linting (oxlint)

```bash
$ scripe lint --fix
Движок SCRIPE: Успешно выполнено для [Lint]. Сгенерированные артефакты проверены без предупреждений.
```

#### Formatting (CSharpier)

```bash
$ scripe format --check
Движок SCRIPE: Успешно выполнено для [Format]. Сгенерированные артефакты проверены без предупреждений.
```

#### Bundle Analyzer

```bash
$ scripe analyze frontend --size
Движок SCRIPE: Успешно выполнено для [Analyze]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Quality Check

### Команда Check

Универсальный шлюз качества: выполняет линтинг, форматирование, сборку бэкенда и фронтенда, тесты и аудит локалей.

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

### Команда Lint

Запускает Oxlint и ESLint для кода TypeScript фронтенда, обеспечивая доступность и современные паттерны React.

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

### Команда Format

Форматирует весь исходный код (.cs, .ts, .tsx, .json, .md) в соответствии с правилами стиля репозитория.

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

### Команда Analyze

Запускает анализаторы пакетов Webpack и Turbopack для визуализации размеров чанков JavaScript фронтенда.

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
> **Документация Quality Check**
> 
> Полное архитектурное руководство и руководство по эксплуатации для qualityCheck в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

