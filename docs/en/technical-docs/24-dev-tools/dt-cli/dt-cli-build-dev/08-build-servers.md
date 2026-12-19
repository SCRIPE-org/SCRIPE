# Build Servers

Compile .NET 10 backend, Vite + TanStack Router frontend, Docs Portal, and Flutter mobile targets, and manage dev/production servers.

Deep architectural dive and developer guide for buildServers, detailing operational workflows, parameters, and verification gates.

**Build Servers**

**Interactive CLI & Terminal Simulation**

#### Dev All Concurrent

```bash
$ scripe dev all
SCRIPE Engine: Executed successfully for [DevAll]. Generated artifacts verified with 0 warnings.
```

#### Backend Roslyn Build

```bash
$ scripe build backend --release
SCRIPE Engine: Executed successfully for [BuildBe]. Generated artifacts verified with 0 warnings.
```

#### Frontend Vite

```bash
$ scripe build frontend
SCRIPE Engine: Executed successfully for [BuildFe]. Generated artifacts verified with 0 warnings.
```

#### Production Boot

```bash
$ scripe start all --published
SCRIPE Engine: Executed successfully for [Start]. Generated artifacts verified with 0 warnings.
```

## Build Servers

### Build Command

Compiles monorepo targets (backend .NET 10, frontend Vite + TanStack Router, or docs portal) with TreatWarningsAsErrors enabled.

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

### Dev Command

Launches concurrent development servers with hot-reload (dotnet watch for API on :5001, Vite on :3000, docs on :3002).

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

### Start Command

Boots release production builds of backend services and frontend applications in standalone container-optimized mode.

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
> **Build Servers**
> 
> Compile .NET 10 backend, Vite + TanStack Router frontend, Docs Portal, and Flutter mobile targets, and manage dev/production servers.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

