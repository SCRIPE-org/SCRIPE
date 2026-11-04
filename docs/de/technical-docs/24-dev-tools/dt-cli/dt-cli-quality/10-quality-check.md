# Quality Check Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für qualityCheck im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für qualityCheck mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
SCRIPE Engine: Erfolgreich ausgeführt für [Check]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Linting (oxlint)

```bash
$ scripe lint --fix
SCRIPE Engine: Erfolgreich ausgeführt für [Lint]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Formatting (CSharpier)

```bash
$ scripe format --check
SCRIPE Engine: Erfolgreich ausgeführt für [Format]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Bundle Analyzer

```bash
$ scripe analyze frontend --size
SCRIPE Engine: Erfolgreich ausgeführt für [Analyze]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Quality Check Dokumentation

### Check-Befehl

Das universelle Qualitätstor: Führt Linting, Formatierung, Backend-Build, Frontend-Build, Tests und Locale-Audit aus.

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

### Lint-Befehl

Führt Oxlint und ESLint über Frontend-TypeScript-Code aus, um Barrierefreiheit und moderne React-Muster durchzusetzen.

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

### Format-Befehl

Formatiert den gesamten Quellcode (.cs, .ts, .tsx, .json, .md) gemäß den Repository-Styling-Regeln.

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

### Analyze-Befehl

Führt Webpack- und Turbopack-Bundle-Analyzer aus, um JavaScript-Chunk-Größen und Split-Points zu visualisieren.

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
> **Quality Check Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für qualityCheck im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

