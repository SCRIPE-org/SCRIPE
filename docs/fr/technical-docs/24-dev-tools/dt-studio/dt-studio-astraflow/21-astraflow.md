# AstraFlow

Visite de la page AstraFlow dans SCRIPE Studio : onglets Workbench, visionneuse Graph, Baselines et Doctor, ainsi que l'API du moteur qui les alimente.

SCRIPE Studio expose toute l'intégration d'AstraFlow CLI sur une seule page, /astraflow, accessible depuis la barre latérale sous Infrastructure > AstraFlow. Elle comporte quatre onglets : Workbench, Graph, Baselines et Doctor. Tout correspond aux fonctions scripe astraflow décrites dans la page AstraFlow CLI : les résultats sont identiques à ceux du terminal.

La version du paquet Studio est 5.1.0 et celle de la CLI 5.1.0. La famille de paquets AstraFlow épinglée est affichée dans le Workbench pour voir quelle version utiliseront install et update.

## Structure de la page

```mermaid
graph LR
    page(["/astraflow"])
    wb(["Workbench"])
    gr(["Graph"])
    bl(["Baselines"])
    dr(["Doctor"])
    page -->|"Onglet"| wb
    wb -->|"Onglet"| gr
    gr -->|"Onglet"| bl
    bl -->|"Onglet"| dr
```

## Onglet Workbench

Le Workbench exécute n'importe quelle commande scripe astraflow depuis un formulaire. Chaque commande a son formulaire, et une ligne en direct montre la commande CLI exacte à copier dans un terminal ou un script.

| Contrôle | Comportement |
| --- | --- |
| Formulaire de commande | Un formulaire par commande avec les mêmes paramètres que la CLI (chemin, format de sortie, détail, --out, etc.). |
| Ligne CLI en direct | Affiche la commande telle qu'elle sera exécutée, copiable en un clic. |
| Exécuter | Exécute la commande et affiche la vue de résultats structurée en dessous. La sortie est aussi diffusée dans le terminal de Studio. |
| Ouvrir dans le terminal | Ouvre le terminal de Studio avec la commande pour l'exécuter ou la modifier. |
| Carte d'export groupé | Exécute export et écrit tous les fichiers de rapport, graphe, scan et validate dans un dossier (par défaut reports/astraflow/<timestamp>). |
| Famille de paquets épinglée | Liste les versions des paquets AstraFlow épinglées dans Directory.Packages.props, les mêmes données que scripe astraflow versions. |

### Vue de résultats structurée

