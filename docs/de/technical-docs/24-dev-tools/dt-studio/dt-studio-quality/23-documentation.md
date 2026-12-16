# Dokumentations-Hub

SCRIPE-Dokumentation in allen 7 Sprachen direkt in Studio (/documentation) durchsuchen, bewerten und exportieren.

Der Dokumentations-Hub (/documentation) integriert `scripe docs` in Studio mit Health-Scores (0–100), Stale-Erkennung, Dateibaum, Volltextsuche und Sprachabgleich.

```mermaid
graph LR
    portal(["Portal-TS-Quelle"])
    sync(["Docs Sync"])
    health{{"Health-Score"}}
    export(["Buch / PDF / DOCX"])
    portal -->|"Rendern"| sync
    sync -->|"Prüfen"| health
    health -->|"Exportieren"| export
```

## Tabs & Workflows

| Funktion | Verhalten |
| --- | --- |
| Übersicht-Tab | Zeigt Seitenzahl, Wörter, durchschnittlichen Health-Score und Sprachstatus. |
| Health- & Stale-Tab | Bewertet Seiten von 0–100 mit Verbesserungsvorschlägen und meldet veraltete Seiten. |
| Dateibaum & Markdown-Reader | Interaktiver Baum mit Syntax-Highlighting für GFM-Markdown. |
| Volltextsuche | Durchsucht generierte Markdown-Dateien mit Zeilennummer und Kontext. |
| Docs-Engine-Aktionen | Startet `docs sync`, `validate`, `coverage`, `diff`, `export` und `ci`. |

## Engine-API

| Methode | Endpunkt | Verhalten |
| --- | --- | --- |
| GET | /api/docs/tree, /file, /stats, /search | Dokumentationsbaum, Dateien, Statistiken und Suche abrufen. |
| GET | /api/docs/coverage, /stale, /health, /health-detail, /languages | Abdeckung, veraltete Seiten, Health-Scores und 7-Sprachen-Parität prüfen. |
| POST | /api/docs/reconcile, /ingest | Portal-Metadaten in Studio-SQLite (`docs_pages`) synchronisieren. |
| POST | /api/actions/docs-* (sync, validate, export, new, clean, coverage, diff, list, ci) | CLI-Dokumentationsaktionen mit Terminal-Streaming ausführen. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe docs sync --category dev-tools --lang all
$ scripe docs validate --strict
$ scripe docs export --format pdf --book --toc --lang en
$ scripe docs ci --fail-on-drift --fail-on-orphans
```

> [!TIP]
> **Single Source of Truth**
> 
> Quellen in `SCRIPE-Docs-Portal` bearbeiten und mit `scripe docs sync --lang all` exportieren.

---

## See Also

- [Localization Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [Arch Intel Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

