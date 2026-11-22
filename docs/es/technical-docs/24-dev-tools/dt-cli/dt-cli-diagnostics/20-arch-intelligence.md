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
$ scripe arch-check --strict
Motor SCRIPE: Ejecutado exitosamente para [Arch]. Artefactos generados verificados sin advertencias.
```

#### Module Dependency Graph

```bash
$ scripe graph --svg ./dist/graph.svg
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
$ scripe arch-check [--target frontend|backend] [--json] [--strict]

# Real-world usage:
$ scripe arch-check --strict
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --target <target> | frontend | backend | all | all | Scope architecture enforcement to specific layer |
| --json | boolean | false | Output dependency graph violations as structured JSON |
| --strict | boolean | false | Fail immediately if Domain imports Application, or View imports IApiService |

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

Genera un grafo visual interactivo de dependencias de todos los ensamblados C# y submódulos frontend Next.js en formato DOT o JSON.

<!-- Syntax & Example -->
```bash
$ scripe graph [--format dot|json|svg] [--out <path>]

# Real-world usage:
$ scripe graph --format svg --out ./dist/modules.svg
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --format <fmt> | dot | json | svg | dot | Output diagram format for visual graph visualization |
| --out <path> | string (filepath) | - | Destination file path for generated module dependency diagram |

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
$ scripe docs sync [--validate] [--coverage]

# Real-world usage:
$ scripe docs sync --validate
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --validate | boolean | false | Assert all TypeScript symbols and API routes match documentation specs |
| --coverage | boolean | false | Calculate documentation coverage percentage across all platform modules |

> [!NOTE]
> **Documentación de Arch Intel**
> 
> Referencia arquitectónica y manual operativo completo para archIntel dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

