# Documentación de Arch Intel

Referencia arquitectónica y manual operativo completo para archIntel dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para archIntel, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    ast(["Nodo Ast"])
    rules{{"Nodo Rules"}}
    matrix(["Nodo Matrix"])
    gate(["Nodo Gate"])
    ast -->|"Transición Parse"| rules
    rules -->|"Transición Evaluate"| matrix
    matrix -->|"Transición Enforce"| gate
```

**Simulación Interactiva de CLI y Terminal**

#### Clean Arch Verification

```bash
$ scripe arch-check --changed --base origin/development
Motor SCRIPE: Ejecutado exitosamente para [Arch]. Artefactos generados verificados sin advertencias.
```

#### Module Dependency Graph

```bash
$ scripe graph --format mermaid
Motor SCRIPE: Ejecutado exitosamente para [Graph]. Artefactos generados verificados sin advertencias.
```

#### Dead Code Detection

```bash
$ scripe unused --all
Motor SCRIPE: Ejecutado exitosamente para [Unused]. Artefactos generados verificados sin advertencias.
```

#### CQRS Benchmarks

```bash
$ scripe benchmark --iterations 5000
Motor SCRIPE: Ejecutado exitosamente para [Bench]. Artefactos generados verificados sin advertencias.
```

## Documentación de Arch Intel

### Comando ArchCheck

Escanea el monorepo contra las invariantes de límites de Arquitectura Limpia, verificando cero dependencias internas ilegales desde Dominio a capas externas.

<!-- Syntax & Example -->
```bash
$ scripe arch-check [--target all|frontend|backend|mobile] [--depth quick|standard|deep] [--rules <ids...>] [--changed] [--base <ref>] [--export html|docx|json] [--fix] [--json]

# Real-world usage (99 active rules: 50 BE, 44 FE, 5 MO):
$ scripe arch-check --changed --base origin/development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --target <target> | all | frontend | backend | mobile | all | Scope audit to backend (BE-000..051), frontend (FE-001..047), or mobile (MO-001..005) |
| --depth <depth> | quick | standard | deep | deep | Scan depth from structural checks to full AST/security rules |
| --rules <rules...> | string[] | all | Run specific rules (e.g. BE-043,BE-044,BE-045,FE-037) |
| --changed / --base <ref> | boolean / string | false | Scope reported violations to PR-changed files against git base ref |
| --export <fmt> / -o <dir> | docx | html | json | - | Export compliance report or emit JSON to stdout (--json) |
| --fix | boolean | false | Auto-remediate supported frontend barrel/import findings |

### Comando Search

Realiza una búsqueda semántica basada en AST en todas las entidades, manejadores CQRS y endpoints sin ruido de archivos generados.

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

### Comando Graph

Genera un grafo visual interactivo de dependencias de todos los ensamblados C# y submódulos frontend Vite + TanStack Router en formato Mermaid, texto o JSON.

<!-- Syntax & Example -->
```bash
$ scripe graph [--format mermaid|text|json] [--json]

# Real-world usage:
$ scripe graph --format mermaid
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --format <fmt> | mermaid | text | json | mermaid | Output dependency graph diagram format |
| --json | boolean | false | Emit machine-readable adjacency graph JSON |

### Comando Unused

Escanea el monorepo en busca de código muerto, exportaciones no utilizadas, DTO huérfanos y repositorios de base de datos sin referencia.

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

### Comando Benchmark

Ejecuta micro-benchmarks en rutas críticas para detectar regresiones de memoria y rendimiento.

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

### Comando DocsSync

Sincroniza la documentación markdown y contratos OpenAPI con modelos cliente TypeScript y esquemas Zod.

<!-- Syntax & Example -->
```bash
$ scripe docs <sync|validate|coverage|health|stats|list|search|diff|open|new|export|clean|ci> [options]

# Sync dev-tools across all 7 languages & run CI drift gate:
$ scripe docs sync --category dev-tools --lang all
$ scripe docs export --format pdf --book --toc --lang en
$ scripe docs ci --fail-on-drift --fail-on-orphans
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| sync / validate / coverage / health | subcommand | - | Compile Portal TS sources to 7-language Markdown, audit quality, and score pages (0–100) |
| export --format <md|html|pdf|docx> | subcommand | - | Export single pages or full --book bundles with --toc, --cover, and --theme |
| list / search / diff / open / new / clean | subcommand | - | Browse, full-text search, diff, scaffold, or prune generated docs |
| ci --fail-on-drift | subcommand | - | CI gate exiting 1 on drift, orphans, missing coverage, or low health |

> [!NOTE]
> **Documentación de Arch Intel**
> 
> Referencia arquitectónica y manual operativo completo para archIntel dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

