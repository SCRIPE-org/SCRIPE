# Documentación de Build Servers

Referencia arquitectónica y manual operativo completo para buildServers dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para buildServers, detallando flujos de trabajo, parámetros y puertas de verificación.

**Documentación de Build Servers**

**Simulación Interactiva de CLI y Terminal**

#### Dev All Concurrent

```bash
$ scripe dev all
Motor SCRIPE: Ejecutado exitosamente para [DevAll]. Artefactos generados verificados sin advertencias.
```

#### Backend Roslyn Build

```bash
$ scripe build backend --release
Motor SCRIPE: Ejecutado exitosamente para [BuildBe]. Artefactos generados verificados sin advertencias.
```

#### Frontend Turbopack

```bash
$ scripe build frontend
Motor SCRIPE: Ejecutado exitosamente para [BuildFe]. Artefactos generados verificados sin advertencias.
```

#### Production Boot

```bash
$ scripe start all --published
Motor SCRIPE: Ejecutado exitosamente para [Start]. Artefactos generados verificados sin advertencias.
```

## Documentación de Build Servers

### Comando Build

Compila objetivos del monorepo (backend .NET 10, frontend Next.js 16 o portal de documentación) con TreatWarningsAsErrors activado.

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

### Comando Dev

Inicia servidores de desarrollo concurrentes con recarga en caliente (dotnet watch en :5001, Next.js Turbopack en :3000, docs en :3002).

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

### Comando Start

Inicia compilaciones de producción de servicios backend y aplicaciones frontend en modo independiente optimizado para contenedores.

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
> **Documentación de Build Servers**
> 
> Referencia arquitectónica y manual operativo completo para buildServers dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

