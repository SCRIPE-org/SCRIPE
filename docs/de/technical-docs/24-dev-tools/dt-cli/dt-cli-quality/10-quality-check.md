# Quality Check Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für qualityCheck im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für qualityCheck mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
SCRIPE Engine: Erfolgreich ausgeführt für [Check]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Linting (oxlint + Roslynator)

```bash
$ scripe lint --fix
SCRIPE Engine: Erfolgreich ausgeführt für [Lint]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Formatting (CSharpier + oxfmt)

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

### Lint-Befehl

Führt Oxlint (TypeScript) und Roslynator (C#) über Frontend-TypeScript-Code aus, um Barrierefreiheit und moderne React-Muster durchzusetzen.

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

### Format-Befehl

Formatiert den gesamten Quellcode (.cs, .ts, .tsx, .json, .md) gemäß den Repository-Styling-Regeln.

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

### Analyze-Befehl

Führt Webpack- und Vite-Bundle-Analyzer aus, um JavaScript-Chunk-Größen und Split-Points zu visualisieren.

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
> **Quality Check Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für qualityCheck im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

