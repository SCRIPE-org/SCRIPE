# Documentación de Quality Check

Referencia arquitectónica y manual operativo completo para qualityCheck dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para qualityCheck, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
Motor SCRIPE: Ejecutado exitosamente para [Check]. Artefactos generados verificados sin advertencias.
```

#### Linting (oxlint)

```bash
$ scripe lint --fix
Motor SCRIPE: Ejecutado exitosamente para [Lint]. Artefactos generados verificados sin advertencias.
```

#### Formatting (CSharpier)

```bash
$ scripe format --check
Motor SCRIPE: Ejecutado exitosamente para [Format]. Artefactos generados verificados sin advertencias.
```

#### Bundle Analyzer

```bash
$ scripe analyze frontend --size
Motor SCRIPE: Ejecutado exitosamente para [Analyze]. Artefactos generados verificados sin advertencias.
```

## Documentación de Quality Check

### Comando Check

La puerta de calidad universal: ejecuta linting, formateo, compilación backend, frontend, suite de pruebas y auditoría de locales.

<!-- Syntax & Example -->
```bash
$ scripe check [--quick] [--fix] [--json]

# Real-world usage:
$ scripe check --fix
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Fast mode: run linting + compilation only, skipping test execution |
| --fix | boolean | false | Automatically auto-fix lint and code formatting violations before verifying |
| --json | boolean | false | Structured JSON audit output for pull request gatekeepers |

### Comando Lint

Ejecuta Oxlint y ESLint en el código TypeScript del frontend aplicando accesibilidad y patrones modernos de React.

<!-- Syntax & Example -->
```bash
$ scripe lint [target] [--fix] [--dry-run]

# Real-world usage:
$ scripe lint frontend --fix
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | all | Target codebase subsystem |
| --fix | boolean | false | Auto-fix detected stylistic issues in place |
| --dry-run | boolean | false | Preview what --fix would change without modifying files |

### Comando Format

Formatea todo el código fuente (.cs, .ts, .tsx, .json, .md) según las reglas de estilo del repositorio.

<!-- Syntax & Example -->
```bash
$ scripe format [target] [--check] [--dry-run]

# Real-world usage:
$ scripe format --check
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | all | Target subsystem |
| --check | boolean | false | Verify-only mode (fails with non-zero exit code if unformatted) |
| --dry-run | boolean | false | Show unified diff of unformatted files |

### Comando Analyze

Ejecuta analizadores de paquetes de Webpack y Turbopack para visualizar tamaños de fragmentos de JavaScript.

<!-- Syntax & Example -->
```bash
$ scripe analyze [target] [--size] [--deps]

# Real-world usage:
$ scripe analyze frontend --size
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | frontend | Target subsystem |
| --size | boolean | true | Show bundle size table and Next.js route chunks |
| --deps | boolean | false | Show dependency count breakdown per module |

> [!NOTE]
> **Documentación de Quality Check**
> 
> Referencia arquitectónica y manual operativo completo para qualityCheck dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

