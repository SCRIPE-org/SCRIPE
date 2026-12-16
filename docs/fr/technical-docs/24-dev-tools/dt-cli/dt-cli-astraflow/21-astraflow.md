# AstraFlow CLI

Installez, appelez et automatisez l'outil dotnet AstraFlow.Cli avec scripe astraflow : inspect, validate, report, diff, graph, scan, baselines, porte de comparaison CI, export groupé et doctor.

AstraFlow fournit un outil dotnet, AstraFlow.Cli (commande astraflow, version 2.3.0), qui inspecte statiquement le code à la recherche de handlers, notifications, règles de mapping et projections AstraFlow. SCRIPE l'encapsule sous scripe astraflow : la version de l'outil reste épinglée au backend, chaque commande cible SCRIPE-Backend par défaut, et les résultats peuvent être enregistrés, comparés et exportés.

Il existe trois familles de commandes : cycle de vie (install, update, uninstall, status, versions), passthrough (inspect, validate, report, diff, graph, scan, run) et workflows SCRIPE (baseline, baselines, compare, export, doctor). Tout est aussi disponible visuellement dans SCRIPE Studio, sur la page AstraFlow.

## Carte des commandes

| Commande | Type | Rôle |
| --- | --- | --- |
| scripe astraflow install | Cycle de vie | Installe AstraFlow.Cli comme outil dotnet global. Sans --tool-version, la version épinglée dans SCRIPE-Backend/Directory.Packages.props est installée. |
| scripe astraflow update | Cycle de vie | Met à jour AstraFlow.Cli vers la version épinglée ou celle donnée par --tool-version. |
| scripe astraflow uninstall | Cycle de vie | Désinstalle l'outil dotnet AstraFlow.Cli. |
| scripe astraflow status | Cycle de vie | Affiche la version installée d'AstraFlow CLI à côté de la version épinglée. |
| scripe astraflow versions | Cycle de vie | Liste les versions épinglées de la famille de paquets AstraFlow. |
| scripe astraflow inspect | Passthrough | Inspecte les handlers, notifications, mappings ou projections. Passez l'un des quatre types et/ou un chemin ; sans type, toutes les sections sont rapportées. |
| scripe astraflow validate | Passthrough | Valide les enregistrements et plans de mapping AstraFlow. Le code de sortie vaut 1 uniquement si le chemin n'existe pas ou si une cible .json n'est pas un JSON valide. |
| scripe astraflow report | Passthrough | Génère le rapport AstraFlow complet : handlers, notifications, mappings, projections et constats. |
| scripe astraflow diff | Passthrough | Compare deux rapports JSON via leurs ensembles section:id et liste ce qui a été ajouté et supprimé. |
| scripe astraflow graph | Passthrough | Exporte le graphe des handlers et mappings en Mermaid (par défaut) ou DOT. |
| scripe astraflow scan | Passthrough | Analyse les fichiers .cs et .csproj à la recherche d'usages de MediatR et AutoMapper migrables vers AstraFlow. |
| scripe astraflow run | Passthrough | Exécute n'importe quelle commande brute d'AstraFlow CLI. Tout ce qui suit -- est transmis tel quel à astraflow. |
| scripe astraflow baseline | Workflow | Produit un rapport JSON et l'enregistre comme baseline nommée dans .scripe/astraflow/baselines/<name>.json. |
| scripe astraflow baselines | Workflow | Liste les baselines enregistrées. |
| scripe astraflow compare | Workflow | Produit un rapport frais et le compare à une baseline enregistrée. Avec --fail-on-change, il devient une porte CI qui sort avec 1 dès qu'un élément est ajouté ou supprimé. |
| scripe astraflow export | Workflow | Écrit tous les formats de rapport (json, md, sarif, txt), les deux formats de graphe (mmd, dot), scan.json et validate.json dans un dossier, par défaut reports/astraflow/<timestamp>. |
| scripe astraflow doctor | Workflow | Vérifie le SDK .NET, si la CLI est installée et synchronisée, l'alignement de la famille de paquets, la gestion centralisée des paquets sans versions codées en dur, l'isolation des générateurs (PrivateAssets=all) et les références héritées à MediatR/AutoMapper. |

## Commandes de cycle de vie

### scripe astraflow install

Installe AstraFlow.Cli comme outil dotnet global. Sans --tool-version, la version épinglée dans SCRIPE-Backend/Directory.Packages.props est installée.

