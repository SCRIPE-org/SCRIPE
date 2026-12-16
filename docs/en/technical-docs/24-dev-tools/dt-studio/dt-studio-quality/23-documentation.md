# Documentation Hub

Browse, search, score, validate, and export SCRIPE documentation across all 7 languages from Studio (/documentation).

The Documentation Hub (/documentation) integrates `scripe docs` operations into Studio: inspect total word counts, per-page health scores (0–100), stale pages, tree structure, full-text search, and 7-language parity.

```mermaid
graph LR
    portal(["Portal TS Source"])
    sync(["Docs Sync"])
    health{{"Health Scorer"}}
    export(["Book / PDF / DOCX"])
    portal -->|"Render"| sync
    sync -->|"Audit"| health
    health -->|"Export"| export
```

## Hub Tabs & Workflows

| Tab / Feature | Behavior |
| --- | --- |
| Overview Tab | Displays total pages, word count, average health score, reading time, and language sync badges. |
| Health & Stale Tab | Ranks pages by 0–100 health score with actionable suggestions and flags pages untouched past threshold. |
| Tree & Markdown Reader | Interactive directory tree with syntax-highlighted GFM Markdown preview. |
| Full-Text Search | Searches across generated Markdown files with file, line number, and context snippets. |
| Docs Engine Actions | Triggers `docs sync`, `validate`, `coverage`, `diff`, `clean`, `export`, and `ci` via Studio Engine. |

## Engine API

| Method | Endpoint | Behavior |
| --- | --- | --- |
| GET | /api/docs/tree, /file, /stats, /search | Browse docs tree, read Markdown files, inspect aggregate stats, and search content. |
| GET | /api/docs/coverage, /stale, /health, /health-detail, /languages | Inspect coverage gaps, stale pages, health scores, and 7-language parity. |
| POST | /api/docs/reconcile, /ingest | Reconcile and ingest Docs Portal metadata into Studio SQLite (`docs_pages`). |
| POST | /api/actions/docs-* (sync, validate, export, new, clean, coverage, diff, list, ci) | Dispatch CLI documentation actions with real-time terminal streaming. |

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
> Edit documentation inside `SCRIPE-Docs-Portal/src/data/content/` and locales, then run `scripe docs sync --lang all` to regenerate Markdown exports.

---

## See Also

- [Localization](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [Arch Intel](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

