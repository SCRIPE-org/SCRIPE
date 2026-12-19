# Документация Quality Check

Полное архитектурное руководство и руководство по эксплуатации для qualityCheck в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для qualityCheck с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
Движок SCRIPE: Успешно выполнено для [Check]. Сгенерированные артефакты проверены без предупреждений.
```

#### Linting (oxlint + Roslynator)

```bash
$ scripe lint --fix
Движок SCRIPE: Успешно выполнено для [Lint]. Сгенерированные артефакты проверены без предупреждений.
```

#### Formatting (CSharpier + oxfmt)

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

### Команда Lint

Запускает Oxlint (TypeScript) и Roslynator (C#) для кода TypeScript фронтенда, обеспечивая доступность и современные паттерны React.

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

### Команда Format

Форматирует весь исходный код (.cs, .ts, .tsx, .json, .md) в соответствии с правилами стиля репозитория.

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

### Команда Analyze

Запускает анализаторы пакетов Webpack и Vite для визуализации размеров чанков JavaScript фронтенда.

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
> **Документация Quality Check**
> 
> Полное архитектурное руководство и руководство по эксплуатации для qualityCheck в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

