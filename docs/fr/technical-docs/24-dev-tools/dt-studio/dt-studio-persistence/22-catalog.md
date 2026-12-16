# Synchronisation du Catalogue

Réconciliation visuelle (/catalog) des permissions, rôles, fonctionnalités, éditions, espaces et menus avec la base de données.

La page Catalog Sync (/catalog) expose `scripe catalog discover`, `diff` et `sync` pour détecter les éléments manquants, modifiés, renommés ou orphelins.

```mermaid
graph LR
    discover(["Découverte Code"])
    diff(["Diff Base"])
    review{{"Filtre Domaine"}}
    sync(["Synchronisation"])
    discover -->|"Analyser"| diff
    diff -->|"Classer"| review
    review -->|"Appliquer"| sync
```

## Contrôles de Page

| Contrôle | Comportement |
| --- | --- |
| Sélecteur d'Environnement | Bascule entre development, local et production. |
| Onglets de Domaine | Inspecte Permissions, Roles, Features, Editions, Workspaces, Menus et santé du tenant interne. |
| Filtre de Dérive | Filtre par all, missing, modified, renamed ou orphaned. |
| Garde Suppression Orphelins | Protégé par une boîte de confirmation critique en production. |
| Simulation & Sync | Prévisualise les modifications avant écriture en base. |

## API Moteur

| Méthode | Point d'accès | Comportement |
| --- | --- | --- |
| GET | /api/catalog/discover | Découvre les définitions de catalogue dans le code. |
| GET | /api/catalog/diff?env=development | Calcule les écarts entre le code et la base de données. |
| POST | /api/catalog/sync | Exécute `scripe catalog sync` avec `--prune-orphans` et `--dry-run`. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe catalog discover
$ scripe catalog diff -e development --fail-on-drift
$ scripe catalog sync -e development --dry-run
$ scripe catalog sync -e development --confirm
```

> [!WARNING]
> **Sécurité Production**
> 
> La suppression des orphelins en production exige une confirmation explicite et `--confirm`.

---

## See Also

- [Documentation Database](../../technical-docs/24-dev-tools/dt-studio/dt-studio-persistence)
- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)

