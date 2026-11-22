# Documentation Packages Env

Référence architecturale et manuel opérationnel complet pour packagesEnv au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour packagesEnv, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    root(["Nœud Root"])
    nuget(["Nœud Nuget"])
    pnpm{{"Nœud Pnpm"}}
    cache(["Nœud Cache"])
    root -->|"Transition RestoreBe"| nuget
    root -->|"Transition RestoreFe"| pnpm
    pnpm -->|"Transition Cache"| cache
```

**Simulation Interactive de CLI & Terminal**

#### Restore Monorepo

```bash
$ scripe restore --frozen
Moteur SCRIPE : Exécution réussie pour [Restore]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Deep Cleanup

```bash
$ scripe clean --deep
Moteur SCRIPE : Exécution réussie pour [Clean]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Layered Package Add

```bash
$ scripe add backend FluentValidation -m Billing -l Application
Moteur SCRIPE : Exécution réussie pour [Add]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Outdated Audit

```bash
$ scripe outdated --json
Moteur SCRIPE : Exécution réussie pour [Outdated]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Packages Env

### Commande Restore

Exécute la commande d'entreprise Restore avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe install [target] / $ scripe restore [target] [--frozen]

# Real-world usage:
$ scripe restore --frozen
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | all | Subsystem to restore |
| --frozen | boolean | false | Enforce frozen lockfile check in CI pipeline |

### Commande Clean

Exécute la commande d'entreprise Clean avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe clean [target] [--deep] [--dry-run]

# Real-world usage:
$ scripe clean --deep
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | backend | frontend | docs | docker | all | Target cleanup area |
| --deep | boolean | false | Also purge node_modules and global NuGet caches |
| --dry-run | boolean | false | Preview directories and total megabytes that would be deleted |

### Commande AddPkg

Exécute la commande d'entreprise AddPkg avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe add <target> <packages...> [options] / $ scripe remove-pkg <target> <packages...>

# Real-world usage:
$ scripe add backend Polly -m Billing -l Infrastructure
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | frontend | backend | cli | - | Target platform subsystem |
| <packages...> | string (space-separated) | - | Package names to add or remove |
| -D, --dev | boolean | false | Install as devDependency (frontend only) |
| -m, --module <name> | string | - | Target backend module (required for backend) |
| -l, --layer <layer> | Domain | Application | Infrastructure | Application | Specific Clean Architecture layer csproj to mutate |
| --dry-run | boolean | false | Preview dependency mutations |

### Commande Outdated

Exécute la commande d'entreprise Outdated avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe outdated [target] [--json] / $ scripe deps [target] [--tree]

# Real-world usage:
$ scripe deps backend -m Billing --tree
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | cli | docs | all | Target scope |
| --json | boolean | false | Machine-readable JSON output for CI pipeline |
| --tree | boolean | false | Render hierarchical visual dependency tree in terminal |

> [!NOTE]
> **Documentation Packages Env**
> 
> Référence architecturale et manuel opérationnel complet pour packagesEnv au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

