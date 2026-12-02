# Documentation Quality Check

Référence architecturale et manuel opérationnel complet pour qualityCheck au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour qualityCheck, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
Moteur SCRIPE : Exécution réussie pour [Check]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Linting (oxlint)

```bash
$ scripe lint --fix
Moteur SCRIPE : Exécution réussie pour [Lint]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Formatting (CSharpier)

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
$ scripe check [--quick] [--fix] [--json]

# Real-world usage:
$ scripe check --fix
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Fast mode: run linting + compilation only, skipping test execution |
| --fix | boolean | false | Automatically auto-fix lint and code formatting violations before verifying |
| --json | boolean | false | Structured JSON audit output for pull request gatekeepers |

### Commande Lint

Exécute Oxlint et ESLint sur le code TypeScript frontend pour appliquer l'accessibilité et les modèles React modernes.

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

### Commande Format

Formate tout le code source (.cs, .ts, .tsx, .json, .md) selon les règles de style du dépôt.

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

### Commande Analyze

Exécute les analyseurs de paquets Webpack et Turbopack pour visualiser la taille des fragments JavaScript.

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
> **Documentation Quality Check**
> 
> Référence architecturale et manuel opérationnel complet pour qualityCheck au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

