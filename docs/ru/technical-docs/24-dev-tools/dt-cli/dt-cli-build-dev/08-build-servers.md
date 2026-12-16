# Документация Build Servers

Полное архитектурное руководство и руководство по эксплуатации для buildServers в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для buildServers с описанием рабочих процессов, параметров и проверок.

**Документация Build Servers**

**Интерактивная симуляция CLI и терминала**

#### Dev All Concurrent

```bash
$ scripe dev all
Движок SCRIPE: Успешно выполнено для [DevAll]. Сгенерированные артефакты проверены без предупреждений.
```

#### Backend Roslyn Build

```bash
$ scripe build backend --release
Движок SCRIPE: Успешно выполнено для [BuildBe]. Сгенерированные артефакты проверены без предупреждений.
```

#### Frontend Turbopack

```bash
$ scripe build frontend
Движок SCRIPE: Успешно выполнено для [BuildFe]. Сгенерированные артефакты проверены без предупреждений.
```

#### Production Boot

```bash
$ scripe start all --published
Движок SCRIPE: Успешно выполнено для [Start]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Build Servers

### Команда Build

Компилирует цели монорепозитория (бэкенд .NET 10, фронтенд Next.js 16 или портал документации) с TreatWarningsAsErrors.

<!-- Syntax & Example -->
```bash
$ scripe build <backend | frontend | docs | all | cli> [options]

# Real-world usage:
$ scripe build all --release
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | backend | frontend | docs | all | cli | - | Monorepo subsystem to compile |
| --release | boolean | false | Compile backend in Release configuration with optimizations |
| --no-restore | boolean | false | Skip implicit NuGet restoration during build |

### Команда Dev

Запускает параллельные серверы разработки с горячей перезагрузкой (dotnet watch для API на :5001, Next.js Turbopack на :3000, docs на :3002).

<!-- Syntax & Example -->
```bash
$ scripe dev <backend | frontend | docs | all> [options]

# Real-world usage:
$ scripe dev all --no-browser
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | backend | frontend | docs | all | - | Development server target |
| --no-browser | boolean | false | Prevent automatic browser launch on startup |
| -e, --env <env> | string | development | Target environment variables configuration |

### Команда Start

Запускает релизные продакшен-сборки служб бэкенда и приложений фронтенда в автономном режиме, оптимизированном для контейнеров.

<!-- Syntax & Example -->
```bash
$ scripe start <frontend | backend | docs | all> [options]

# Real-world usage:
$ scripe start all --published
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | frontend | backend | docs | all | - | Production runtime target |
| --published | boolean | false | Start backend directly from pre-compiled published DLLs |
| -p, --port <port> | integer | 3000 | Custom HTTP listening port for frontend |
| -e, --env <env> | string | production | Production environment profile |

> [!NOTE]
> **Документация Build Servers**
> 
> Полное архитектурное руководство и руководство по эксплуатации для buildServers в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

