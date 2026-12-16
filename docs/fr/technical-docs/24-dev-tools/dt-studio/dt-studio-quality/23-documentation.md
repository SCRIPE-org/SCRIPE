# Centre de Documentation

Parcourez, recherchez, notez, validez et exportez la documentation SCRIPE dans les 7 langues (/documentation).

Le centre (/documentation) intègre `scripe docs` dans Studio : statistiques, score de santé (0–100), pages obsolètes, arborescence Markdown et recherche plein texte.

```mermaid
graph LR
    portal(["Source Portail TS"])
    sync(["Docs Sync"])
    health{{"Score Santé"}}
    export(["Livre / PDF / DOCX"])
    portal -->|"Générer"| sync
    sync -->|"Auditer"| health
    health -->|"Exporter"| export
```

## Onglets & Flux

| Contrôle | Comportement |
| --- | --- |
| Vue d'ensemble | Affiche le nombre de pages, mots, score moyen et synchronisation des langues. |
| Santé & Obsolescence | Classe les pages de 0 à 100 avec suggestions et signale les pages anciennes. |
| Arborescence & Lecteur Markdown | Explorateur de fichiers avec coloration syntaxique GFM. |
| Recherche Plein Texte | Recherche dans les fichiers Markdown avec numéro de ligne et extrait. |
| Actions Moteur Docs | Lance `docs sync`, `validate`, `coverage`, `diff`, `export` et `ci`. |

## API Moteur

| Méthode | Point d'accès | Comportement |
| --- | --- | --- |
| GET | /api/docs/tree, /file, /stats, /search | Lit l'arborescence, les fichiers, les statistiques et la recherche. |
| GET | /api/docs/coverage, /stale, /health, /health-detail, /languages | Vérifie la couverture, l'obsolescence, la santé et la parité 7 langues. |
| POST | /api/docs/reconcile, /ingest | Ingère les métadonnées dans Studio SQLite (`docs_pages`). |
| POST | /api/actions/docs-* (sync, validate, export, new, clean, coverage, diff, list, ci) | Exécute les commandes CLI de documentation avec streaming terminal. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe docs sync --category dev-tools --lang all
$ scripe docs validate --strict
$ scripe docs export --format pdf --book --toc --lang en
$ scripe docs ci --fail-on-drift --fail-on-orphans
```

> [!TIP]
> **Source Unique de Vérité**
> 
> Éditez dans `SCRIPE-Docs-Portal` puis lancez `scripe docs sync --lang all`.

---

## See Also

- [Documentation Localization](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [Documentation Arch Intel](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

