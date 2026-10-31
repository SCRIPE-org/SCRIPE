# Документация Packages Env

Полное архитектурное руководство и руководство по эксплуатации для packagesEnv в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для packagesEnv с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    root(["Узел Root"])
    nuget(["Узел Nuget"])
    pnpm{{"Узел Pnpm"}}
    cache(["Узел Cache"])
    root -->|"Переход RestoreBe"| nuget
    root -->|"Переход RestoreFe"| pnpm
    pnpm -->|"Переход Cache"| cache
```

**Интерактивная симуляция CLI и терминала**

#### Restore Monorepo

```bash
$ scripe restore --frozen
Движок SCRIPE: Успешно выполнено для [Restore]. Сгенерированные артефакты проверены без предупреждений.
```

#### Deep Cleanup

```bash
$ scripe clean --deep
Движок SCRIPE: Успешно выполнено для [Clean]. Сгенерированные артефакты проверены без предупреждений.
```

#### Layered Package Add

```bash
$ scripe add backend FluentValidation -m Billing -l Application
Движок SCRIPE: Успешно выполнено для [Add]. Сгенерированные артефакты проверены без предупреждений.
```

#### Outdated Audit

```bash
$ scripe outdated --json
Движок SCRIPE: Успешно выполнено для [Outdated]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Packages Env

### Команда Restore

Выполняет корпоративную команду Restore с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда Clean

Выполняет корпоративную команду Clean с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда AddPkg

Выполняет корпоративную команду AddPkg с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда Outdated

Выполняет корпоративную команду Outdated с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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
> **Документация Packages Env**
> 
> Полное архитектурное руководство и руководство по эксплуатации для packagesEnv в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

