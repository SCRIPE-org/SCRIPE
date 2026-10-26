# Documentation Scaff Blueprint

Référence architecturale et manuel opérationnel complet pour scaffBlueprint au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour scaffBlueprint, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    bp(["Nœud Bp"])
    schema{{"Nœud Schema"}}
    ast(["Nœud Ast"])
    disk(["Nœud Disk"])
    bp -->|"Transition Validate"| schema
    schema -->|"Transition Compile"| ast
    ast -->|"Transition Emit"| disk
```

**Simulation Interactive de CLI & Terminal**

#### Validate Blueprint

```bash
$ scripe blueprint validate ./blueprints/billing.json
Moteur SCRIPE : Exécution réussie pour [Val]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reverse Engineer

```bash
$ scripe blueprint init -m Logistics
Moteur SCRIPE : Exécution réussie pour [Init]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Monorepo Rebrand

```bash
$ scripe rebrand --name "SCRIPE" --confirm
Moteur SCRIPE : Exécution réussie pour [Rebrand]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Codegen Gate

```bash
$ scripe verify-codegen --quick
Moteur SCRIPE : Exécution réussie pour [Verify]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Scaff Blueprint

### Commande Validate

Exécute la commande d'entreprise Validate avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe blueprint validate [file] [--all]

# Real-world usage:
$ scripe blueprint validate .scripe/blueprints/venue.json
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [file] | string (filepath) | - | Path to .scripe-blueprint.json file to validate |
| --all | boolean | false | Scan and validate all blueprints inside .scripe/blueprints/ |

### Commande Init

Exécute la commande d'entreprise Init avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe blueprint init -m <Module>

# Real-world usage:
$ scripe blueprint init -m Logistics
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string (required) | - | Existing module to inspect and reverse-engineer into a blueprint manifest |

### Commande Rebrand

Exécute la commande d'entreprise Rebrand avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe rebrand -n <Name> [options]

# Real-world usage:
$ scripe rebrand -n "SCRIPE" --prefix "scripe" --domain "scripe.io" --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -n, --name <name> | string (required) | - | New enterprise brand name (e.g., SCRIPE) |
| --prefix <prefix> | string | lowercase name | Cookie, local-storage, and Redis key prefix |
| --domain <domain> | string | <name>.com | Default platform domain |
| --skip-rename | boolean | false | Skip renaming physical directories and .sln files |
| --dry-run | boolean | false | Preview replacement matches across all files |
| --confirm | boolean | false | Execute irreversible in-place replacement without prompt |

### Commande Verify

Exécute la commande d'entreprise Verify avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe verify-codegen [--quick]

# Real-world usage:
$ scripe verify-codegen --quick
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Run in-memory AST validation and skip slow compilation passes |

> [!NOTE]
> **Documentation Scaff Blueprint**
> 
> Référence architecturale et manuel opérationnel complet pour scaffBlueprint au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)
- [Documentation Code App](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

