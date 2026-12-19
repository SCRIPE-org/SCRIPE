# Documentación de Quality Check

Referencia arquitectónica y manual operativo completo para qualityCheck dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para qualityCheck, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
Motor SCRIPE: Ejecutado exitosamente para [Check]. Artefactos generados verificados sin advertencias.
```

#### Linting (oxlint + Roslynator)

```bash
$ scripe lint --fix
Motor SCRIPE: Ejecutado exitosamente para [Lint]. Artefactos generados verificados sin advertencias.
```

#### Formatting (CSharpier + oxfmt)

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
$ scripe check [--quick] [--fix] [--changed] [--base <ref>] [--verify-seed] [--skip-db-diff] [--json]

# Real-world usage:
$ scripe check --quick --changed --base origin/development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Fast mode: run linting, formatting, compilation, locales, and EF diff without full test suites |
| --fix | boolean | false | Auto-fix lint and formatting violations before verifying |
| --changed | boolean | false | Scope lint, format, and arch-check checks to files changed in git |
| --base <ref> | string | auto | Git base ref for --changed PR scoping (e.g. origin/development) |
| --verify-seed / --skip-db-diff | boolean | false | Run 2x idempotent seeding check or skip EF pending-model check |
| --json | boolean | false | Structured JSON audit output for CI pipelines |

### Comando Lint

Ejecuta Oxlint (TypeScript) y Roslynator (C#) en el código TypeScript del frontend aplicando accesibilidad y patrones modernos de React.

<!-- Syntax & Example -->
```bash
$ scripe lint [target] [--fix] [--changed] [--base <ref>] [--oxc] [--roslynator] [--dry-run]

# Real-world usage:
$ scripe lint frontend --fix
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | mobile | all | Target subsystem (oxlint for TS, Roslynator for C#, dart analyze for mobile) |
| --fix | boolean | false | Auto-fix detected issues in place |
| --changed / --base <ref> | boolean / string | false | Scope lint to branch-changed files only |
| --oxc / --roslynator | boolean | false | Explicitly invoke oxlint or Roslynator pass |
| --dry-run | boolean | false | Preview what --fix would change without modifying files |

### Comando Format

Formatea todo el código fuente (.cs, .ts, .tsx, .json, .md) según las reglas de estilo del repositorio.

<!-- Syntax & Example -->
```bash
$ scripe format [target] [--check] [--changed] [--base <ref>] [--csharpier] [--dry-run]

# Real-world usage:
$ scripe format --check --changed --base origin/development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | mobile | all | Target subsystem (CSharpier for C#, oxfmt+oxlint for TS, dart format for mobile) |
| --check | boolean | false | Verify-only mode (exits non-zero if unformatted) |
| --changed / --base <ref> | boolean / string | false | Format or verify only files modified against the git base ref |
| --csharpier / --dry-run | boolean | false | Target CSharpier directly or preview changes without writing |

### Comando Analyze

Ejecuta analizadores de paquetes de Webpack y Vite para visualizar tamaños de fragmentos de JavaScript.

<!-- Syntax & Example -->
```bash
$ scripe analyze [target] [--size] [--deps]

# Real-world usage:
$ scripe analyze frontend --size
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | frontend | Target subsystem |
| --size | boolean | true | Show bundle size table and Vite + TanStack Router route chunks |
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

