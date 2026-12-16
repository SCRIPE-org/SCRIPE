# Документация Scaff Blueprint

Полное архитектурное руководство и руководство по эксплуатации для scaffBlueprint в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для scaffBlueprint с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    bp(["Узел Bp"])
    schema{{"Узел Schema"}}
    ast(["Узел Ast"])
    disk(["Узел Disk"])
    bp -->|"Переход Validate"| schema
    schema -->|"Переход Compile"| ast
    ast -->|"Переход Emit"| disk
```

**Интерактивная симуляция CLI и терминала**

#### Validate Blueprint

```bash
$ scripe blueprint validate ./blueprints/billing.json
Движок SCRIPE: Успешно выполнено для [Val]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reverse Engineer

```bash
$ scripe blueprint init -m Logistics
Движок SCRIPE: Успешно выполнено для [Init]. Сгенерированные артефакты проверены без предупреждений.
```

#### Monorepo Rebrand

```bash
$ scripe rebrand --name "SCRIPE" --confirm
Движок SCRIPE: Успешно выполнено для [Rebrand]. Сгенерированные артефакты проверены без предупреждений.
```

#### Codegen Gate

```bash
$ scripe verify-codegen --quick
Движок SCRIPE: Успешно выполнено для [Verify]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Scaff Blueprint

### Команда Validate

Выполняет корпоративную команду Validate с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe blueprint validate [file] [--all]

# Real-world usage:
$ scripe blueprint validate .scripe/blueprints/venue.json
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [file] | string (filepath) | - | Path to .scripe-blueprint.json file to validate |
| --all | boolean | false | Scan and validate all blueprints inside .scripe/blueprints/ |

### Команда Init

Выполняет корпоративную команду Init с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe blueprint init -m <Module>

# Real-world usage:
$ scripe blueprint init -m Logistics
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string (required) | - | Existing module to inspect and reverse-engineer into a blueprint manifest |

### Команда Rebrand

Выполняет корпоративную команду Rebrand с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe rebrand -n <Name> [options]

# Real-world usage:
$ scripe rebrand -n "SCRIPE" --prefix "scripe" --domain "scripe.io" --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -n, --name <name> | string (required) | - | New enterprise brand name (e.g., SCRIPE) |
| --prefix <prefix> | string | lowercase name | Cookie, local-storage, and Redis key prefix |
| --domain <domain> | string | <name>.com | Default platform domain |
| --skip-rename | boolean | false | Skip renaming physical directories and .sln files |
| --dry-run | boolean | false | Preview replacement matches across all files |
| --confirm | boolean | false | Execute irreversible in-place replacement without prompt |

### Команда Verify

Выполняет корпоративную команду Verify с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe verify-codegen [--quick]
$ scripe catalog <discover|diff|sync> [-e <env>] [--dry-run]

# Real-world usage (powered by @scripe/codegen v5.0.0):
$ scripe verify-codegen --quick
$ scripe catalog diff -e development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Run @scripe/codegen BlueprintV1 validation and golden checks without slow builds |
| catalog discover | diff | sync | subcommand | - | Reconcile code-defined permissions, roles, features, editions, workspaces, and menus against DB |

> [!NOTE]
> **Документация Scaff Blueprint**
> 
> Полное архитектурное руководство и руководство по эксплуатации для scaffBlueprint в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)
- [Документация Code App](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