<!-- Syntax & Example -->
```bash
$ scripe astraflow install [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow install --dry-run
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | Installe ou met à jour vers cette version exacte au lieu de la version épinglée. |
| --dry-run | boolean | false | Affiche la commande sous-jacente au lieu de l'exécuter. |

### scripe astraflow update

Met à jour AstraFlow.Cli vers la version épinglée ou celle donnée par --tool-version.

<!-- Syntax & Example -->
```bash
$ scripe astraflow update [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow update --tool-version 2.4.7
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | Installe ou met à jour vers cette version exacte au lieu de la version épinglée. |
| --dry-run | boolean | false | Affiche la commande sous-jacente au lieu de l'exécuter. |

### scripe astraflow uninstall

Désinstalle l'outil dotnet AstraFlow.Cli.

<!-- Syntax & Example -->
```bash
$ scripe astraflow uninstall [--dry-run]

# Example:
$ scripe astraflow uninstall --dry-run
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| --dry-run | boolean | false | Affiche la commande sous-jacente au lieu de l'exécuter. |

### scripe astraflow status

Affiche la version installée d'AstraFlow CLI à côté de la version épinglée.

<!-- Syntax & Example -->
```bash
$ scripe astraflow status [--json]

# Example:
$ scripe astraflow status --json
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Émet du JSON lisible par machine. |

### scripe astraflow versions

Liste les versions épinglées de la famille de paquets AstraFlow.

<!-- Syntax & Example -->
```bash
$ scripe astraflow versions [--json]

# Example:
$ scripe astraflow versions --json
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Émet du JSON lisible par machine. |

## Commandes d'analyse (passthrough)

### scripe astraflow inspect

Inspecte les handlers, notifications, mappings ou projections. Passez l'un des quatre types et/ou un chemin ; sans type, toutes les sections sont rapportées.

<!-- Syntax & Example -->
```bash
$ scripe astraflow inspect [handlers|notifications|mappings|projections] [path] [--detail] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow inspect handlers --detail -o markdown --out handlers.md
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| [target...] | string | SCRIPE-Backend | handlers, notifications, mappings ou projections, éventuellement suivi d'un chemin. |
| --detail | boolean | false | Inclut les lignes détaillées dans la sortie d'inspection. |
| -o, --output <fmt> | enum | json | Format de sortie : json, markdown, sarif ou text. Défaut d'AstraFlow : json. |
| --out <file> | path | - | Enregistre la sortie dans ce fichier. |
| --dry-run | boolean | false | Affiche la commande sous-jacente au lieu de l'exécuter. |

### scripe astraflow validate

Valide les enregistrements et plans de mapping AstraFlow. Le code de sortie vaut 1 uniquement si le chemin n'existe pas ou si une cible .json n'est pas un JSON valide.

<!-- Syntax & Example -->
```bash
$ scripe astraflow validate [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow validate -o sarif --out validate.sarif
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Dossier ou fichier à analyser. Défaut : SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Format de sortie : json, markdown, sarif ou text. Défaut d'AstraFlow : json. |
| --out <file> | path | - | Enregistre la sortie dans ce fichier. |
| --dry-run | boolean | false | Affiche la commande sous-jacente au lieu de l'exécuter. |

### scripe astraflow report

Génère le rapport AstraFlow complet : handlers, notifications, mappings, projections et constats.

<!-- Syntax & Example -->
```bash
$ scripe astraflow report [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow report -o json --out report.json
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Dossier ou fichier à analyser. Défaut : SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Format de sortie : json, markdown, sarif ou text. Défaut d'AstraFlow : json. |
| --out <file> | path | - | Enregistre la sortie dans ce fichier. |
| --dry-run | boolean | false | Affiche la commande sous-jacente au lieu de l'exécuter. |

### scripe astraflow diff

Compare deux rapports JSON via leurs ensembles section:id et liste ce qui a été ajouté et supprimé.

<!-- Syntax & Example -->
```bash
$ scripe astraflow diff <before.json> <after.json> [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow diff before.json after.json -o markdown
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| <before> | path | - | Rapport JSON antérieur (obligatoire). |
| <after> | path | - | Rapport JSON postérieur (obligatoire). |
| -o, --output <fmt> | enum | json | Format de sortie : json, markdown ou text. Défaut d'AstraFlow : json. |
| --out <file> | path | - | Enregistre la sortie dans ce fichier. |
| --dry-run | boolean | false | Affiche la commande sous-jacente au lieu de l'exécuter. |

### scripe astraflow graph

Exporte le graphe des handlers et mappings en Mermaid (par défaut) ou DOT.

<!-- Syntax & Example -->
```bash
$ scripe astraflow graph [path] [--format mermaid|dot] [--direction TB|LR] [--cluster] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow graph --format mermaid --direction LR --cluster --out graph.mmd
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Dossier ou fichier à analyser. Défaut : SCRIPE-Backend. |
| --format <fmt> | enum | mermaid | Format du graphe : mermaid ou dot. Défaut d'AstraFlow : mermaid. |
| --direction <dir> | enum | - | Sens de la mise en page : TB (haut en bas) ou LR (gauche à droite). |
| --cluster | boolean | false | Regroupe les nœuds du graphe en clusters par module. |
| --out <file> | path | - | Enregistre la sortie dans ce fichier. |
| --dry-run | boolean | false | Affiche la commande sous-jacente au lieu de l'exécuter. |

### scripe astraflow scan

Analyse les fichiers .cs et .csproj à la recherche d'usages de MediatR et AutoMapper migrables vers AstraFlow.

<!-- Syntax & Example -->
```bash
$ scripe astraflow scan [path] [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow scan -o markdown --out migration-candidates.md
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Dossier ou fichier à analyser. Défaut : SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Format de sortie : json, markdown ou text. Défaut d'AstraFlow : json. |
| --out <file> | path | - | Enregistre la sortie dans ce fichier. |
| --dry-run | boolean | false | Affiche la commande sous-jacente au lieu de l'exécuter. |

### scripe astraflow run

Exécute n'importe quelle commande brute d'AstraFlow CLI. Tout ce qui suit -- est transmis tel quel à astraflow.

<!-- Syntax & Example -->
```bash
$ scripe astraflow run [--dry-run] -- <raw astraflow args>

# Example:
$ scripe astraflow run -- inspect handlers .\SCRIPE-Backend\src --detail
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| <args...> | string[] | - | Arguments bruts transmis à astraflow (obligatoires, après --). |
| --dry-run | boolean | false | Affiche la commande sous-jacente au lieu de l'exécuter. |

## Commandes de workflow SCRIPE

### scripe astraflow baseline

Produit un rapport JSON et l'enregistre comme baseline nommée dans .scripe/astraflow/baselines/<name>.json.

<!-- Syntax & Example -->
```bash
$ scripe astraflow baseline [name] [path] [--json]

# Example:
$ scripe astraflow baseline before-refactor
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| [name] | string | baseline | Nom de la baseline. Lettres, chiffres, point, tiret ou tiret bas (64 max). Défaut : baseline. |
| [path] | path | SCRIPE-Backend | Dossier ou fichier à analyser. Défaut : SCRIPE-Backend. |
| --json | boolean | false | Émet du JSON lisible par machine. |

### scripe astraflow baselines

Liste les baselines enregistrées.

<!-- Syntax & Example -->
```bash
$ scripe astraflow baselines [--json]

# Example:
$ scripe astraflow baselines --json
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Émet du JSON lisible par machine. |

### scripe astraflow compare

Produit un rapport frais et le compare à une baseline enregistrée. Avec --fail-on-change, il devient une porte CI qui sort avec 1 dès qu'un élément est ajouté ou supprimé.

<!-- Syntax & Example -->
```bash
$ scripe astraflow compare [name] [path] [-o json|markdown|text] [--fail-on-change] [--json]

# Example:
$ scripe astraflow compare before-refactor --fail-on-change
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| [name] | string | baseline | Nom de la baseline. Lettres, chiffres, point, tiret ou tiret bas (64 max). Défaut : baseline. |
| [path] | path | SCRIPE-Backend | Dossier ou fichier à analyser. Défaut : SCRIPE-Backend. |
| -o, --output <fmt> | enum | summary | Format de sortie : json, markdown ou text. Sans lui, un résumé est affiché. |
| --fail-on-change | boolean | false | Sort avec 1 si quelque chose a été ajouté ou supprimé par rapport à la baseline (porte CI). |
| --json | boolean | false | Émet du JSON lisible par machine. |

### scripe astraflow export

Écrit tous les formats de rapport (json, md, sarif, txt), les deux formats de graphe (mmd, dot), scan.json et validate.json dans un dossier, par défaut reports/astraflow/<timestamp>.

<!-- Syntax & Example -->
```bash
$ scripe astraflow export [path] [--out <dir>] [--json]

# Example:
$ scripe astraflow export --out reports/astraflow/release-2026-11
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| [path] | path | SCRIPE-Backend | Dossier ou fichier à analyser. Défaut : SCRIPE-Backend. |
| --out <dir> | path | reports/astraflow/<timestamp> | Dossier de sortie. Défaut : reports/astraflow/<timestamp>. |
| --json | boolean | false | Émet du JSON lisible par machine. |

### scripe astraflow doctor

Vérifie le SDK .NET, si la CLI est installée et synchronisée, l'alignement de la famille de paquets, la gestion centralisée des paquets sans versions codées en dur, l'isolation des générateurs (PrivateAssets=all) et les références héritées à MediatR/AutoMapper.

<!-- Syntax & Example -->
```bash
$ scripe astraflow doctor [--json]

# Example:
$ scripe astraflow doctor --json
```

| Paramètre / Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Émet du JSON lisible par machine. |

## Workflow recommandé

Installez une fois, enregistrez une baseline avant un refactoring, modifiez le code, comparez pour voir exactement quels handlers, notifications, mappings ou projections ont été ajoutés ou supprimés, puis exportez le lot de preuves complet.

```mermaid
graph LR
    install(["install"])
    baseline(["baseline"])
    change{{"Modifier le code"}}
    compare(["compare"])
    export(["export"])
    install -->|"Version épinglée"| baseline
    baseline -->|"Instantané enregistré"| change
    change -->|"Ajouté / supprimé"| compare
    compare -->|"Lot de preuves"| export
```

<!-- Workflow -->
```bash
$ scripe astraflow install
$ scripe astraflow baseline before-refactor
# ... change code ...
$ scripe astraflow compare before-refactor
$ scripe astraflow export
```

## Codes de sortie

| Code de sortie | Quand |
| --- | --- |
| 0 | Succès. |
| 1 | Toute commande passthrough : le code de sortie d'astraflow est propagé tel quel. |
| 1 | validate : uniquement si le chemin n'existe pas ou si une cible .json est invalide. |
| 1 | compare --fail-on-change : le rapport diffère de la baseline. Aussi si le nom est invalide ou si le fichier de baseline n'existe pas. |
| 1 | export : au moins une entrée d'export a échoué. |
| 1 | doctor : au moins un contrôle est en échec. Les avertissements ne modifient pas le code de sortie. |
| 1 | baseline / compare : nom de baseline invalide ou échec du rapport sous-jacent. |

## Structure du rapport JSON

Tous les rapports JSON d'AstraFlow CLI ont la même forme, sur laquelle reposent baseline, compare et la vue de résultats de Studio. diff compare les identifiants d'éléments comme des ensembles <section>:<id>.

<!-- Report shape -->
```json
{
  "command": "report",
  "timestamp": "<ISO-8601>",
  "path": "<analyzed path>",
  "status": "<status>",
  "sections": [
    { "name": "<section>", "items": [ { "id": "File.cs:42:request-handler", "type": "<type>", "source": "<file>", "detail": "<detail>" } ] }
  ],
  "findings": [
    { "code": "<code>", "severity": "<severity>", "subject": "<subject>", "message": "<message>" }
  ]
}
```

## Recettes CI

Deux portes courantes : faire échouer le pipeline quand la surface des handlers change de façon inattendue, et publier du SARIF pour que les constats apparaissent dans l'analyse de code.

#### Compare gate

<!-- .github/workflows/astraflow.yml -->
```yaml
- name: Install AstraFlow CLI
  run: scripe astraflow install
- name: Fail when handlers / mappings changed
  run: scripe astraflow compare main-baseline --fail-on-change
```

#### SARIF upload

<!-- .github/workflows/astraflow-sarif.yml -->
```yaml
- name: Generate SARIF
  run: scripe astraflow validate -o sarif --out astraflow.sarif
- name: Upload SARIF
  uses: github/codeql-action/upload-sarif@v3
  with:
    sarif_file: astraflow.sarif
```

#### Evidence bundle

<!-- .github/workflows/astraflow-export.yml -->
```yaml
- name: Export AstraFlow evidence
  run: scripe astraflow export --out reports/astraflow/ci
- uses: actions/upload-artifact@v4
  with:
    name: astraflow-evidence
    path: reports/astraflow/ci
```

> [!NOTE]
> **Recettes CI**
> 
> Le fichier de baseline se trouve dans .scripe/astraflow/baselines/. Commitez-le (ou restaurez-le comme artefact CI) pour que compare ait une référence.

## À essayer

**Session AstraFlow CLI**

#### Status

```bash
$ scripe astraflow status --json
# Compare l'outil installé avec la version épinglée dans SCRIPE-Backend/Directory.Packages.props.
# --json affiche les mêmes données pour les scripts.
```

#### Report

```bash
$ scripe astraflow report --out report.json
# Mesuré sur SCRIPE-Backend/src (environ 6 secondes) :
#   952 handlers, 5 notifications, 6 mappings, 3 projections
# La sortie est du JSON sauf si -o est donné ; --out l'enregistre dans un fichier.
```

#### Compare

```bash
$ scripe astraflow compare before-refactor --fail-on-change
# 1) Produit un rapport maintenant. 2) Le compare à .scripe/astraflow/baselines/before-refactor.json.
# Avec --fail-on-change, le code de sortie vaut 1 si quelque chose a été ajouté ou supprimé.
# Les identifiants contiennent des numéros de ligne : insérer une ligne au-dessus d'un handler apparaît comme supprimé + ajouté.
```

#### Doctor

```bash
$ scripe astraflow doctor
# Sur ce dépôt, tous les contrôles passent sauf un avertissement :
#   WARN  1 file(s) still reference MediatR or AutoMapper
# Contrôles : SDK .NET, CLI installée et synchronisée, alignement de la famille de paquets,
# gestion centralisée des paquets, isolation des générateurs, références héritées à MediatR/AutoMapper.
```

#### Scan

```bash
$ scripe astraflow scan -o markdown
# Trouve l'usage de MediatR / AutoMapper dans les fichiers .cs et .csproj.
# Mesuré sur SCRIPE-Backend/src : environ 25 secondes, 1 candidat à la migration.
```

## Points d'attention et dépannage

> [!WARNING]
> **Les identifiants d'éléments incluent des numéros de ligne**
> 
> Les identifiants ressemblent à File.cs:42:request-handler. Insérer ou supprimer une ligne au-dessus d'un handler change son identifiant ; diff et compare le signalent donc comme supprimé plus ajouté alors que le handler n'a pas changé. Considérez les petites paires ajout/suppression dans un même fichier comme du bruit et rafraîchissez la baseline après de grosses modifications.

> [!WARNING]
> **L'inspection est un scan de texte, pas Roslyn**
> 
> AstraFlow CLI recherche les jetons IRequestHandler<, IStreamRequestHandler<, INotificationHandler<, IObjectMappingRule et IProjection<. Il n'effectue aucune analyse sémantique : les handlers enregistrés dynamiquement, le code généré ou les jetons dans les commentaires et chaînes ne sont pas interprétés comme tels.

> [!NOTE]
> **Sémantique du code de sortie de validate**
> 
> validate sort avec 1 uniquement si le chemin cible est absent ou si une cible .json n'est pas un JSON valide. Les constats du rapport ne modifient pas le code de sortie : lisez le tableau findings (ou utilisez SARIF) plutôt que de vous fier au statut de sortie pour contrôler la qualité.

> [!NOTE]
> **Scans longs sur tout le backend**
> 
> Sur SCRIPE-Backend/src, un rapport prend environ 6 secondes, graph environ 4 secondes (972 lignes) et scan environ 25 secondes. Restreignez le chemin à un dossier de module pendant l'itération et préférez export ou report en CI aux exécutions répétées de scan.

> [!NOTE]
> **Les chemins par défaut diffèrent**
> 
> Les commandes scripe astraflow ciblent SCRIPE-Backend par défaut, alors que l'outil astraflow brut (et scripe astraflow run) cible le répertoire courant. Passez un chemin explicite quand vous appelez run depuis un autre répertoire de travail.

> [!TIP]
> **Prévisualisez avant d'exécuter**
> 
> Les commandes de cycle de vie et passthrough acceptent --dry-run et affichent la commande sous-jacente exacte. Utilisez-le pour copier la ligne dans des scripts ou vérifier la version qu'utiliseraient install ou update.

---

## See Also

- [AstraFlow](../../technical-docs/24-dev-tools/dt-studio/dt-studio-astraflow)
- [Documentation Arch Intel](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Documentation Quality Check](../../technical-docs/24-dev-tools/dt-cli/dt-cli-quality)

