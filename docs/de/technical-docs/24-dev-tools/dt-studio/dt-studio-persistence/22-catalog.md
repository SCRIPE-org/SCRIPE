# Catalog Sync

Visuelle Basislinien-Abstimmung (/catalog) für Berechtigungen, Rollen, Features, Editionen, Workspaces und Menüs.

Die Catalog-Sync-Seite (/catalog) bietet eine visuelle Oberfläche für `scripe catalog discover`, `diff` und `sync` zur Erkennung von Abweichungen zwischen Code und Datenbank.

```mermaid
graph LR
    discover(["Code-Erkennung"])
    diff(["DB-Diff"])
    review{{"Domänenfilter"}}
    sync(["Catalog Sync"])
    discover -->|"Prüfen"| diff
    diff -->|"Filtern"| review
    review -->|"Abgleichen"| sync
```

## Steuerelemente

| Element | Verhalten |
| --- | --- |
| Umgebungsauswahl | Wechselt zwischen development, local und production. |
| Domänen-Tabs | Prüft Permissions, Roles, Features, Editions, Workspaces, Menus und Internal-Tenant-Status. |
| Drift-Filter | Filtert nach all, missing, modified, renamed oder orphaned. |
| Orphan-Prune-Schutz | In Produktion durch einen kritischen Bestätigungsdialog geschützt. |
| Dry-Run & Sync | Vorschau der Änderungen vor dem Schreiben in die Datenbank. |

## Engine-API

| Methode | Endpunkt | Verhalten |
| --- | --- | --- |
| GET | /api/catalog/discover | Code-definierte Kataloge ermitteln. |
| GET | /api/catalog/diff?env=development | Abweichungen zwischen Code und DB berechnen. |
| POST | /api/catalog/sync | `scripe catalog sync` mit optionalem `--prune-orphans` und `--dry-run` ausführen. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe catalog discover
$ scripe catalog diff -e development --fail-on-drift
$ scripe catalog sync -e development --dry-run
$ scripe catalog sync -e development --confirm
```

> [!WARNING]
> **Produktionssicherheit**
> 
> Das Entfernen verwaister Einträge in Produktion erfordert explizite Bestätigung und `--confirm`.

---

## See Also

- [Database Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-persistence)
- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)

