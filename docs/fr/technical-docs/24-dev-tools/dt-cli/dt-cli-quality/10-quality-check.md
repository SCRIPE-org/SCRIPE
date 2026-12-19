# Documentation Quality Check

Référence architecturale et manuel opérationnel complet pour qualityCheck au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour qualityCheck, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
Moteur SCRIPE : Exécution réussie pour [Check]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Linting (oxlint + Roslynator)

```bash
$ scripe lint --fix
Moteur SCRIPE : Exécution réussie pour [Lint]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Formatting (CSharpier + oxfmt)

```bash
$ scripe format --check
Moteur SCRIPE : Exécution réussie pour [Format]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Bundle Analyzer

```bash
$ scripe analyze frontend --size
Moteur SCRIPE : Exécution réussie pour [Analyze]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Quality Check

### Commande Check

La porte de qualité universelle : exécute le linting, le formatage, le build backend et frontend, les tests et l'audit de locales.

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

### Commande Lint

Exécute Oxlint (TypeScript) et Roslynator (C#) sur le code TypeScript frontend pour appliquer l'accessibilité et les modèles React modernes.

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

### Commande Format

Formate tout le code source (.cs, .ts, .tsx, .json, .md) selon les règles de style du dépôt.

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

### Commande Analyze

Exécute les analyseurs de paquets Webpack et Vite pour visualiser la taille des fragments JavaScript.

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
> **Documentation Quality Check**
> 
> Référence architecturale et manuel opérationnel complet pour qualityCheck au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