Les résultats au format rapport (sections d'éléments plus constats) sont affichés sous forme de cartes plutôt que de JSON brut, et la sortie brute est toujours à un clic.

| Contrôle | Comportement |
| --- | --- |
| Cartes de section | Une carte par section du rapport (handlers, notifications, mappings, projections) avec son nombre d'éléments. |
| Recherche | Recherche en texte libre dans les identifiants, sources et détails des éléments. |
| Filtres de type et de module | Restreint la liste à un type d'élément ou à un module. |
| Pagination | Les gros jeux de résultats (le backend compte des centaines de handlers) sont paginés. |
| Téléchargement CSV | Exporte les éléments actuellement filtrés en fichier CSV. |
| Constats par gravité | Les constats (code, gravité, sujet, message) sont regroupés par gravité. |
| Vue brute et téléchargement | Bascule vers la sortie non traitée et la télécharge comme fichier. |

## Onglet Graph

L'onglet Graph génère le graphe des handlers et mappings et l'affiche dans une visionneuse interactive qui suit le thème actif de Studio. Sur SCRIPE-Backend/src, le graphe fait environ 972 lignes ; la visionneuse peut donc plafonner le nombre d'éléments dessinés par section.

| Contrôle | Comportement |
| --- | --- |
| Générer | Entrées : chemin, direction (TB ou LR) et cluster. Exécute la commande graph et charge le résultat dans la visionneuse. |
| Visionneuse adaptée au thème | Les couleurs suivent le thème actif de Studio, le clair comme le sombre restent lisibles. |
| Bascules de section | Affiche ou masque chaque section du graphe indépendamment. |
| Plafond d'éléments par section | Choisissez 100, 250, 500 ou 1000 éléments par section pour garder les grands graphes fluides. |
| Zoom, déplacement, ajustement, plein écran | Naviguez dans les grands graphes avec zoom, déplacement, bouton d'ajustement et mode plein écran. |
| Téléchargements | SVG, PNG, Mermaid (filtré sur ce qui est affiché), le .mmd complet, DOT et un bouton de copie. |

## Onglet Baselines

L'onglet Baselines est l'interface visuelle de baseline, baselines et compare. Les baselines sont stockées dans .scripe/astraflow/baselines.

| Contrôle | Comportement |
| --- | --- |
| Enregistrer | Enregistre une nouvelle baseline du code actuel sous le nom choisi (lettres, chiffres, point, tiret, tiret bas ; 64 max). |
| Liste | Affiche chaque baseline enregistrée. |
| Télécharger le JSON | Télécharge le rapport de baseline stocké en fichier JSON. |
| Comparer maintenant | Produit un rapport du code actuel et le compare à la baseline sélectionnée, en listant ce qui a été ajouté et supprimé. |

> [!NOTE]
> **Enregistrer**
> 
> Comme les identifiants contiennent des numéros de ligne, une seule ligne insérée peut apparaître comme une entrée supprimée et une ajoutée. Enregistrez une nouvelle baseline après de grosses modifications.

## Onglet Doctor

L'onglet Doctor exécute les mêmes contrôles que scripe astraflow doctor et liste chacun comme pass, warn ou fail. Lorsqu'une réparation automatique existe, le contrôle propose Run fix.

| Contrôle | Comportement |
| --- | --- |
| Contrôles effectués | SDK .NET ; CLI installée et synchronisée ; alignement de la famille de paquets ; gestion centralisée des paquets sans versions codées en dur ; isolation des générateurs (PrivateAssets=all) ; références héritées à MediatR/AutoMapper. |

Sur ce dépôt, tous les contrôles passent sauf un avertissement : 1 file(s) still reference MediatR or AutoMapper.

## API du moteur

La page Studio dialogue avec le moteur Studio via des points d'accès authentifiés sous /api. Ils encapsulent les mêmes fonctions de la CLI, vous pouvez donc aussi les scripter.

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| GET | /api/astraflow/status | Version installée vs épinglée d'AstraFlow CLI. |
| GET | /api/astraflow/commands | Catalogue des commandes disponibles utilisé pour construire les formulaires. |
| POST | /api/astraflow/install | Installer AstraFlow.Cli. |
| POST | /api/astraflow/update | Mettre à jour AstraFlow.Cli. |
| POST | /api/astraflow/uninstall | Désinstaller AstraFlow.Cli. |
| POST | /api/astraflow/run | Exécuter une commande ; la sortie est diffusée dans le terminal de Studio. |
| POST | /api/astraflow/preview | Prévisualiser la ligne CLI exacte sans l'exécuter. |
| GET | /api/astraflow/doctor | Exécuter les contrôles doctor. |
| GET | /api/astraflow/baselines | Lister les baselines enregistrées. |
| POST | /api/astraflow/baseline | Enregistrer une baseline. |
| GET | /api/astraflow/baselines/:name | Récupérer une baseline par nom (JSON). |
| POST | /api/astraflow/compare | Comparer le code actuel à une baseline. |
| POST | /api/astraflow/export | Écrire le lot d'export. |

## Visite rapide

### Step 1: Ouvrir la page

Choisissez Infrastructure > AstraFlow dans la barre latérale de Studio (route /astraflow). Si la CLI est absente, installez-la depuis le Workbench.

### Step 2: Lancer un rapport

Dans le Workbench, choisissez report, gardez le chemin par défaut, cliquez sur Run et filtrez les cartes de section.

### Step 3: Enregistrer une baseline

Ouvrez Baselines, nommez-la before-refactor et enregistrez. Modifiez le code puis cliquez sur Compare now.

### Step 4: Regarder le graphe

Ouvrez Graph, choisissez direction et cluster, générez, puis baissez le plafond par section si la vue est chargée.

> [!NOTE]
> **Mêmes résultats que dans le terminal**
> 
> Studio n'ajoute aucune analyse propre. Les limites telles que les identifiants à numéros de ligne, le scan par jetons de texte et le scan d'environ 25 secondes sur SCRIPE-Backend/src s'appliquent ici exactement comme décrit dans la page AstraFlow CLI.

---

## See Also

- [AstraFlow CLI](../../technical-docs/24-dev-tools/dt-cli/dt-cli-astraflow)
- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Engine Api](../../technical-docs/24-dev-tools/dt-studio/dt-studio-internals)

