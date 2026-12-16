# Build Servers Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für buildServers im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für buildServers mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Build Servers Dokumentation**

**Interaktive CLI- & Terminal-Simulation**

#### Dev All Concurrent

```bash
$ scripe dev all
SCRIPE Engine: Erfolgreich ausgeführt für [DevAll]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Backend Roslyn Build

```bash
$ scripe build backend --release
SCRIPE Engine: Erfolgreich ausgeführt für [BuildBe]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Frontend Turbopack

```bash
$ scripe build frontend
SCRIPE Engine: Erfolgreich ausgeführt für [BuildFe]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Production Boot

```bash
$ scripe start all --published
SCRIPE Engine: Erfolgreich ausgeführt für [Start]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Build Servers Dokumentation

### Build-Befehl

Kompiliert Monorepo-Ziele (Backend .NET 10, Frontend Next.js 16 oder Docs-Portal) mit aktivierter 'TreatWarningsAsErrors'-Option.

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

### Dev-Befehl

Startet gleichzeitige Entwicklungsserver mit Hot-Reload (dotnet watch für API auf :5001, Next.js Turbopack auf :3000, Docs auf :3002).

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

### Start-Befehl

Startet Release-Produktions-Builds von Backend-Diensten und Frontend-Anwendungen im Container-optimierten Standalone-Modus.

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
> **Build Servers Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für buildServers im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

