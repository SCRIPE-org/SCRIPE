# Документация Quality Tests

Полное архитектурное руководство и руководство по эксплуатации для qualityTests в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для qualityTests с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Run All Tests

```bash
$ scripe test --coverage
Движок SCRIPE: Успешно выполнено для [TestAll]. Сгенерированные артефакты проверены без предупреждений.
```

#### xUnit + Moq Backend

```bash
$ scripe test backend --verbose
Движок SCRIPE: Успешно выполнено для [TestBe]. Сгенерированные артефакты проверены без предупреждений.
```

#### Playwright UI Mode

```bash
$ scripe e2e --ui
Движок SCRIPE: Успешно выполнено для [E2e]. Сгенерированные артефакты проверены без предупреждений.
```

#### Storybook Catalog

```bash
$ scripe storybook --build
Движок SCRIPE: Успешно выполнено для [Sb]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Quality Tests

### Команда Test

Выполняет корпоративную команду Test с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe test [target] [options]

# Real-world usage:
$ scripe test backend --coverage
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | e2e | all | Test runner target |
| --coverage | boolean | false | Generate code coverage report with threshold enforcement |
| --watch | boolean | false | Watch mode: re-execute affected test files on code change |
| --verbose | boolean | false | Display full test case names and duration breakdown |

### Команда E2e

Выполняет корпоративную команду E2e с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe e2e [suite] [options]

# Real-world usage:
$ scripe e2e --headed --debug
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [suite] | string (filepath) | - | Specific Playwright test spec to execute |
| --headed | boolean | false | Launch visible Chromium/WebKit/Firefox browser instances |
| --ui | boolean | false | Open interactive Playwright UI trace inspector |
| --debug | boolean | false | Pause at every step for manual debugging |
| --update-snapshots | boolean | false | Update visual regression baseline PNGs |

### Команда Storybook

Выполняет корпоративную команду Storybook с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe storybook [--build] [--port <port>]

# Real-world usage:
$ scripe storybook --port 6006
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --build | boolean | false | Compile static Storybook HTML catalog into dist/storybook |
| --port <port> | integer | 6006 | Custom HTTP listening port for Storybook dev server |

> [!NOTE]
> **Документация Quality Tests**
> 
> Полное архитектурное руководство и руководство по эксплуатации для qualityTests в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

